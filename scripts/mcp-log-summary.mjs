#!/usr/bin/env node
// Reads the MCP server's opt-in usage log (AIMY_MCP_LOG) and says what to fix:
// searches that found nothing (add the words to agents/synonyms.json, or the
// part is missing), the parts agents fetch most (their docs matter most), and
// the rules agents break most (sharpen the rule's message, or the docs).
//
//   node scripts/mcp-log-summary.mjs <log file>

import { readFileSync } from "node:fs"

const file = process.argv[2]
if (!file) {
  console.error("Give the log file: node scripts/mcp-log-summary.mjs mcp.jsonl")
  process.exit(1)
}
const lines = readFileSync(file, "utf8")
  .split("\n")
  .filter(Boolean)
  .flatMap((l) => {
    try {
      return [JSON.parse(l)]
    } catch {
      return []
    }
  })
const count = (xs) => [...xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1])
const searches = lines.filter((l) => l.tool === "search_components" && l.query)
const missed = searches.filter((l) => l.hits === 0)
const parts = lines.filter((l) => l.tool === "get_component")
const rules = new Map()
for (const l of lines.filter((x) => x.tool === "check_code")) for (const [r, n] of Object.entries(l.rules ?? {})) rules.set(r, (rules.get(r) ?? 0) + n)
const checks = lines.filter((l) => l.tool === "check_code")

console.log(`${lines.length} tool calls, from ${lines[0]?.at ?? "?"} to ${lines.at(-1)?.at ?? "?"}.\n`)
console.log(`Searches that found nothing (${missed.length} of ${searches.length}): add their words to agents/synonyms.json, or the part is missing.`)
for (const [q, n] of count(missed.map((l) => l.query)).slice(0, 15)) console.log(`  ${n}× "${q}"`)
console.log(`\nParts fetched most (${parts.length} fetches): their docs and examples matter most.`)
for (const [p, n] of count(parts.map((l) => l.part)).slice(0, 15)) console.log(`  ${n}× ${p}`)
const unknown = parts.filter((l) => l.found === false)
if (unknown.length) {
  console.log(`\nNames asked for that don't exist (${unknown.length}): an agent expected a part by this name.`)
  for (const [p, n] of count(unknown.map((l) => l.part)).slice(0, 10)) console.log(`  ${n}× ${p}`)
}
const clean = checks.filter((l) => l.breaks === 0).length
console.log(`\ncheck_code: ${checks.length} checks, ${clean} clean. Rules broken most: sharpen their message or the docs they point to.`)
for (const [r, n] of [...rules].sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(`  ${n}× ${r}`)
