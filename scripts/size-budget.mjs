#!/usr/bin/env node
// Size budget: fails the build when what an app takes in grows past its limit,
// so a release can't quietly double a component or the theme. Measured
// gzipped, as it travels: each registry item's source (what shadcn copies
// in), the tokens CSS an app imports, and the whole registry. The limits are
// in size-budget.json; raise one on purpose, in the same change that needs it.
//
//   node scripts/size-budget.mjs          (runs inside pnpm build)

import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { gzipSync } from "node:zlib"

const ROOT = path.resolve(import.meta.dirname, "..")
const budget = JSON.parse(readFileSync(path.join(ROOT, "size-budget.json"), "utf8"))
const kb = (n) => `${(n / 1024).toFixed(1)} KB`
const gz = (s) => gzipSync(s).length

const over = []
const rows = []
let total = 0
for (const f of readdirSync(path.join(ROOT, "public/r"))) {
  if (!f.endsWith(".json") || f === "registry.json") continue
  const name = f.replace(/\.json$/, "")
  const item = JSON.parse(readFileSync(path.join(ROOT, "public/r", f), "utf8"))
  const size = gz((item.files ?? []).map((x) => x.content ?? "").join("\n"))
  total += size
  const limit = (budget.items[name] ?? budget.item) * 1024
  rows.push([name, size])
  if (size > limit) over.push(`${name}: ${kb(size)} gzipped, over its ${kb(limit)} budget`)
}
const css = readdirSync(path.join(ROOT, "package/tokens"))
  .filter((f) => f.endsWith(".css"))
  .map((f) => readFileSync(path.join(ROOT, "package/tokens", f), "utf8"))
  .join("\n")
const tokens = gz(css)
if (tokens > budget.tokens * 1024) over.push(`tokens CSS: ${kb(tokens)} gzipped, over its ${kb(budget.tokens * 1024)} budget`)
if (total > budget.registry * 1024) over.push(`the whole registry: ${kb(total)} gzipped, over its ${kb(budget.registry * 1024)} budget`)

if (over.length) {
  console.error(`Size budget: ${over.length} over.\n\n${over.map((o) => `- ${o}`).join("\n")}\n\nMake it smaller, or raise its limit in size-budget.json in the same change, saying why.`)
  process.exit(1)
}
const top = rows.sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, s]) => `${n} ${kb(s)}`).join(", ")
console.log(`Size budget: within. Tokens CSS ${kb(tokens)}, registry ${kb(total)}; largest items ${top}.`)
