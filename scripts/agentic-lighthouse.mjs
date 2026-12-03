#!/usr/bin/env node
// Lighthouse's Agentic Browsing category (Chrome 150 and later; experimental, pass or fail, no score to
// chase) over a few docs pages that hold the parts browser agents find hardest: element names an agent reads
// from the accessibility tree, layout that shifts under it, and WebMCP. Fails when any audit fails.
//
//   node scripts/agentic-lighthouse.mjs http://localhost:4100          (CI serves out/ there)

import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const origin = (process.argv[2] ?? "http://localhost:4100").replace(/\/$/, "")
// The landing page is the docs site's own front, not a part; it is checked by hand.
const PAGES = ["/components/action-review/", "/components/data-table/", "/components/date-picker/", "/components/sortable-list/", "/components/virtual-list/"]
const dir = mkdtempSync(path.join(tmpdir(), "aimy-lh-"))
const failed = []
for (const page of PAGES) {
  const out = path.join(dir, `${page.replace(/\W+/g, "-") || "home"}.json`)
  execFileSync(
    "npx",
    ["--yes", "lighthouse@13.6.0", `${origin}${page}`, "--only-categories=agentic-browsing", "--output=json", `--output-path=${out}`, "--chrome-flags=--headless=new --no-sandbox", "--quiet"],
    { stdio: "inherit", shell: process.platform === "win32" }
  )
  const r = JSON.parse(readFileSync(out, "utf8"))
  const cat = r.categories["agentic-browsing"]
  const bad = cat.auditRefs.map((a) => r.audits[a.id]).filter((a) => a.scoreDisplayMode !== "notApplicable" && a.scoreDisplayMode !== "informative" && (a.score ?? 1) < 1)
  console.log(`${page}: ${bad.length ? `${bad.length} failed` : "passes"} (${cat.auditRefs.length} audits)`)
  for (const a of bad) failed.push(`${page}: ${a.id}: ${a.title}`)
}
if (failed.length) {
  console.error(`Agentic Browsing: ${failed.length} failed.\n${failed.map((f) => `- ${f}`).join("\n")}`)
  process.exit(1)
}
