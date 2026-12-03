#!/usr/bin/env node
// Size budget: fails the build when what an app takes in grows past its limit,
// so a release can't quietly double a component or the theme. Measured
// gzipped, as it travels: each registry item's source (what shadcn copies
// in), the tokens CSS an app imports, and the whole registry. The limits are
// in size-budget.json; raise one on purpose, in the same change that needs it.
//
//   node scripts/size-budget.mjs          (runs inside pnpm check and pnpm build)
//
// In pnpm check, before a build, the registry's built items (public/r) may not exist yet: those parts
// are skipped and said, and the MCP answers are read from public/ instead of out/.

import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { gzipSync } from "node:zlib"

const ROOT = path.resolve(import.meta.dirname, "..")
const budget = JSON.parse(readFileSync(path.join(ROOT, "size-budget.json"), "utf8"))
const kb = (n) => `${(n / 1024).toFixed(1)} KB`
const gz = (s) => gzipSync(s).length

const over = []
const rows = []
let total = 0
const skipped = []
const built = existsSync(path.join(ROOT, "public/r"))
if (!built) skipped.push("registry items (run pnpm registry:build first)")
for (const f of built ? readdirSync(path.join(ROOT, "public/r")) : []) {
  if (!f.endsWith(".json") || f === "registry.json") continue
  const name = f.replace(/\.json$/, "")
  const item = JSON.parse(readFileSync(path.join(ROOT, "public/r", f), "utf8"))
  const size = gz((item.files ?? []).map((x) => x.content ?? "").join("\n"))
  total += size
  const limit = (budget.items[name] ?? budget.item) * 1024
  rows.push([name, size])
  if (size > limit) over.push(`${name}: ${kb(size)} gzipped, over its ${kb(limit)} budget`)
}
// What every app takes in: index.css and the files it imports. The opt-in sheets (pet.css, tailwind.css …)
// each have their own limit, since only the apps that use them load them.
const TOK = path.join(ROOT, "package/tokens")
const imported = [...readFileSync(path.join(TOK, "index.css"), "utf8").matchAll(/@import\s+"\.\/([^"]+\.css)"/g)].map((m) => m[1])
const core = ["index.css", ...imported]
const tokens = gz(core.map((f) => readFileSync(path.join(TOK, f), "utf8")).join("\n"))
if (tokens > budget.tokens * 1024) over.push(`tokens CSS (index.css and its imports): ${kb(tokens)} gzipped, over its ${kb(budget.tokens * 1024)} budget`)
for (const f of readdirSync(TOK).filter((x) => x.endsWith(".css") && !core.includes(x))) {
  const size = gz(readFileSync(path.join(TOK, f), "utf8"))
  const limit = (budget.sheets?.[f] ?? budget.sheet ?? 12) * 1024
  if (size > limit) over.push(`${f}: ${kb(size)} gzipped, over its ${kb(limit)} budget`)
}
// What agents read: the always-on files stay small; detail lives in the reference files, read on demand.
for (const [file, limitKb] of Object.entries(budget.agents ?? {})) {
  const full = path.join(ROOT, file)
  const size = readFileSync(full, "utf8").length
  if (size > limitKb * 1024) over.push(`${file}: ${kb(size)}, over its ${limitKb} KB budget (agents read it every session; move detail into a reference file)`)
}
const refDir = path.join(ROOT, "public/agents/reference")
for (const f of readdirSync(refDir)) {
  const size = readFileSync(path.join(refDir, f), "utf8").length
  if (size > (budget.reference ?? 14) * 1024) over.push(`agents/reference/${f}: ${kb(size)}, over the ${budget.reference ?? 14} KB a reference file may be; split it`)
}
// What the MCP server answers: every get_component, concise, detailed and with its source, and a broad
// search, stay inside their limits (Claude Code's default limit for one tool answer is 25,000 tokens).
// Read from the build (out/), as the server reads it, or from public/ before a build. The rules, the
// skills and every resource are measured too: they are answers an agent reads whole.
let biggest = ["", 0]
const site = path.join(ROOT, existsSync(path.join(ROOT, "out/agents/components.json")) ? "out" : "public")
if (budget.mcp && existsSync(path.join(site, "agents/components.json"))) {
  const { call } = await import(pathToFileURL(path.join(ROOT, "server/mcp.mjs")).href)
  const SITE = "https://aimy-ui-lib.aimy.flairstech.com"
  const ctx = { root: site, origin: SITE, baked: SITE, version: "budget" }
  const size = async (name, args) => (await call(ctx, "tools/call", { name, arguments: args })).content.map((c) => c.text ?? "").join("").length
  const rulesKb = budget.mcp.rules ?? 16
  if ((await size("get_rules", {})) > rulesKb * 1024) over.push(`MCP get_rules (the core): over its ${rulesKb} KB budget`)
  const { resources } = await call(ctx, "resources/list", {})
  for (const r of resources) {
    const { contents } = await call(ctx, "resources/read", { uri: r.uri })
    const n = contents.map((c) => c.text ?? "").join("").length
    const limit = r.uri.startsWith("aimy-ui://rules/") ? rulesKb : (budget.mcp.skill ?? 24)
    if (n > limit * 1024) over.push(`MCP resource ${r.uri}: ${kb(n)}, over its ${limit} KB budget`)
    const topic = r.uri.startsWith("aimy-ui://rules/") ? r.uri.slice("aimy-ui://rules/".length) : undefined
    const skill = r.uri.startsWith("skill://aimy-ui/aimy-ui-") ? r.uri.slice("skill://aimy-ui/".length) : undefined
    if (topic && (await size("get_rules", { topic })) > rulesKb * 1024) over.push(`MCP get_rules ${topic}: over its ${rulesKb} KB budget`)
    if (skill && (await size("get_skill", { name: skill })) > (budget.mcp.skill ?? 24) * 1024) over.push(`MCP get_skill ${skill}: over its ${budget.mcp.skill ?? 24} KB budget`)
  }
  if (!existsSync(path.join(site, "r"))) skipped.push("get_component answers (no built registry to read)")
  for (const c of existsSync(path.join(site, "r")) ? JSON.parse(readFileSync(path.join(site, "agents/components.json"), "utf8")) : []) {
    for (const [mode, args, limit] of [
      ["concise", { name: c.name }, budget.mcp.concise],
      ["detailed", { name: c.name, detail: "detailed" }, budget.mcp.detailed],
      ["source", { name: c.name, source: true }, budget.mcp.source],
    ]) {
      const n = await size("get_component", args)
      if (mode === "concise" && n > biggest[1]) biggest = [c.name, n]
      if (n > limit * 1024) over.push(`MCP get_component ${c.name} (${mode}): ${kb(n)}, over its ${limit} KB budget`)
    }
  }
  const search = await size("search_components", { query: "", limit: 50 })
  if (search > budget.mcp.search * 1024) over.push(`MCP search_components (50 at once): ${kb(search)}, over its ${budget.mcp.search} KB budget`)
}
if (total > budget.registry * 1024) over.push(`the whole registry: ${kb(total)} gzipped, over its ${kb(budget.registry * 1024)} budget`)

if (over.length) {
  console.error(`Size budget: ${over.length} over.\n\n${over.map((o) => `- ${o}`).join("\n")}\n\nMake it smaller, or raise its limit in size-budget.json in the same change, saying why.`)
  process.exit(1)
}
const top = rows.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, s]) => `${n} ${kb(s)}`).join(", ")
console.log(`Size budget: within. Tokens CSS ${kb(tokens)}, registry ${kb(total)}; largest items ${top || "not built"}.${biggest[1] ? ` Largest concise get_component: ${biggest[0]} ${kb(biggest[1])}.` : ""}${skipped.length ? ` Skipped: ${skipped.join("; ")}.` : ""}`)
