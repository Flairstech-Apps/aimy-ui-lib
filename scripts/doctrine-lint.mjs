#!/usr/bin/env node
// Doctrine lint: fails the build on patterns the AiMY system forbids, so the
// rules are enforced by CI instead of remembered. Scans the library source
// (registry/) that ships to products, and the apps we hand out as examples
// (the starters and the demo), which agents copy from.
//
// The rules live in server/doctrine-rules.mjs, shared with the MCP server's
// check_code tool and the ESLint plugin. Rules marked app apply to the
// starters and the demo, not to the library, which builds the primitives they
// point to. Exemptions are listed by file with a reason, never silently.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { checkSource, isLibraryCopy } from "../server/doctrine-rules.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const LIBRARY = ["registry"]
const APPS = ["starter/src", "starter-next/src", "demo/src"]

// The library's exemptions, each with its reason, are LIBRARY_EXEMPT in server/doctrine-rules.mjs, so
// they hold for every copy of those files too. One line may also carry `// aimy-allow <rule>: <why>`.
const EXEMPT = {}

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist") continue
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(tsx?|css)$/.test(name)) out.push(full)
  }
  return out
}

const problems = []
let files = 0
for (const [bases, library] of [
  [LIBRARY, true],
  [APPS, undefined],
]) {
  for (const base of bases) {
    if (!existsSync(path.join(ROOT, base))) continue
    for (const file of walk(path.join(ROOT, base))) {
      const rel = path.relative(ROOT, file).split(path.sep).join("/")
      // A copy of a library file is checked at its source, in registry/; the starters may hold an older one.
      if (!library && isLibraryCopy(rel)) continue
      files++
      for (const p of checkSource(readFileSync(file, "utf8"), rel, EXEMPT[rel] ?? {}, { library }))
        problems.push(`${p.file}:${p.line}  [${p.rule}] ${p.why}\n    Use: ${p.use}\n    ${p.code}`)
    }
  }
}

if (problems.length) {
  console.error(`Doctrine lint found ${problems.length} problem(s):\n\n${problems.join("\n\n")}`)
  process.exit(1)
}
console.log(`Doctrine lint: clean (${files} files).`)
