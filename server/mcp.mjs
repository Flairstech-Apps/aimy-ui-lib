// The AiMY UI MCP server, at /mcp on the Coolify server: Streamable HTTP,
// stateless, JSON responses (no SSE stream), no dependencies.
//
//   claude mcp add --transport http aimy-ui https://<site>/mcp
//
// Tools search the components, return one with its props, an example and
// install commands, give the rules and check code against them; the task
// skills are offered as prompts and, with the rule topics, as resources
// (skill://aimy-ui/<name>, aimy-ui://rules/<topic>) for hosts without the
// skills installed. Everything is read from the build (out/), written by
// scripts/agent-files.mjs: agents/components.json, agents/manifest/,
// agents/reference/, r/<name>.json, AGENTS.md and skills/<name>/SKILL.md.
//
// Opt-in usage log: set AIMY_MCP_LOG to a file path and each tool call adds one
// JSON line saying what was asked and how it went (search words and hits, the
// part fetched, which rules fired), never code, paths or who asked.
// scripts/mcp-log-summary.mjs reads it: searches that found nothing, parts
// fetched most, rules broken most.

import { appendFile, readdir, readFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { NOT_CHECKED, allowsIn, checkSource } from "./doctrine-rules.mjs"
import { checkNames } from "./names-check.mjs"
import { mapToComponents } from "./map-components.mjs"
import { suggestToken, suggestionFor } from "./suggest-token.mjs"

const VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]
// The one argument each skill takes as a prompt. The skills themselves, with their descriptions, are read
// from the build (skills/<name>/SKILL.md front matter), so a new skill needs no change here.
const SKILL_ARG = {
  "aimy-ui-build": {
    name: "brief",
    description: "What to build: a description, or where the screenshot or mock-up is.",
  },
  "aimy-ui-review": {
    name: "target",
    description: "What to review: files, a diff, or a screen. Leave empty for the current diff.",
  },
  "aimy-ui-presentations": {
    name: "brief",
    description: "What the presentation is for, who it is for, and the content or where to find it.",
  },
  "aimy-ui-upgrade": null,
  "aimy-ui-visual-review": {
    name: "target",
    description: "Which screen to look at: its URL, and any state to set up first.",
  },
}

// MCP Apps (spec 2026-01-26): show_component answers with a live view in hosts that support it
// (Claude, ChatGPT, VS Code, Goose); other hosts get the same answer as text.
const UI_EXT = "io.modelcontextprotocol/ui"
const APP_MIME = "text/html;profile=mcp-app"
const PREVIEW_URI = "ui://aimy-ui/preview"
const PREVIEW_HTML = join(dirname(fileURLToPath(import.meta.url)), "mcp-app-preview.html")

const TOOLS = [
  {
    name: "show_component",
    description:
      "Show one AiMY UI component to the person, drawn in AiMY's look in both themes, with its docs and install command. Use it when the person wants to see a part before choosing it, or to show what you are about to build with.",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string", description: 'The component\'s name as search_components returns it ("action-review"), or one of its exports as the rules name them ("ActionReview").' } },
      required: ["name"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
    _meta: { ui: { resourceUri: PREVIEW_URI } },
  },
  {
    name: "search_components",
    description:
      'Find AiMY UI components by what the screen needs ("a table that sorts", "AI asks before acting"). Returns names and one line each, best first, a page at a time. A screen with several needs: pass them as queries, one need each, and get a short list for each.',
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the screen needs, in plain words. Empty lists every component, a page at a time." },
        queries: {
          type: "array",
          items: { type: "string" },
          maxItems: 10,
          description: 'Several needs at once, one per entry: ["AI fills form fields", "ask before acting", "change history"]. Each gets its best few.',
        },
        limit: { type: "number", description: "How many to return. Default 10, at most 50." },
        offset: { type: "number", description: "Skip this many, for the next page. The answer says what to pass." },
        detail: { type: "string", enum: ["concise", "detailed"], description: "concise (default): name and one line. detailed: also the group, the full description and the docs page." },
      },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_component",
    description:
      "Get one AiMY UI component by name: what it is, its props (from its types) and an example, its docs' do and don't, how to install it and what it brings with it. Concise by default; detail: \"detailed\" for every export and prop. Add source: true only when you need to read or change its code.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: 'The component\'s name as search_components returns it ("button"), or one of its exports as the rules name them ("ActionReview", "FieldRow", "useMockStream").' },
        detail: { type: "string", enum: ["concise", "detailed"], description: "concise (default): the main exports, their props and one example. detailed: every export, prop, example and rule." },
        source: { type: "boolean", description: "Also return its source, whole files up to about 60,000 characters. Off by default: installing it copies the code for you." },
        file: { type: "string", description: "Just this one source file, by its name (e.g. \"behaviors-focus.ts\"), when source: true named it as not shown." },
      },
      required: ["name"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_rules",
    description:
      "Get AiMY UI's rules. With no topic: the core every screen follows (doctrine, accessibility, writing, what never to do) and the list of topics and component families. With a topic: just that one, such as \"rules-an-agent-at-work\" or \"components-forms\". Read the core before building or reviewing AiMY UI.",
    inputSchema: {
      type: "object",
      properties: { topic: { type: "string", description: 'A topic or family from the core\'s list: its title ("An agent at work", "AI: actions") or its file name without .md ("rules-phones").' } },
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "map_to_components",
    description:
      "Read HTML (a mock, Figma's code output, an old page) as the AiMY parts it should become, element by element: each with its install name and why, and what has no part. Rebuild it from those parts rather than copy the markup, then run check_code. It reads markup only: turn a screenshot into HTML first.",
    inputSchema: {
      type: "object",
      properties: { html: { type: "string", description: "The markup, HTML or JSX." } },
      required: ["html"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "suggest_token",
    description:
      "The AiMY token for a raw value: a colour (#1f6feb, rgb()) or a length (13px, 0.75rem), with the property it is for (background-color, color, border, padding, gap, radius; or a Tailwind prefix: bg, text, border, p, gap). An exact match is a replacement; spacing within 2px of a step snaps to it; a colour is only ever a suggestion, nearest in OKLab, from the tokens meant for that property.",
    inputSchema: {
      type: "object",
      properties: {
        value: { type: "string", description: 'The raw value: "#1f6feb", "rgb(31 111 235)", "13px", "0.75rem".' },
        property: { type: "string", description: 'What it paints or spaces: "background-color", "color", "border-color", "padding", "gap", "border-radius", or "bg", "text", "p".' },
      },
      required: ["value", "property"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "check_code",
    description:
      "Check code against AiMY's doctrine before showing it to anyone. Catches tokens and scales (raw colours, off-scale or made-up sizes, raw motion), the Never list (native <select>, stripes, gradient text, pulsing dots, sparkles, other icon sets, HTML strings), accessibility (muted or faint text), right to left (left/right classes), writing (vague button words, long toasts, \"Are you sure?\") hand-built controls, overlays or AI in a side sheet, and invented APIs (an import the library doesn't export, or a prop a part doesn't take, with where the real one is). Each break comes with what to use instead. Run it on every file you wrote or changed, fix every break and run it again; mark a deliberate exception with // aimy-allow <rule>: <why>. Clean means these patterns are absent, not that the screen is right: it says what it can't see.",
    inputSchema: {
      type: "object",
      properties: {
        files: {
          type: "array",
          description: "The files to check (at most 20, 200 KB each). Files copied in from the library (components/button.tsx) are read as library code.",
          items: {
            type: "object",
            properties: {
              path: { type: "string", description: "The file's path, for the report." },
              content: { type: "string", description: "The file's full text." },
            },
            required: ["path", "content"],
          },
        },
      },
      required: ["files"],
    },
    outputSchema: {
      type: "object",
      properties: {
        clean: { type: "boolean", description: "No break found." },
        files: { type: "number" },
        breaks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              file: { type: "string" },
              line: { type: "number" },
              column: { type: "number" },
              rule: { type: "string" },
              why: { type: "string" },
              use: { type: "string", description: "What to use instead." },
              ref: { type: "string", description: "The section of the rules it enforces." },
              code: { type: "string" },
            },
            required: ["file", "line", "rule", "why", "use"],
          },
        },
        more: { type: "number", description: "Breaks beyond the first 25, not listed." },
        exceptions: {
          type: "array",
          description: "Each // aimy-allow mark, for a reviewer to judge.",
          items: { type: "object", properties: { file: { type: "string" }, line: { type: "number" }, rule: { type: "string" }, reason: { type: "string" } } },
        },
        notChecked: { type: "array", items: { type: "string" }, description: "What no pattern check can see." },
      },
      required: ["clean", "files", "breaks", "notChecked"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_skill",
    description:
      "Get one of the AiMY UI task skills as instructions: aimy-ui-build (build a screen from a brief), aimy-ui-review (check a screen's code against the rules), aimy-ui-visual-review (check how a screen looks, rendered), aimy-ui-presentations (make a deck from a brief) or aimy-ui-upgrade (take a new release).",
    inputSchema: {
      type: "object",
      properties: { name: { type: "string", description: "Which skill: aimy-ui-build, aimy-ui-review, aimy-ui-visual-review, aimy-ui-presentations or aimy-ui-upgrade." } },
      required: ["name"],
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
]

const text = (t) => ({ content: [{ type: "text", text: t }] })
const fail = (t) => ({ content: [{ type: "text", text: t }], isError: true })

async function load(ctx, path) {
  return (await readFile(join(ctx.root, path), "utf8")).replaceAll(ctx.baked, ctx.origin)
}

const components = async (ctx) => JSON.parse(await load(ctx, "agents/components.json"))
const manifestOf = async (ctx, name) => JSON.parse(await load(ctx, `agents/manifest/${name}.json`))

// Words that say nothing about which part is meant.
const STOP = new Set(["the", "and", "for", "with", "that", "this", "from", "into", "when", "what", "which", "before", "after", "your", "some", "show", "shows", "need", "needs", "want", "like", "part", "component", "screen", "page", "over", "they", "them", "our", "can", "its", "has", "have", "all", "one", "out", "not", "you", "how"])
// A word's stem, so "approval" finds "approve", "sorting" finds "sorts" and "charts" finds "chart".
const stem = (w) => {
  const s = w.replace(/(?:ings?|ed|es|s|ions?|als?|ers?|ly)$/, "")
  return s.length >= 4 ? s : w
}
const wordsOf = (s) =>
  String(s ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1)
/**
 * How well a part's word matches a query word: 1 for the same word, ½ when the query word starts the
 * part's word ("approv" in "approval"), never the other way round ("checkbox" doesn't match "check").
 */
const same = (x, w) => (x === w ? 1 : (w.length >= 5 && x.startsWith(w)) || (x.length >= 5 && w.startsWith(x) && w.length - x.length <= 2) ? 0.5 : 0)

// Small words that say nothing even when a part's name has them ("theme-toggle" has "to").
const SMALL = new Set(["a", "as", "at", "by", "do", "go", "id", "if", "in", "is", "it", "me", "my", "no", "of", "on", "or", "so", "to", "up", "us", "we"])
const known = new WeakMap()
/** The short words the catalogue's own names, titles and groups use, such as "ai", "ui" and "ag". */
function shortWords(all) {
  if (!known.has(all)) {
    const out = new Set()
    for (const c of all) for (const w of [...wordsOf(c.name), ...wordsOf(c.title), ...wordsOf(c.group)]) if (w.length <= 2 && !SMALL.has(w)) out.add(w)
    known.set(all, out)
  }
  return known.get(all)
}
/** The words of a query that can find something: not stop words, and short only when a part's name uses them. */
const queryWords = (query, all) => wordsOf(query).filter((w) => !STOP.has(w) && (w.length > 2 || shortWords(all).has(w)))

/**
 * How well a part fits the words. Its name and title count most, then the other words people use for it
 * (agents/synonyms.json) and its exports, then its docs' Do lines and group, then its description; every
 * word found counts again, and the whole phrase found in a name or another word counts most.
 */
function score(c, query, catalogue = []) {
  const ws = queryWords(query, catalogue)
  if (!ws.length) return 0
  const fields = {
    name: new Set([...wordsOf(c.name), ...wordsOf(c.title)].map(stem)),
    words: new Set((c.words ?? []).flatMap(wordsOf).map(stem)),
    use: new Set((c.use ?? []).flatMap(wordsOf).map(stem)),
    group: new Set(wordsOf(c.group).map(stem)),
  }
  const desc = wordsOf(c.description).map(stem)
  const has = (set, w) => Math.max(0, ...[...set].map((x) => same(x, w)))
  let s = 0
  let hit = 0
  for (const w of ws.map(stem)) {
    const n = desc.reduce((sum, x) => sum + same(x, w), 0)
    const got = 8 * has(fields.name, w) + 6 * has(fields.words, w) + 2 * has(fields.use, w) + 2 * has(fields.group, w) + Math.min(3, n)
    s += got
    if (got) hit++
  }
  // The whole phrase, small words included ("error page"), found in the name or another word for it.
  const all = wordsOf(query)
  const phrase = all.join(" ")
  const phrases = [c.name.replace(/-/g, " "), String(c.title).toLowerCase(), ...(c.words ?? []).map((w) => String(w).toLowerCase())]
  if (all.length > 1 && phrases.some((p) => p === phrase || p.includes(phrase) || (phrase.includes(p) && p.includes(" ")))) s += 15
  return s + hit * 5 + (hit === ws.length ? 6 : 0)
}

const firstOf = (s) => (s ?? "").split(/(?<=[.!?])\s/)[0]
const line = (c) => `- ${c.name} (${c.group}): ${firstOf(c.description)}${c.docs ? ` Docs: ${c.docs}` : ""}`
const brief = (c) => `- ${c.name}: ${firstOf(c.description)}`

/** One component's props as lines: "- label?: string. Accessible name …". */
const propLines = (e, max = 12) =>
  (e.props ?? [])
    .slice(0, max)
    .map((p) => `  - ${p.name}${p.optional ? "?" : ""}: ${p.type}${p.description ? `. ${p.description}` : ""}`)
    .concat((e.props ?? []).length > max ? [`  - … ${(e.props ?? []).length - max} more (detail: "detailed")`] : [])
    .concat(e.inherits ? [`  - and the element's own attributes (${e.inherits})`] : [])

/** The types a part's props and signatures name, as written, so a prop that takes ReviewAction[] says what one is. */
const typeBlock = (m, max) =>
  (m.types ?? []).length
    ? `## Types it uses\n\n\`\`\`ts\n${(m.types ?? [])
        .slice(0, max)
        .map((t) => `${t.from !== m.name ? `// from ${t.from}\n` : ""}${t.definition}`)
        .join("\n\n")}\n\`\`\`${(m.types ?? []).length > max ? `\n\n${(m.types ?? []).length - max} more: detail: "detailed".` : ""}`
    : ""

/** What an agent needs to use a part without its source: the main exports with their props, one example. */
function usage(m, { exports = 3, props = 12, examples = 1, functions, types = 3 } = {}) {
  const out = []
  const comps = m.exports.filter((e) => e.kind === "component").slice(0, exports)
  for (const e of comps) out.push(`- <${e.name}>${e.description ? `: ${e.description}` : ""}`, ...propLines(e, props))
  const fns = m.exports.filter((e) => e.kind === "function").slice(0, functions ?? (comps.length ? 4 : 10))
  for (const f of fns) out.push(`- ${f.signature}${f.description ? `: ${f.description}` : ""}`)
  const left = m.exports.length - comps.length - fns.length
  if (left > 0) out.push(`- … ${left} more exports (detail: "detailed")`)
  const ex = m.examples.slice(0, examples).map((x) => `\`\`\`tsx\n${x}\n\`\`\``)
  return [out.length ? `## Use it\n\n${out.join("\n")}` : "", typeBlock(m, types), ...ex].filter(Boolean).join("\n\n")
}

/** Several needs at once: the best few for each, so one call covers a screen without one query's words drowning another's. */
async function searchMany(ctx, queries, detail) {
  const all = await components(ctx)
  const blocks = []
  for (const q of queries.slice(0, 10)) {
    const ranked = queryWords(q, all).length
      ? all
          .map((c) => ({ c, s: score(c, q, all) }))
          .filter((h) => h.s > 0)
          .sort((a, b) => b.s - a.s)
          .slice(0, 3)
          .map((h) => h.c)
      : []
    blocks.push(`## ${q}\n\n${ranked.length ? ranked.map(detail === "detailed" ? line : brief).join("\n") : "Nothing matches: try other words, or say the library lacks it."}`)
  }
  return text(`${blocks.join("\n\n")}\n\nget_component gives any of them with its props, an example and how to install it.`)
}

async function searchComponents(ctx, { query = "", queries, limit = 10, offset = 0, detail = "concise" } = {}) {
  if (Array.isArray(queries) && queries.some((q) => String(q).trim())) return searchMany(ctx, queries.map(String).filter((q) => q.trim()), detail)
  const all = await components(ctx)
  const hasWords = queryWords(query, all).length > 0
  // Words were given but none can find anything ("a", "UX"): say so, rather than list the whole catalogue.
  if (!hasWords && String(query ?? "").trim()) {
    return text(`"${query}" is too short or too general to search for. Say what the screen needs in a few words, such as "a table that sorts" or "AI asks before acting".`)
  }
  const ranked = hasWords
    ? all
        .map((c) => ({ c, s: score(c, query, all) }))
        .filter((h) => h.s > 0)
        .sort((a, b) => b.s - a.s)
        .map((h) => h.c)
    : all
  if (!ranked.length) {
    return text(
      `No component matches "${query}". Try other words, or an empty query to list them. If the screen needs a part the library does not have, say so rather than building a lookalike.`
    )
  }
  const size = Math.max(1, Math.min(Number(limit) || 10, 50))
  const from = Math.max(0, Number(offset) || 0)
  const page = ranked.slice(from, from + size)
  const more = ranked.length - from - page.length
  const head = hasWords ? `${ranked.length} ${ranked.length === 1 ? "match" : "matches"} for "${query}"` : `${ranked.length} components`
  const tail = more > 0 ? `\n\n${more} more: call again with offset ${from + page.length}.` : ""
  // The best match comes with how to use it, so one call often does.
  let top = ""
  if (hasWords && !from) {
    try {
      const m = await manifestOf(ctx, page[0].name)
      const instead = m.instead?.length ? `\n\nIts docs point to these instead, for some jobs: ${m.instead.join(", ")}.` : ""
      top = `\n\n# Best match: ${m.title} (\`${m.name}\`)\n\n${usage(m, { exports: 1, props: 8, types: 1 })}${instead}`
    } catch {
      // No manifest for it: the list is still the answer.
    }
  }
  return text(
    `${head}${from ? `, from ${from + 1}` : ""}:\n\n${page.map(detail === "detailed" ? line : brief).join("\n")}${tail}${top}\n\nget_component gives any of them with its props, an example and how to install it.`
  )
}

/** A name as people and the rules write it, squashed: "FieldRow", "field row" and "field-row" all read "fieldrow". */
const squash = (s) =>
  String(s ?? "")
    .trim()
    .toLowerCase()
    .replace(/^@aimy\//, "")
    .replace(/\.(json|tsx?)$/, "")
    .replace(/[^a-z0-9]/g, "")

/**
 * The item a name means: its slug ("action-review", "@aimy/action-review"), one of its exports as the rules
 * name them ("ActionReview", "RunBanner", "useMockStream", "FieldRow"), or its title ("Action review").
 */
async function resolveItem(ctx, name) {
  const want = squash(name)
  if (!want) return undefined
  const all = await components(ctx)
  return (
    all.find((c) => squash(c.name) === want) ??
    all.find((c) => (c.words ?? []).some((w) => /^[A-Za-z][A-Za-z0-9]*$/.test(w) && squash(w) === want)) ??
    all.find((c) => squash(c.title) === want)
  )
}

/** The nearest few names, for a name that matched nothing. */
async function nearest(ctx, name) {
  const all = await components(ctx)
  const words = String(name ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
  return all
    .map((c) => ({ c, s: score(c, words, all) }))
    .filter((h) => h.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, 3)
    .map((h) => h.c.name)
}

// What one answer may carry: well under Claude Code's 25,000-token default for a tool's answer.
const SOURCE_CAP = 60_000

async function getComponent(ctx, { name, detail = "concise", source = false, file } = {}) {
  if (!String(name ?? "").trim()) return fail('Give a component name, e.g. "button" or "ActionReview".')
  const found = await resolveItem(ctx, name)
  let item
  let m
  try {
    if (!found) throw new Error("none")
    item = JSON.parse(await load(ctx, `r/${found.name}.json`))
    m = await manifestOf(ctx, found.name)
  } catch {
    const near = await nearest(ctx, name)
    return fail(`There is no component called "${name}".${near.length ? ` Did you mean ${near.join(", ")}?` : " Find it with search_components."}`)
  }
  const slug = found.name
  // Asked for by an export's name: say which item holds it, so the install line makes sense.
  const asked = String(name).trim()
  const via = squash(asked) !== squash(slug) && squash(asked) !== squash(found.title) ? `\`${asked}\` is part of \`${slug}\`.` : ""
  const files = item.files ?? []
  if (file !== undefined) {
    const f = files.find((x) => x.path === file || x.target === file || x.path.endsWith(`/${file}`))
    if (!f) return fail(`${slug} has no file "${file}". Its files: ${files.map((x) => x.path.split("/").pop()).join(", ")}.`)
    const body = f.content ?? ""
    const cut = body.length > SOURCE_CAP
    return text(`### ${f.target ?? f.path}\n\n\`\`\`${f.path.endsWith(".css") ? "css" : "tsx"}\n${cut ? body.slice(0, SOURCE_CAP) : body}\n\`\`\`${cut ? `\n\nCut at ${SOURCE_CAP.toLocaleString("en-GB")} of ${body.length.toLocaleString("en-GB")} characters.` : ""}`)
  }
  const detailed = detail === "detailed" || source
  const deps = m.dependsOn ?? []
  const parts = [
    `# ${m.title} (\`${slug}\`)`,
    via,
    m.deprecated ? `**Deprecated:** ${m.deprecated}${m.replacedBy ? ` Use ${m.replacedBy}.` : ""}` : "",
    detailed ? m.description : firstOf(m.description) + (m.description.length > firstOf(m.description).length ? " …" : ""),
    m.docs ? `Docs, with previews and rules: ${m.docs}` : "",
    usage(m, detailed ? { exports: 12, props: 40, examples: 2, functions: 40, types: 8 } : { exports: 3, props: 12, examples: 1, types: 2 }),
    m.do.length || m.dont.length
      ? `## Do and don't\n\n${m.do.slice(0, detailed ? 10 : 3).map((x) => `- Do: ${x}`).join("\n")}${m.dont.length ? "\n" : ""}${m.dont.slice(0, detailed ? 10 : 3).map((x) => `- Don't: ${x}`).join("\n")}`
      : "",
    m.instead?.length ? `For some jobs its docs point to: ${m.instead.join(", ")}.` : "",
    "## Install",
    `- Copy it in, no setup needed: \`npx shadcn@latest add ${ctx.origin}/r/${slug}.json\``,
    `- With the @aimy registry in components.json: \`npx shadcn@latest add @aimy/${slug}\``,
    "- Or import it from the package: `@flairstech-aimy/ui` (with `@flairstech-aimy/ui/styles.css`).",
    deps.length ? `It brings these AiMY UI parts with it: ${deps.join(", ")}.` : "",
    item.dependencies?.length ? `npm packages it needs: ${item.dependencies.join(", ")}.` : "",
  ]
  if (source) {
    // Whole files while they fit; the rest are named, to ask for one at a time.
    parts.push("## Source")
    let used = 0
    const left = []
    for (const f of files) {
      const body = f.content ?? ""
      if (used + body.length > SOURCE_CAP) {
        left.push(f.path.split("/").pop())
        continue
      }
      used += body.length
      parts.push(`### ${f.target ?? f.path}\n\n\`\`\`${f.path.endsWith(".css") ? "css" : "tsx"}\n${body}\n\`\`\``)
    }
    if (left.length) parts.push(`Not shown, to keep this answer small: ${left.join(", ")}. Ask for one with file: "<name>".`)
  } else {
    parts.push(
      `Its source (${files.length} ${files.length === 1 ? "file" : "files"}) is copied in when you install it. ${detailed ? "" : 'detail: "detailed" gives every export and prop; '}source: true gives the code, only to read or change it.`
    )
  }
  return text(parts.filter(Boolean).join("\n\n"))
}

// What every module exports and every component takes (public/agents/names.json), read once per build.
const namesIndex = new Map()
async function namesOf(ctx) {
  if (!namesIndex.has(ctx.root)) namesIndex.set(ctx.root, await load(ctx, "agents/names.json").then(JSON.parse, () => null))
  return namesIndex.get(ctx.root)
}

// The tokens as suggest_token reads them (public/agents/tokens.json, from the DTCG export).
const tokenIndex = new Map()
async function tokensOf(ctx) {
  if (!tokenIndex.has(ctx.root)) tokenIndex.set(ctx.root, await load(ctx, "agents/tokens.json").then(JSON.parse, () => []))
  return tokenIndex.get(ctx.root)
}

function mapTool({ html } = {}) {
  if (typeof html !== "string" || !html.trim()) return fail("Give the markup as html.")
  if (html.length > 200_000) return fail("That is over 200 KB; map it in parts.")
  const { outline, unplaced } = mapToComponents(html)
  const tail = unplaced.length ? `\n\nNo part for: ${unplaced.map((t) => `<${t}>`).join(", ")}. Build these from the parts above, or say the library lacks them.` : ""
  const head = outline.length ? `The parts it becomes, in the order of the markup:\n\n${outline.join("\n")}` : "Nothing in it maps to a part: it is layout and words."
  return {
    content: [{ type: "text", text: `${head}${tail}\n\nget_component gives each part's props and example; check_code checks what you build.` }],
    structuredContent: { outline, unplaced },
  }
}

async function suggest(ctx, { value, property } = {}) {
  if (!value || !property) return fail("Give the raw value and the property it is for, such as { value: \"#1f6feb\", property: \"background-color\" }.")
  const s = suggestToken(String(value), String(property), await tokensOf(ctx))
  const list = s.tokens.map((t) => `- ${t.class}${t.cssVar ? ` (${t.cssVar})` : ""}`).join("\n")
  const head = s.action === "replace" ? "Replace it with:" : s.action === "suggest" ? "The nearest, to check by eye:" : "No token fits."
  return { content: [{ type: "text", text: `${head}${list ? `\n${list}` : ""}\n\n${s.why}` }], structuredContent: s }
}

async function checkCode(ctx, { files } = {}) {
  if (!Array.isArray(files) || !files.length) return fail("Give files: [{ path, content }], at least one.")
  if (files.length > 20) return fail("Check at most 20 files at a time.")
  const problems = []
  const exceptions = []
  const index = await namesOf(ctx)
  for (const f of files) {
    if (!f || typeof f.content !== "string") return fail("Each file needs a path and its content as text.")
    if (f.content.length > 200_000) return fail(`${f.path} is over 200 KB; check it in parts.`)
    const path = String(f.path ?? "code").slice(0, 300)
    // The doctrine's patterns, then the names: an import or a prop the library doesn't have.
    problems.push(...checkSource(f.content, path), ...checkNames(f.content, path, index))
    exceptions.push(...allowsIn(f.content).map((a) => ({ file: path, ...a })))
  }
  problems.sort((a, b) => (a.file === b.file ? a.line - b.line : 0))
  // Name the replacement, don't only forbid: a raw colour or off-scale size gets its nearest token.
  const tokens = await tokensOf(ctx)
  for (const p of problems) p.use += suggestionFor(p.rule, p.code, tokens)
  const CAP = 25
  const breaks = problems.slice(0, CAP).map((p) => ({ ...p, code: p.code.slice(0, 200) }))
  const n = (k, word) => `${k} ${word}${k === 1 ? "" : "s"}`
  const list = breaks.map((p) => `- ${p.file}:${p.line} [${p.rule}] ${p.why}\n  Use: ${p.use}\n  ${p.code}`)
  if (problems.length > CAP) list.push(`- ${problems.length - CAP} more: fix these, then check again, or check fewer files.`)
  const marked = exceptions.length
    ? `\n\n${n(exceptions.length, "exception")} marked, for a reviewer to judge:\n${exceptions.map((e) => `- ${e.file}:${e.line} ${e.rule}: ${e.reason}`).join("\n")}`
    : ""
  const head = problems.length
    ? `${n(problems.length, "break")} of AiMY's rules in ${n(files.length, "file")}. Fix each, then run check_code again:\n\n${list.join("\n")}`
    : `None of the patterns check_code knows are in ${n(files.length, "file")}.`
  return {
    content: [
      {
        type: "text",
        text: `${head}${marked}\n\nNot checked, because no pattern can see it:\n${NOT_CHECKED.map((x) => `- ${x}`).join("\n")}`,
      },
    ],
    structuredContent: {
      clean: problems.length === 0,
      files: files.length,
      breaks,
      ...(problems.length > CAP ? { more: problems.length - CAP } : {}),
      exceptions,
      notChecked: NOT_CHECKED,
    },
  }
}

async function getRules(ctx, { topic } = {}) {
  if (!topic) return text(await load(ctx, "AGENTS.md"))
  // A file name ("rules-phones"), its address, or the title the core's list gives it ("An agent at work", "AI: actions").
  const t = String(topic)
    .trim()
    .toLowerCase()
    .replace(/^.*\/reference\//, "")
    .replace(/\.md$/, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
  if (!t) return fail('Give a topic from the core\'s list, such as "Phones", "rules-phones" or "components-forms".')
  for (const name of /^(rules|components)-/.test(t) ? [t] : [`rules-${t}`, `components-${t}`]) {
    try {
      return text(await load(ctx, `agents/reference/${name}.md`))
    } catch {
      // Not this family; try the next.
    }
  }
  const names = await topics(ctx).catch(() => [])
  return fail(`There is no topic "${topic}".${names.length ? ` The topics: ${names.join(", ")}.` : " Call get_rules with no topic for the list."}`)
}

async function showComponent(ctx, { name }) {
  const c = await resolveItem(ctx, name)
  if (!c) {
    const near = await nearest(ctx, name)
    return fail(`There is no component called "${name}".${near.length ? ` Did you mean ${near.join(", ")}?` : " Find one with search_components."}`)
  }
  const summary = (c.description ?? "").split(/(?<=[.!?])\s/)[0]
  const install = `npx shadcn@latest add ${ctx.origin}/r/${c.name}.json`
  return {
    content: [{ type: "text", text: `${c.title}: ${summary}\nDocs: ${c.docs ?? ctx.origin}\nInstall: ${install}` }],
    structuredContent: { name: c.name, title: c.title, summary, ...(c.docs ? { docs: c.docs } : {}), install },
  }
}

// ChatGPT moves MCP App views to origins generated from the server URL (from 15 Dec 2026), and _meta.ui.domain
// no longer picks one. Nothing here depends on the view's own origin: it sets no domain, and it only fetches this
// server, whose CSP entries below allow it and which answers any origin (CORS *) while the library is public.
async function previewResource(ctx) {
  const html = (await readFile(PREVIEW_HTML, "utf8")).replaceAll("{{ORIGIN}}", ctx.origin)
  return {
    contents: [
      {
        uri: PREVIEW_URI,
        mimeType: APP_MIME,
        text: html,
        _meta: { ui: { csp: { connectDomains: [ctx.origin], resourceDomains: [ctx.origin] }, prefersBorder: true } },
      },
    ],
  }
}

/** The task skills in the build, with the description from each one's front matter (not aimy-ui, which is the rules). */
async function skills(ctx) {
  const out = {}
  let names
  try {
    names = await readdir(join(ctx.root, "skills"))
  } catch {
    return out
  }
  for (const name of names.sort()) {
    if (!/^aimy-ui-[a-z-]+$/.test(name)) continue
    try {
      const text = await load(ctx, `skills/${name}/SKILL.md`)
      out[name] = text.match(/^description: (.+)$/m)?.[1]?.trim() ?? ""
    } catch {
      // A folder without a skill in it is not a skill.
    }
  }
  return out
}

async function getSkill(ctx, name) {
  if (!Object.hasOwn(await skills(ctx), name)) return null
  return load(ctx, `skills/${name}/SKILL.md`)
}

/** The rule topics and component families, as files in agents/reference/. */
async function topics(ctx) {
  try {
    return (await readdir(join(ctx.root, "agents/reference"))).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")).sort()
  } catch {
    return []
  }
}

// The opt-in usage log: one JSON line per tool call, never code, paths or who asked.
async function note(entry) {
  const file = process.env.AIMY_MCP_LOG
  if (!file) return
  try {
    await appendFile(file, JSON.stringify({ at: new Date().toISOString(), ...entry }) + "\n")
  } catch (e) {
    console.error("MCP usage log:", e.message)
  }
}

/** What a tool call says about how agents use the library, for the log. */
function noteOf(name, args, result) {
  const textOf = result?.content?.[0]?.text ?? ""
  if (name === "search_components") {
    // "12 matches for …", "192 components" (an empty query lists them all), or nothing found.
    const hits = Number(textOf.match(/^(\d+) (?:match|component)/)?.[1] ?? 0)
    const top = textOf.match(/^- ([a-z0-9-]+):/m)?.[1]
    const query = Array.isArray(args.queries) ? args.queries.map(String).join(" | ") : String(args.query ?? "")
    return { tool: name, query: query.slice(0, 200), ...(Array.isArray(args.queries) ? { needs: args.queries.length } : { hits }), ...(top ? { top } : {}) }
  }
  if (name === "get_component") return { tool: name, part: String(args.name ?? "").slice(0, 60), detail: args.detail ?? "concise", source: !!args.source, found: !result?.isError }
  if (name === "check_code") {
    const rules = {}
    for (const b of result?.structuredContent?.breaks ?? []) rules[b.rule] = (rules[b.rule] ?? 0) + 1
    return { tool: name, files: Array.isArray(args.files) ? args.files.length : 0, breaks: result?.structuredContent ? result.structuredContent.breaks.length + (result.structuredContent.more ?? 0) : null, rules }
  }
  return { tool: name, ...(args.topic ? { topic: String(args.topic).slice(0, 60) } : {}), ...(args.name ? { name: String(args.name).slice(0, 60) } : {}), ok: !result?.isError }
}

/** One MCP method, answered; exported for the tests. */
export async function call(ctx, method, params = {}) {
  switch (method) {
    case "initialize": {
      const asked = params.protocolVersion
      return {
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: {
          tools: { listChanged: false },
          prompts: { listChanged: false },
          resources: { listChanged: false },
          extensions: { [UI_EXT]: { mimeTypes: [APP_MIME] } },
        },
        serverInfo: { name: "aimy-ui", title: "AiMY UI", version: ctx.version },
        instructions:
          "AiMY UI is the component library for AiMY products. Before building or reviewing AiMY UI, read get_rules (the core; ask for a topic only when the task needs it). Find parts with search_components and install them as get_component says; ask for source only to read or change it. Run check_code on what you wrote before showing it. Never build a lookalike of a library component; if a part is missing, say so.",
      }
    }
    case "ping":
      return {}
    case "tools/list":
      return { tools: TOOLS }
    case "tools/call": {
      const args = params.arguments ?? {}
      const run = async () => {
        if (params.name === "search_components") return searchComponents(ctx, args)
        if (params.name === "get_component") return getComponent(ctx, args)
        if (params.name === "get_rules") return getRules(ctx, args)
        if (params.name === "check_code") return checkCode(ctx, args)
        if (params.name === "suggest_token") return suggest(ctx, args)
        if (params.name === "map_to_components") return mapTool(args)
        if (params.name === "show_component") return showComponent(ctx, args)
        if (params.name === "get_skill") {
          const s = await getSkill(ctx, args.name)
          return s ? text(s) : fail(`Unknown skill. Choose one of: ${Object.keys(await skills(ctx)).join(", ")}.`)
        }
        return null
      }
      const result = await run()
      // An unknown tool is a mistake the model can correct: a tool error that names the tools, not a protocol error.
      if (!result) return fail(`There is no tool called ${String(params.name)}. The tools: ${TOOLS.map((t) => t.name).join(", ")}.`)
      await note(noteOf(params.name, args, result))
      return result
    }
    case "resources/list":
      return {
        resources: [
          {
            uri: PREVIEW_URI,
            name: "AiMY UI component preview",
            description: "Shows one AiMY UI component in AiMY's look, for show_component.",
            mimeType: APP_MIME,
          },
          {
            uri: "skill://aimy-ui/aimy-ui",
            name: "aimy-ui",
            title: "AiMY UI rules",
            description: "The rules every AiMY screen follows, and where each topic and component family is. Read it before building or reviewing.",
            mimeType: "text/markdown",
          },
          ...Object.entries(await skills(ctx)).map(([name, description]) => ({ uri: `skill://aimy-ui/${name}`, name, description, mimeType: "text/markdown" })),
          ...(await topics(ctx)).map((t) => ({ uri: `aimy-ui://rules/${t}`, name: t, description: `AiMY UI ${t.startsWith("rules-") ? "rules" : "components"}: ${t.replace(/^(rules|components)-/, "").replace(/-/g, " ")}`, mimeType: "text/markdown" })),
        ],
      }
    case "resources/read": {
      const uri = String(params.uri ?? "")
      if (uri === PREVIEW_URI) return previewResource(ctx)
      const skill = uri.match(/^skill:\/\/aimy-ui\/([a-z-]+)$/)?.[1]
      const topic = uri.match(/^aimy-ui:\/\/rules\/([a-z0-9-]+)$/)?.[1]
      try {
        if (skill === "aimy-ui") return { contents: [{ uri, mimeType: "text/markdown", text: await load(ctx, "AGENTS.md") }] }
        if (skill && (await getSkill(ctx, skill))) return { contents: [{ uri, mimeType: "text/markdown", text: await getSkill(ctx, skill) }] }
        if (topic) return { contents: [{ uri, mimeType: "text/markdown", text: await load(ctx, `agents/reference/${topic}.md`) }] }
      } catch {
        // Not in the build: the error below.
      }
      throw Object.assign(new Error(`Unknown resource: ${uri}`), { code: -32002 })
    }
    case "prompts/list":
      return {
        prompts: Object.entries(await skills(ctx)).map(([name, description]) => ({
          name,
          description,
          arguments: SKILL_ARG[name] ? [{ ...SKILL_ARG[name], required: false }] : [],
        })),
      }
    case "prompts/get": {
      const s = await getSkill(ctx, params.name)
      if (!s) throw Object.assign(new Error(`Unknown prompt: ${params.name}`), { code: -32602 })
      const arg = SKILL_ARG[params.name] ?? null
      const given = arg ? params.arguments?.[arg.name] : ""
      const ask = given ? `\n\n## This time\n\n${arg.name === "brief" ? "Build" : "Review"}: ${given}` : ""
      return {
        description: (await skills(ctx))[params.name],
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `${s.replace(/^---\n[\s\S]*?\n---\n\s*(<!--[\s\S]*?-->\s*)?/, "").trim()}${ask}`,
            },
          },
        ],
      }
    }
    default:
      throw Object.assign(new Error(`Method not found: ${method}`), { code: -32601 })
  }
}

async function one(ctx, msg) {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return { jsonrpc: "2.0", id: msg?.id ?? null, error: { code: -32600, message: "Invalid request" } }
  }
  // A notification gets no answer.
  if (msg.id === undefined || msg.id === null) return null
  try {
    return { jsonrpc: "2.0", id: msg.id, result: await call(ctx, msg.method, msg.params) }
  } catch (error) {
    // Our own errors carry a code and a sentence for the caller; anything else (a file read failing)
    // is logged here and answered generically, so no server path leaks.
    if (typeof error.code === "number") return { jsonrpc: "2.0", id: msg.id, error: { code: error.code, message: error.message } }
    console.error(error)
    return { jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: "Something went wrong on the server. Try again." } }
  }
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

/** Answers one HTTP request to /mcp. ctx: { root, origin, baked, version, body } */
export async function handleMcp(req, res, ctx) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS)
    return res.end()
  }
  if (req.method !== "POST") {
    // No server-to-client stream: everything is answered on the POST.
    res.writeHead(405, { ...CORS, Allow: "POST, OPTIONS", "Content-Type": "application/json" })
    return res.end(JSON.stringify({ error: "Send MCP messages with POST." }))
  }
  let msg
  try {
    msg = JSON.parse(await ctx.body())
  } catch {
    res.writeHead(400, { ...CORS, "Content-Type": "application/json" })
    return res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }))
  }
  // A batch is capped, so one request can't make the server read and send thousands of files.
  if (Array.isArray(msg) && msg.length > 20) {
    res.writeHead(400, { ...CORS, "Content-Type": "application/json" })
    return res.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Send at most 20 calls in one batch." } }))
  }
  const answers = Array.isArray(msg)
    ? (await Promise.all(msg.map((m) => one(ctx, m)))).filter(Boolean)
    : await one(ctx, msg)
  if (!answers || (Array.isArray(answers) && !answers.length)) {
    res.writeHead(202, CORS)
    return res.end()
  }
  res.writeHead(200, { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" })
  res.end(JSON.stringify(answers))
}
