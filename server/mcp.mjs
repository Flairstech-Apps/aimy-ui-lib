// The AiMY UI MCP server, at /mcp on the Coolify server: Streamable HTTP,
// stateless, JSON responses (no SSE stream), no dependencies.
//
//   claude mcp add --transport http aimy-ui https://<site>/mcp
//
// Tools search the components, return one with its code and install commands,
// and give the rules; the task skills are offered as prompts. Everything is
// read from the build (out/): agents/components.json, r/<name>.json,
// AGENTS.md and skills/<name>/SKILL.md, all written by scripts/agent-files.mjs.

import { readFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { NOT_CHECKED, allowsIn, checkSource } from "./doctrine-rules.mjs"

const VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"]
const SKILLS = {
  "aimy-ui-build": "Build a screen, panel or flow from a screenshot, a mock-up or a description, using only AiMY UI.",
  "aimy-ui-review": "Review a screen, component or diff against AiMY UI's rules and report each break with its fix.",
  "aimy-ui-presentations": "Make a presentation from a brief: which deck (HorizonDeck, LanesDeck or ChaptersDeck), the story, the words, figures with units, speaker notes and the checks.",
  "aimy-ui-upgrade": "Bring an app up to the latest AiMY UI release without losing its own edits.",
  "aimy-ui-visual-review": "Check how a screen looks, rendered: alignment, spacing, overflow, contrast, both themes, desk and phone widths, measured in pixels.",
}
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
      properties: { name: { type: "string", description: 'The component\'s name, as search_components returns it, e.g. "action-review".' } },
      required: ["name"],
    },
    _meta: { ui: { resourceUri: PREVIEW_URI } },
  },
  {
    name: "search_components",
    description:
      'Find AiMY UI components by what the screen needs ("a table that sorts", "AI asks before acting"). Returns names and one line each, best first, a page at a time.',
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "What the screen needs, in plain words. Empty lists every component, a page at a time." },
        limit: { type: "number", description: "How many to return. Default 10, at most 50." },
        offset: { type: "number", description: "Skip this many, for the next page. The answer says what to pass." },
        detail: { type: "string", enum: ["concise", "detailed"], description: "concise (default): name and one line. detailed: also the group, the full description and the docs page." },
      },
    },
  },
  {
    name: "get_component",
    description:
      "Get one AiMY UI component by name: what it is, how to install it, what it brings with it, and its docs page. Add source: true only when you need to read or change its code.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: 'The component\'s name, as search_components returns it, e.g. "button".' },
        source: { type: "boolean", description: "Also return its full source. Off by default: installing it copies the code for you." },
      },
      required: ["name"],
    },
  },
  {
    name: "get_rules",
    description:
      "Get AiMY UI's rules. With no topic: the core every screen follows (doctrine, accessibility, writing, what never to do) and the list of topics and component families. With a topic: just that one, such as \"rules-an-agent-at-work\" or \"components-forms\". Read the core before building or reviewing AiMY UI.",
    inputSchema: {
      type: "object",
      properties: { topic: { type: "string", description: "A topic or family from the core's list, without .md." } },
    },
  },
  {
    name: "check_code",
    description:
      "Check code against AiMY's doctrine before showing it to anyone. Catches tokens and scales (raw colours, off-scale or made-up sizes, raw motion), the Never list (native <select>, stripes, gradient text, pulsing dots, sparkles, other icon sets, HTML strings), accessibility (muted or faint text), right to left (left/right classes), writing (vague button words, long toasts, \"Are you sure?\") and hand-built controls, overlays or AI in a side sheet. Each break comes with what to use instead. Run it on every file you wrote or changed, fix every break and run it again; mark a deliberate exception with // aimy-allow <rule>: <why>. Clean means these patterns are absent, not that the screen is right: it says what it can't see.",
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
      properties: { name: { type: "string", enum: Object.keys(SKILLS), description: "Which skill." } },
      required: ["name"],
    },
  },
]

const text = (t) => ({ content: [{ type: "text", text: t }] })
const fail = (t) => ({ content: [{ type: "text", text: t }], isError: true })

async function load(ctx, path) {
  return (await readFile(join(ctx.root, path), "utf8")).replaceAll(ctx.baked, ctx.origin)
}

const components = async (ctx) => JSON.parse(await load(ctx, "agents/components.json"))

// A plain score: whole words in the name and title count most, then the group, then the description.
// Words that say nothing about which part is meant.
const STOP = new Set(["the", "and", "for", "with", "that", "this", "from", "into", "when", "what", "which", "before", "after", "your", "some", "show", "shows", "need", "needs", "want", "like", "part", "component", "screen", "page"])
// A word's stem, so "approval" finds "approve" and "sorting" finds "sorts".
const stem = (w) => (w.length > 5 ? w.slice(0, Math.max(4, w.length - 3)) : w)

// Whole words in the name and title count most, then the group, then the description; a part whose
// description says it many times beats one that mentions it once.
function score(c, words) {
  const name = `${c.name} ${c.title}`.toLowerCase()
  const group = c.group.toLowerCase()
  const desc = (c.description ?? "").toLowerCase()
  let s = 0
  let hit = 0
  for (const w of words) {
    if (STOP.has(w)) continue
    const st = stem(w)
    const n = desc.split(st).length - 1
    const inName = name.includes(st)
    const inGroup = group.includes(st)
    s += (inName ? 6 : 0) + (inGroup ? 2 : 0) + Math.min(3, n)
    if (inName || inGroup || n) hit++
  }
  // Every meaningful word found beats a few found many times.
  return s + hit * 4
}

const line = (c) =>
  `- ${c.name} (${c.group}): ${(c.description ?? "").split(/(?<=[.!?])\s/)[0]}${c.docs ? ` Docs: ${c.docs}` : ""}`

const brief = (c) => `- ${c.name}: ${(c.description ?? "").split(/(?<=[.!?])\s/)[0]}`
const words = (q) =>
  String(q ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2)

async function searchComponents(ctx, { query = "", limit = 10, offset = 0, detail = "concise" } = {}) {
  const all = await components(ctx)
  const ws = words(query)
  const ranked = ws.length
    ? all
        .map((c) => ({ c, s: score(c, ws) }))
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
  const head = ws.length ? `${ranked.length} ${ranked.length === 1 ? "match" : "matches"} for "${query}"` : `${ranked.length} components`
  const tail = more > 0 ? `\n\n${more} more: call again with offset ${from + page.length}.` : ""
  return text(`${head}${from ? `, from ${from + 1}` : ""}:\n\n${page.map(detail === "detailed" ? line : brief).join("\n")}${tail}\n\nget_component gives one with how to install it.`)
}

async function getComponent(ctx, { name, source = false } = {}) {
  const slug = String(name ?? "")
    .trim()
    .toLowerCase()
    .replace(/^@aimy\//, "")
  if (!/^[a-z0-9-]+$/.test(slug)) return fail('Give a component name, e.g. "button".')
  const meta = (await components(ctx)).find((c) => c.name === slug)
  let item
  try {
    item = JSON.parse(await load(ctx, `r/${slug}.json`))
  } catch {
    const all = await components(ctx)
    const near = all
      .map((c) => ({ c, s: score(c, words(slug.replace(/-/g, " "))) }))
      .filter((h) => h.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .map((h) => h.c.name)
    return fail(`There is no component called "${slug}".${near.length ? ` Did you mean ${near.join(", ")}?` : " Find it with search_components."}`)
  }
  const deps = (item.registryDependencies ?? []).map((d) => d.replace(/^.*\/r\/(.+)\.json$/, "$1"))
  const parts = [
    `# ${item.title ?? slug}`,
    item.description ?? "",
    meta?.docs ? `Docs, with previews and rules: ${meta.docs}` : "",
    "## Install",
    `- Copy it in, no setup needed: \`npx shadcn@latest add ${ctx.origin}/r/${slug}.json\``,
    `- With the @aimy registry in components.json: \`npx shadcn@latest add @aimy/${slug}\``,
    "- Or import it from the package: `@flairstech-aimy/ui` (with `@flairstech-aimy/ui/styles.css`).",
    deps.length ? `It brings these AiMY UI parts with it: ${deps.join(", ")}.` : "",
    item.dependencies?.length ? `npm packages it needs: ${item.dependencies.join(", ")}.` : "",
    ...(source
      ? [
          "## Source",
          ...(item.files ?? []).map(
            (f) => `### ${f.target ?? f.path}\n\n\`\`\`${f.path.endsWith(".css") ? "css" : "tsx"}\n${f.content ?? ""}\n\`\`\``
          ),
        ]
      : [`Its source (${(item.files ?? []).length} ${(item.files ?? []).length === 1 ? "file" : "files"}) is copied in when you install it; call again with source: true only to read or change it.`]),
  ]
  return text(parts.filter(Boolean).join("\n\n"))
}

function checkCode({ files } = {}) {
  if (!Array.isArray(files) || !files.length) return fail("Give files: [{ path, content }], at least one.")
  if (files.length > 20) return fail("Check at most 20 files at a time.")
  const problems = []
  const exceptions = []
  for (const f of files) {
    if (!f || typeof f.content !== "string") return fail("Each file needs a path and its content as text.")
    if (f.content.length > 200_000) return fail(`${f.path} is over 200 KB; check it in parts.`)
    const path = String(f.path ?? "code").slice(0, 300)
    problems.push(...checkSource(f.content, path))
    exceptions.push(...allowsIn(f.content).map((a) => ({ file: path, ...a })))
  }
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
  const t = String(topic).trim().toLowerCase().replace(/\.md$/, "")
  if (!/^(rules|components)-[a-z0-9-]+$/.test(t)) return fail('Give a topic from the core\'s list, such as "rules-phones" or "components-forms".')
  try {
    return text(await load(ctx, `agents/reference/${t}.md`))
  } catch {
    return fail(`There is no topic "${t}". Call get_rules with no topic for the list.`)
  }
}

async function showComponent(ctx, { name }) {
  const list = await components(ctx)
  const c = list.find((x) => x.name === String(name ?? "").trim().toLowerCase())
  if (!c) return fail(`There is no component called ${name}. Find one with search_components.`)
  const summary = (c.description ?? "").split(/(?<=[.!?])\s/)[0]
  const install = `npx shadcn@latest add ${ctx.origin}/r/${c.name}.json`
  return {
    content: [{ type: "text", text: `${c.title}: ${summary}\nDocs: ${c.docs ?? ctx.origin}\nInstall: ${install}` }],
    structuredContent: { name: c.name, title: c.title, summary, docs: c.docs ?? `${ctx.origin}/components/${c.name}/`, install },
  }
}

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

async function getSkill(ctx, name) {
  if (!Object.hasOwn(SKILLS, name)) return null
  return load(ctx, `skills/${name}/SKILL.md`)
}

async function call(ctx, method, params = {}) {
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
      if (params.name === "search_components") return searchComponents(ctx, args)
      if (params.name === "get_component") return getComponent(ctx, args)
      if (params.name === "get_rules") return getRules(ctx, args)
      if (params.name === "check_code") return checkCode(args)
      if (params.name === "show_component") return showComponent(ctx, args)
      if (params.name === "get_skill") {
        const s = await getSkill(ctx, args.name)
        return s ? text(s) : fail(`Unknown skill. Choose one of: ${Object.keys(SKILLS).join(", ")}.`)
      }
      throw Object.assign(new Error(`Unknown tool: ${params.name}`), { code: -32602 })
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
        ],
      }
    case "resources/read":
      if (params.uri === PREVIEW_URI) return previewResource(ctx)
      throw Object.assign(new Error(`Unknown resource: ${params.uri}`), { code: -32002 })
    case "prompts/list":
      return {
        prompts: Object.entries(SKILLS).map(([name, description]) => ({
          name,
          description,
          arguments: SKILL_ARG[name] ? [{ ...SKILL_ARG[name], required: false }] : [],
        })),
      }
    case "prompts/get": {
      const s = await getSkill(ctx, params.name)
      if (!s) throw Object.assign(new Error(`Unknown prompt: ${params.name}`), { code: -32602 })
      const arg = SKILL_ARG[params.name]
      const given = arg ? params.arguments?.[arg.name] : ""
      const ask = given ? `\n\n## This time\n\n${arg.name === "brief" ? "Build" : "Review"}: ${given}` : ""
      return {
        description: SKILLS[params.name],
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
