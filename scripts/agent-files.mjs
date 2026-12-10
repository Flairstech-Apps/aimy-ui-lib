#!/usr/bin/env node
// Writes the files AI coding agents read, from the library itself, so they
// cannot drift from it: the product rules (agents/rules.md) plus an index of
// every component (registry.json, grouped as the docs nav groups them).
//
//   agents/AGENTS.md                          the rules and the index, for any product
//   starter/AGENTS.md                         the same, inside the starter
//   starter/.claude/skills/aimy-ui/SKILL.md   the same as a Claude skill
//   starter-next/…                             both again, in the Next.js starter
//   public/llms.txt                           the docs site's index for agents
//   …/.claude/skills/aimy-ui-*/SKILL.md       the task skills (agents/skills/*.md), in both starters
//   …/.agents/skills/aimy-ui*/SKILL.md        the same skills for Codex, Gemini CLI, Cursor and Windsurf
//   …/GEMINI.md                               Gemini CLI's rules file, importing AGENTS.md
//   …/CLAUDE.md                               Claude Code's, importing AGENTS.md (it doesn't read AGENTS.md itself)
//   …/.github/instructions/aimy-ui.instructions.md  the rules for Copilot (its code review reads only these)
//   registry.json, the init item's files      so `add …/r/init.json` installs all of the above
//   public/skills/<name>/SKILL.md             every skill, served for init and the MCP server
//   public/agents/components.json             every component with its group and docs page, for the MCP server
//
// Run by `pnpm build`; `node scripts/agent-files.mjs --check` fails if any is stale.

import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const SITE = "https://aimy-ui-lib.aimy.flairstech.com"
const read = (p) => readFileSync(path.join(ROOT, p), "utf8")

const registry = JSON.parse(read("registry.json"))
const byName = new Map(registry.items.map((i) => [i.name, i]))
const firstSentence = (s = "") => {
  const m = s.match(/^.*?[.!?](?=\s|$)/)
  return (m ? m[0] : s).trim()
}

// The docs nav: groups of { label, href }.
const nav = read("components/docs/nav.ts")
const groups = []
for (const block of nav.split(/\n {2}\{\n {4}label: /).slice(1)) {
  const label = block.match(/^"([^"]+)"/)?.[1]
  const items = [...block.matchAll(/\{ href: "([^"]+)", label: "([^"]+)" \}/g)].map((m) => ({
    href: m[1],
    label: m[2],
  }))
  if (label && items.length) groups.push({ label, items })
}
// The parse reads nav.ts's layout. If that layout changes, fail loudly rather than write a router with
// families missing: every group label in the file must have come through, with its links.
const navLabels = [...nav.matchAll(/^ {4}label: "([^"]+)"/gm)].map((m) => m[1])
const lost = navLabels.filter((l) => !groups.some((g) => g.label === l))
if (lost.length || !groups.length)
  throw new Error(`components/docs/nav.ts: the nav parse lost ${lost.length ? lost.join(", ") : "every group"}; fix the parse in scripts/agent-files.mjs to match the file's layout.`)
// Nor may a change of the nav quietly drop a component family agents already read: say so, and pass
// --allow-fewer when it is meant.
const familyCount = groups.filter((g) => g.label !== "Start here" && g.label !== "Foundations").length
const before = (() => {
  try {
    return readdirSync(path.join(ROOT, "public/agents/reference")).filter((f) => f.startsWith("components-")).length - 2 // also-in-the-registry, libraries-and-hooks
  } catch {
    return 0
  }
})()
if (familyCount < before && !process.argv.includes("--allow-fewer"))
  throw new Error(`The docs nav now has ${familyCount} component families, fewer than the ${before} agents read before. If that is meant, run with --allow-fewer.`)

const index = []
const listed = new Set()
for (const g of groups) {
  if (g.label === "Start here" || g.label === "Foundations") continue
  index.push(`### ${g.label}`, "")
  for (const it of g.items) {
    const slug = it.href.replace(/^\/components\//, "").replace(/\/$/, "")
    const item = byName.get(slug)
    listed.add(slug)
    const install = item ? ` (\`@aimy/${slug}\`)` : ""
    const what = item ? ` ${firstSentence(item.description)}` : ""
    index.push(`- **${it.label}**${install}:${what} ${SITE}${it.href}`.replace(/: {2}/, ": "))
  }
  index.push("")
}
const others = registry.items.filter((i) => !listed.has(i.name) && i.type === "registry:component")

// The libraries and hooks no docs nav entry names (agent-mock, behaviors, a2ui …), so agents can find them too.
const libs = registry.items.filter((i) => !listed.has(i.name) && (i.type === "registry:lib" || i.type === "registry:hook"))

// The manifest: every registry item with its props (from the types), examples and Do/Don't lines (from its
// docs page) and other words for it (agents/synonyms.json). One file per item for get_component; the search
// fields fold into components.json.
const navOf = new Map()
for (const g of groups) {
  if (g.label === "Start here" || g.label === "Foundations") continue
  for (const it of g.items) navOf.set(it.href.replace(/^\/components\//, "").replace(/\/$/, ""), { title: it.label, group: g.label, href: it.href })
}
const { buildManifest } = await import("./component-manifest.mjs")
const synonyms = JSON.parse(read("agents/synonyms.json"))
delete synonyms.$comment
for (const k of Object.keys(synonyms))
  if (!byName.has(k)) delete synonyms[k] // words kept for a part not built yet
const manifest = await buildManifest({ registry, nav: navOf, synonyms, site: SITE })
// Nav order first (as the docs list them), then the rest.
const order = [...navOf.keys()]
manifest.sort((a, b) => (order.includes(a.name) ? order.indexOf(a.name) : 1e4) - (order.includes(b.name) ? order.indexOf(b.name) : 1e4))
const components = manifest.map((m) => ({
  name: m.name,
  title: m.title,
  group: m.group,
  kind: m.kind,
  description: m.description,
  ...(m.docs ? { docs: m.docs } : {}),
  words: [...m.synonyms, ...m.exports.slice(0, 12).map((e) => e.name)],
  ...(m.do.length ? { use: m.do.slice(0, 2) } : {}),
  ...(m.instead ? { instead: m.instead } : {}),
}))

if (others.length) {
  index.push("### Also in the registry", "")
  for (const i of others) index.push(`- **${i.title}** (\`@aimy/${i.name}\`): ${firstSentence(i.description)}`)
  index.push("")
}

// The task skills: agents/skills/<name>.md, with {{SITE}} and {{INDEX}} filled in.
const SKILLS = readdirSync(path.join(ROOT, "agents/skills"))
  .filter((f) => f.endsWith(".md"))
  .sort()
  .map((f) => {
    const src = read(`agents/skills/${f}`)
    const m = src.match(/^(---\n[\s\S]*?\n---\n)([\s\S]*)$/)
    if (!m) throw new Error(`agents/skills/${f} needs front matter`)
    const name = m[1].match(/^name: (.+)$/m)?.[1]
    const note = `<!-- Written by scripts/agent-files.mjs from agents/skills/${f}. Edit that, not this. -->`
    const text = `${m[1]}\n${note}\n${m[2]}`
      .replaceAll("{{SITE}}", SITE)
      .replaceAll("{{INDEX}}", "{{COMPONENTS}}")
    return { name, text }
  })

// Token efficiency (Anthropic's context engineering and skill guidance; Vercel UI SDK's docs): an agent
// always reads a short core, and reads a topic or a component family only when its task touches it.
// - core: what AiMY UI is, taking the latest, installing, the tools, and the rules every screen follows
// - topics: each "Label:" block after the core rules in agents/rules.md (moving between pages, phones,
//   an agent at work, presentations ...), one file each
// - components: the index, one file per docs family
// The same files are installed with the skill (reference/, one level deep), served on the site
// (/agents/reference/), shipped in the npm package (agents/) and returned by the MCP server's get_rules.
const rules = read("agents/rules.md").trim()
const header = `<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->`
const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

const coreLines = []
const topics = []
{
  let inRules = false
  let cur = null
  for (const line of rules.split("\n")) {
    if (line.startsWith("## ")) {
      inRules = line === "## The rules every screen follows"
      cur = null
    }
    const head = inRules && /^[A-Z].*:$/.test(line)
    if (head && !/^(Doctrine|Accessibility|Writing|Never)\b/.test(line)) {
      const title = line.replace(/:$/, "").replace(/\s*\(.*\)$/, "")
      cur = { title, slug: slug(title), lines: [line] }
      topics.push(cur)
      continue
    }
    if (head) cur = null
    ;(cur ? cur.lines : coreLines).push(line)
  }
}
const TOPIC_SAYS = {
  "moving-between-pages": "which side navigation for a few pages or many, right to left, the products' background",
  phones: "safe areas, and bars fixed to a phone's edges",
  conversations: "AiMY's turns and the person's in a thread",
  "an-agent-at-work": "AiMY running tools: plan, steps, reasoning, asking before acting, steering, staged changes, history, A2UI and AG-UI",
  "results-inside-a-chat-reply": "results AiMY draws in a reply, in WidgetFrame",
  "errors-and-recovery": "a failed request: classify it once, show the matching recovery",
  presentations: "decks: which template, how to write them",
  behaviours: "building a part the library doesn't have, from the behaviours",
}
const firstSentence2 = (t) => (t.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? t).trim()
/** What a topic covers, for the router: its own words, or the first sentence of its first rule. Never empty. */
const topicSays = (t) => {
  const first = t.lines.slice(1).find((l) => l.trim())
  const says = TOPIC_SAYS[t.slug] ?? firstSentence2((first ?? "").replace(/^- /, ""))
  if (!says) throw new Error(`agents/rules.md: the topic "${t.title}" has no rule under it to describe it; add one, or a line to TOPIC_SAYS.`)
  return says
}

// The component index by family.
const families = []
for (const g of groups) {
  if (g.label === "Start here" || g.label === "Foundations") continue
  const lines = g.items.map((it) => {
    const name = it.href.replace(/^\/components\//, "").replace(/\/$/, "")
    const item = byName.get(name)
    return `- **${it.label}**${item ? ` (\`@aimy/${name}\`)` : ""}:${item ? ` ${firstSentence(item.description)}` : ""} ${SITE}${it.href}`.replace(/: {2}/, ": ")
  })
  families.push({ title: g.label, slug: slug(g.label), count: g.items.length, lines })
}
if (others.length)
  families.push({
    title: "Also in the registry",
    slug: "also-in-the-registry",
    count: others.length,
    lines: others.map((i) => `- **${i.title}** (\`@aimy/${i.name}\`): ${firstSentence(i.description)}`),
  })
if (libs.length)
  families.push({
    title: "Libraries and hooks",
    slug: "libraries-and-hooks",
    count: libs.length,
    lines: libs.map((i) => {
      const docs = manifest.find((m) => m.name === i.name)?.docs
      return `- **${i.title}** (\`@aimy/${i.name}\`): ${firstSentence(i.description)}${docs ? ` ${docs}` : ""}`
    }),
  })

const refFiles = {}
for (const t of topics) refFiles[`rules-${t.slug}.md`] = `${header}\n\n# AiMY UI rules: ${t.title}\n\n${t.lines.join("\n").trim()}\n`
for (const f of families)
  refFiles[`components-${f.slug}.md`] = `${header}\n\n# AiMY UI components: ${f.title}\n\nInstall any with \`npx shadcn@latest add @aimy/<name>\` (or \`${SITE}/r/<name>.json\`), or import it from \`@flairstech-aimy/ui\`. Each page is also Markdown: add .md to its address.\n\n${f.lines.join("\n")}\n`

/** The router: where each topic and family lives, from a given folder. */
const router = (dir, note) => `## Read only what the task needs

These rules are the core. Before working on anything below, read its file; each is short, and the rest stays out of your context.${note ? ` ${note}` : ""}

Topics:
${topics.map((t) => `- ${t.title}: ${topicSays(t)} → \`${dir}rules-${t.slug}.md\``).join("\n")}

Which component (one file per family; with the AiMY UI MCP server, \`search_components\` finds a part by what the screen needs):
${families.map((f) => `- ${f.title} (${f.count}) → \`${dir}components-${f.slug}.md\``).join("\n")}
`
const core = coreLines.join("\n").trim()
const LOCAL = ".agents/skills/aimy-ui/reference/"
const agents = `${header}

# AiMY UI: rules for agents

${core}

${router(LOCAL, `If the folder isn't in the project, the same files are at ${SITE}/agents/reference/.`)}`
const webAgents = `${header}

# AiMY UI: rules for agents

${core}

${router(`${SITE}/agents/reference/`)}`
const packageAgents = `${header}

# AiMY UI: rules for agents

${core}

${router("node_modules/@flairstech-aimy/ui/agents/reference/", "These files match the installed version of the package.")}`
const skill = `---
name: aimy-ui
description: Build AiMY product screens from the AiMY UI library, following AiMY's doctrine, accessibility and writing rules. Use when building or changing any UI in an AiMY product (Sales, Knowledge, QA, Talent or a new one), choosing a component, or writing UI copy.
---

${header}

${core}

${router("reference/")}`
// What the task skills carry instead of the whole index: the families and where they are.
const componentsRouter = `Find the part in its family's file, read only the one you need (\`../aimy-ui/reference/components-<family>.md\`, beside this skill), or search with the MCP server's \`search_components\`:

${families.map((f) => `- ${f.title} (${f.count}): \`components-${f.slug}.md\``).join("\n")}`

// One index per docs section, linking each page's Markdown (written by scripts/page-md.mjs after the build).
const sections = {}
for (const g of groups) {
  const lines = g.items.map((it) => {
    const name = it.href.replace(/^\/components\//, "").replace(/\/$/, "")
    const item = byName.get(name)
    const md = `${SITE}${it.href.replace(/\/$/, "")}.md`
    return `- [${it.label}](${md})${item ? `: ${firstSentence(item.description)} Install: \`npx shadcn@latest add ${SITE}/r/${name}.json\`` : ""}`
  })
  sections[`public/llms/${slug(g.label)}.txt`] = `# AiMY UI: ${g.label}\n\n> ${g.items.length} pages. Each link is the page as Markdown; drop .md for the page with live previews.\n\n${lines.join("\n")}\n`
}
const llmsSections = groups.map((g) => `- [${g.label}](${SITE}/llms/${slug(g.label)}.txt)`).join("\n")

const llms = `# AiMY UI

> The AI-native component library for AiMY products at FlairsTech: React and TypeScript, Tailwind v4 tokens, copied in with shadcn or imported from @flairstech-aimy/ui. Every component documents what AiMY Sales and Knowledge already draw.

Install by address, with no setup: \`npx shadcn@latest add ${SITE}/r/<name>.json\`. Rules for agents: ${SITE}/AGENTS.md. MCP server: ${SITE}/mcp. Skills: ${["aimy-ui", ...SKILLS.map((k) => k.name)].map((n) => `${SITE}/skills/${n}/SKILL.md`).join(", ")}. Every docs page is also Markdown: add .md to its address (${SITE}/components/button.md). A2UI catalog: ${SITE}/a2ui/catalog.json.

## Sections

${llmsSections}
`


const out = {
  ...sections,
  "agents/AGENTS.md": agents,
  "starter/AGENTS.md": agents,
  "starter/.claude/skills/aimy-ui/SKILL.md": skill,
  "starter-next/AGENTS.md": agents,
  "starter-next/.claude/skills/aimy-ui/SKILL.md": skill,
  "public/llms.txt": llms,
  "public/AGENTS.md": webAgents,
  "package/ui/agents/AGENTS.md": packageAgents,
}
for (const [f, text] of Object.entries(refFiles)) {
  out[`public/agents/reference/${f}`] = text
  out[`package/ui/agents/reference/${f}`] = text
}
out["public/agents/components.json"] = JSON.stringify(components, null, 2) + "\n"
// What every module exports and every component takes, so check_code can say when a name or prop is invented.
out["public/agents/names.json"] = JSON.stringify(manifest.names) + "\n"
// The tokens as DTCG 2025.10 (dark by default, a theme resolver for light), generated from the CSS itself, in
// the tokens package and on the site; and the compact index the server's suggest_token reads.
{
  const { buildTokens } = await import("./tokens-dtcg.mjs")
  const t = buildTokens()
  for (const dir of ["public/tokens", "package/tokens/dtcg"]) {
    out[`${dir}/aimy.tokens.json`] = JSON.stringify(t.tokens, null, 2) + "\n"
    out[`${dir}/aimy.light.tokens.json`] = JSON.stringify(t.light, null, 2) + "\n"
    out[`${dir}/aimy.resolver.json`] = JSON.stringify(t.resolver, null, 2) + "\n"
  }
  out["public/agents/tokens.json"] = JSON.stringify(t.index) + "\n"
}
for (const m of manifest) out[`public/agents/manifest/${m.name}.json`] = JSON.stringify(m, null, 2) + "\n"
// The library's own files, so the doctrine checks know a copied-in one by what it holds: its name and the
// fingerprint of its current source (for a copy made before the registry wrote its header line).
{
  const { libraryPrint } = await import("../server/doctrine-rules.mjs")
  const names = new Set()
  const prints = new Set()
  for (const i of registry.items)
    for (const f of i.files ?? [])
      if (/\.(tsx?|css)$/.test(f.path)) {
        names.add(f.path.split("/").pop())
        prints.add(libraryPrint(read(f.path)))
      }
  out["server/library-files.mjs"] = `// Written by scripts/agent-files.mjs from registry.json. Every file name the library ships, and the
// fingerprint of each one's current source (libraryPrint in doctrine-rules.mjs), so the doctrine checks
// know a copy of a library file by what it holds, not by its name.
export const LIBRARY_FILES = new Set(${JSON.stringify([...names].sort(), null, 2)})
export const LIBRARY_PRINTS = new Set(${JSON.stringify([...prints].sort())})
`
  // The ESLint plugin carries the same checks: copies, so it installs without this repo.
  out["package/eslint-plugin/library-files.mjs"] = out["server/library-files.mjs"]
  out["package/eslint-plugin/doctrine-rules.mjs"] =
    "// Copied by scripts/agent-files.mjs from server/doctrine-rules.mjs. Edit that, not this.\n" + read("server/doctrine-rules.mjs")
}
// The visual audit as one script any browser can run: an agent's browser tool fetches it, evaluates it,
// then calls aimyVisualAudit.visualProblems(). Built from registry/aimy/lib/visual-audit.ts.
{
  const ts = (await import("typescript")).default
  const js = ts.transpileModule(read("registry/aimy/lib/visual-audit.ts"), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText
  const body = js.replace(/^export /gm, "").trim()
  out["public/agents/visual-audit.js"] = `// AiMY UI's visual audit, for any page in a real browser. Generated by scripts/agent-files.mjs from
// registry/aimy/lib/visual-audit.ts. Evaluate this file, then:
//   aimyVisualAudit.describeVisualProblems(aimyVisualAudit.visualProblems(document.body))
;(() => {
${body}
globalThis.aimyVisualAudit = { visualProblems, describeVisualProblems }
})(); // ends in ; so code pasted after it runs on its own
`
}
// Every agent, not only Claude. AGENTS.md is read as it is by Codex, Copilot, Cursor and Windsurf. Gemini CLI
// reads GEMINI.md, which imports it. Copilot's code review reads only its instruction files, so the rules go
// there too. Skills go where each agent looks: .claude/skills (Claude Code; Copilot and Cursor read it too) and
// .agents/skills (Codex, Gemini CLI, Cursor, Windsurf).
const gemini = `<!-- Written by scripts/agent-files.mjs. Gemini CLI reads this file; the rules live in AGENTS.md. -->

@./AGENTS.md
`
// Claude Code reads CLAUDE.md, not AGENTS.md (found by the agent bench, 3 Dec 2026): without this, a Claude
// Code session in an AiMY project never sees the rules unless a skill fires.
const claudeMd = `<!-- Written by scripts/agent-files.mjs. Claude Code reads this file; the rules live in AGENTS.md. -->

@AGENTS.md
`
// Every other agent reads AGENTS.md as it is (Codex, Copilot, Cursor, Windsurf/Devin, Cline, Roo, Kilo, Kiro,
// Junie, Amp, Factory, opencode, Warp, Devin, Jules; checked 3 Dec 2026), except two that need their own file:
// Aider reads only what its config names, and Continue only its rules folder (no imports, so the rules go in whole).
const aider = `# Written by scripts/agent-files.mjs. Aider reads only the files named here; AiMY UI's rules are in AGENTS.md.
read:
  - AGENTS.md
`
const continueRule = () => `---
name: AiMY UI
description: AiMY UI's rules for every screen in an AiMY product.
alwaysApply: true
---

${header}

${core}

${router(LOCAL, `If the folder isn't in the project, the same files are at ${SITE}/agents/reference/.`)}`
const copilot = `---
applyTo: "**"
description: AiMY UI's rules for every screen in an AiMY product.
---

${header}

${core}

${router(LOCAL, `If the folder isn't in the project, the same files are at ${SITE}/agents/reference/.`)}`
const SKILL_DIRS = [".claude/skills", ".agents/skills"]
// The checks outside MCP: ESLint with AiMY's plugin, so "check_code (or the ESLint plugin) finds nothing"
// can be met in any editor, terminal or CI. And the MCP server itself, for the agents that read .mcp.json.
const eslintConfig = `// Written by scripts/agent-files.mjs. AiMY UI's rules as ESLint rules: the same checks as the AiMY UI
// MCP server's check_code. Run them with npx eslint . (or pnpm lint). React's hook rules come too: the
// library's own files name them where they make a deliberate exception.
import aimy from "@flairstech-aimy/eslint-plugin"
import reactHooks from "eslint-plugin-react-hooks"

export default [
  { ignores: ["dist/", ".next/", "out/", "node_modules/"] },
  ...aimy.configs.recommended,
  { files: ["**/*.{js,jsx,ts,tsx}"], plugins: { "react-hooks": reactHooks }, rules: reactHooks.configs.recommended.rules },
]
`
const mcpJson = `${JSON.stringify({ mcpServers: { "aimy-ui": { type: "http", url: `${SITE}/mcp` } } }, null, 2)}\n`
const STARTERS = ["starter", "starter-next"]
for (const s of STARTERS) {
  out[`${s}/eslint.config.js`] = eslintConfig
  out[`${s}/.mcp.json`] = mcpJson
  out[`${s}/GEMINI.md`] = gemini
  out[`${s}/CLAUDE.md`] = claudeMd
  out[`${s}/.aider.conf.yml`] = aider
  out[`${s}/.continue/rules/aimy-ui.md`] = continueRule()
  out[`${s}/.github/instructions/aimy-ui.instructions.md`] = copilot
  for (const d of SKILL_DIRS) {
    out[`${s}/${d}/aimy-ui/SKILL.md`] = skill
    for (const [f, text] of Object.entries(refFiles)) out[`${s}/${d}/aimy-ui/reference/${f}`] = text
    for (const k of SKILLS) out[`${s}/${d}/${k.name}/SKILL.md`] = k.text.replaceAll("{{COMPONENTS}}", componentsRouter)
  }
}
out["public/skills/aimy-ui/SKILL.md"] = skill
for (const [f, text] of Object.entries(refFiles)) out[`public/skills/aimy-ui/reference/${f}`] = text
for (const k of SKILLS)
  out[`public/skills/${k.name}/SKILL.md`] = k.text.replaceAll(
    "{{COMPONENTS}}",
    componentsRouter.replace("../aimy-ui/reference/components-<family>.md`, beside this skill", `${SITE}/agents/reference/components-<family>.md\``)
  )

// The init item installs all of it, so it is listed here and written into registry.json.
{
  const files = [
    { path: "agents/AGENTS.md", type: "registry:file", target: "~/AGENTS.md" },
    { path: "starter/GEMINI.md", type: "registry:file", target: "~/GEMINI.md" },
    { path: "starter/CLAUDE.md", type: "registry:file", target: "~/CLAUDE.md" },
    { path: "starter/.aider.conf.yml", type: "registry:file", target: "~/.aider.conf.yml" },
    { path: "starter/.continue/rules/aimy-ui.md", type: "registry:file", target: "~/.continue/rules/aimy-ui.md" },
    { path: "starter/eslint.config.js", type: "registry:file", target: "~/eslint.config.js" },
    { path: "starter/.mcp.json", type: "registry:file", target: "~/.mcp.json" },
    {
      path: "starter/.github/instructions/aimy-ui.instructions.md",
      type: "registry:file",
      target: "~/.github/instructions/aimy-ui.instructions.md",
    },
  ]
  for (const d of SKILL_DIRS) {
    for (const n of ["aimy-ui", ...SKILLS.map((k) => k.name)])
      files.push({ path: `starter/${d}/${n}/SKILL.md`, type: "registry:file", target: `~/${d}/${n}/SKILL.md` })
    for (const f of Object.keys(refFiles))
      files.push({ path: `starter/${d}/aimy-ui/reference/${f}`, type: "registry:file", target: `~/${d}/aimy-ui/reference/${f}` })
  }
  const init = registry.items.find((i) => i.name === "init")
  if (JSON.stringify(init.files) !== JSON.stringify(files)) {
    init.files = files
    out["registry.json"] = JSON.stringify(registry, null, 2) + "\n"
  }
}

// The AiMY team: the /aimy-team skill (the Chief of Staff) and its six Claude Code subagents, from agents/team.
// Both starters carry them in .claude, the site serves them under /team, and the team item installs them into
// any project (npx shadcn add @aimy/team). Subagents are Claude Code's, so they go in .claude only.
{
  const walk = (dir) =>
    readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]
    )
  const team = [
    ...walk("agents/team/agents").map((src) => ({ src, dest: `.claude/agents/${path.basename(src)}` })),
    ...walk("agents/team/skill").map((src) => ({ src, dest: `.claude/skills/aimy-team/${src.slice("agents/team/skill/".length)}` })),
  ].sort((a, b) => a.dest.localeCompare(b.dest))
  for (const { src, dest } of team) {
    const text = read(src)
    for (const s of STARTERS) out[`${s}/${dest}`] = text
    out[`public/team/${dest.slice(".claude/".length)}`] = text
  }
  const files = team.map(({ dest }) => ({ path: `starter/${dest}`, type: "registry:file", target: `~/${dest}` }))
  let item = registry.items.find((i) => i.name === "team")
  if (!item) {
    item = {
      name: "team",
      type: "registry:item",
      title: "AiMY team",
      description:
        "The AiMY design team for Claude Code: the /aimy-team skill (the Chief of Staff, who plans, briefs and routes fixes) and six subagents, aimy-business-analyst, aimy-ux, aimy-ai-flows, aimy-design-system, aimy-ui and aimy-reviewer, with the team's rules and a write-up of each AiMY product. They take a request to a brief, flows, a build with AiMY UI and a review. Installs into the project's .claude folder.",
      files: [],
    }
    registry.items.splice(registry.items.findIndex((i) => i.name === "init") + 1, 0, item)
  }
  if (JSON.stringify(item.files) !== JSON.stringify(files)) {
    item.files = files
    out["registry.json"] = JSON.stringify(registry, null, 2) + "\n"
  }
}

const check = process.argv.includes("--check")
let stale = 0
for (const [p, text] of Object.entries(out)) {
  const full = path.join(ROOT, p)
  if (check) {
    if (!existsSync(full) || readFileSync(full, "utf8") !== text) {
      console.error(`stale: ${p}`)
      stale++
    }
    continue
  }
  mkdirSync(path.dirname(full), { recursive: true })
  writeFileSync(full, text)
}
if (check && stale) process.exit(1)
console.log(check ? "Agent files: current." : `Agent files: wrote ${Object.keys(out).length}.`)
