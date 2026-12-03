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
// The docs pages and their demos: the examples agents are served come from here (the manifest reads
// their code blocks), and people copy from the demos. The landing page and the lab are not docs.
const DOCS = ["app/(docs)", "components/docs"]

// The library's exemptions, each with its reason, are LIBRARY_EXEMPT in server/doctrine-rules.mjs, so
// they hold for every copy of those files too. One line may also carry `// aimy-allow <rule>: <why>`.
const EXEMPT = {
  "components/docs/behavior-demos.tsx": {
    "raw-control": "The behaviours page shows how to build a part the library doesn't have, so its demos start from plain elements.",
    "hand-built-overlay": "The listbox demo is the behaviour itself (useListbox), shown on a plain list.",
  },
  "components/docs/motion-demos.tsx": { "raw-control": "Each motion token is shown on a bare control, so the motion is all that moves." },
  "app/(docs)/foundations/focus/page.tsx": { "raw-control": "The focus page shows the ring on the browser's own button and field." },
  "app/(docs)/foundations/color/page.tsx": { "faint-text": "The colour page names every ink token, the faint ones included." },
  "app/(docs)/foundations/motion/page.tsx": { "raw-motion": "The motion page names the curves it rules out." },
  "components/docs/batch-c-demos.tsx": { "own-live-region": "Its own live region moves onto announce with the parts' own (round 2, larger item 4)." },
  "components/docs/file-drop-demo.tsx": { "own-live-region": "Its own live region moves onto announce with the parts' own (round 2, larger item 4)." },
  "components/docs/pet-demos.tsx": { "own-live-region": "Its own live region moves onto announce with the parts' own (round 2, larger item 4)." },
  "components/docs/records-demos.tsx": { "own-live-region": "Its own live region moves onto announce with the parts' own (round 2, larger item 4)." },
}
// Docs teach a rule by quoting its break: a Do/Don't's text is words about code, not code.
const QUOTES = /\b(?:doText|dontText)=/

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
  [DOCS, undefined],
]) {
  for (const base of bases) {
    if (!existsSync(path.join(ROOT, base))) continue
    for (const file of walk(path.join(ROOT, base))) {
      const rel = path.relative(ROOT, file).split(path.sep).join("/")
      // In components/docs, only the demos: the rest is the docs site's own chrome.
      if (base === "components/docs" && !/-demos?\.tsx$/.test(rel)) continue
      // A copy of a library file is checked at its source, in registry/; the starters may hold an older one.
      const text = readFileSync(file, "utf8")
      if (!library && isLibraryCopy(rel, text)) continue
      files++
      for (const p of checkSource(text, rel, EXEMPT[rel] ?? {}, { library }))
        if (!(bases === DOCS && QUOTES.test(p.code)))
          problems.push(`${p.file}:${p.line}  [${p.rule}] ${p.why}\n    Use: ${p.use}\n    ${p.code}`)
    }
  }
}

if (problems.length) {
  console.error(`Doctrine lint found ${problems.length} problem(s):\n\n${problems.join("\n\n")}`)
  process.exit(1)
}
console.log(`Doctrine lint: clean (${files} files).`)
