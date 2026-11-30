#!/usr/bin/env node
// Doctrine lint: fails the build on patterns the AiMY system forbids, so the
// rules are enforced by CI instead of remembered. Scans the library source
// (registry/) that ships to products.
//
// Each rule names the rule it enforces. Exemptions are listed by file with a
// reason, never silently.

import { readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { checkSource } from "../server/doctrine-rules.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const SCAN = ["registry"]

// Files allowed to break one named rule, with the reason.
const EXEMPT = {
  "registry/aimy/brand/aimy-mark.tsx": {
    "raw-colour": "The logo's own gradient stops and wordmark blue are the brand mark, not UI colour.",
  },
  "registry/aimy/ui/orb.tsx": {
    "raw-colour": "The Silk orb is a canvas drawing in the products' own strand colours (voice.js makeSilk), not UI colour.",
  },
  "registry/aimy/lib/pet-engine.ts": {
    "raw-colour": "The pets' drawings, verbatim from the pets showcase: each pet's own fur, glass and sprite palette is part of the character, not UI colour.",
  },
  "registry/aimy/ui/thinking.tsx": {
    "raw-colour": "The think-mark paints each particle in the logo's own gradient colour (read from MARK_GRADIENT), as the products do.",
  },
}


function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(tsx?|css)$/.test(name)) out.push(full)
  }
  return out
}

const problems = []
for (const base of SCAN) {
  for (const file of walk(path.join(ROOT, base))) {
    const rel = path.relative(ROOT, file).split(path.sep).join("/")
    // The rules live in server/doctrine-rules.mjs, shared with the MCP server's check_code tool.
    for (const p of checkSource(readFileSync(file, "utf8"), rel, EXEMPT[rel] ?? {}))
      problems.push(`${p.file}:${p.line}  [${p.rule}] ${p.why}\n    ${p.code}`)
  }
}

if (problems.length) {
  console.error(`Doctrine lint found ${problems.length} problem(s):\n\n${problems.join("\n\n")}`)
  process.exit(1)
}
console.log("Doctrine lint: clean.")
