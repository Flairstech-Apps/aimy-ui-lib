#!/usr/bin/env node
// The bench's error analysis, after every run (Hamel Husain's loop): a person reads the failed trials and
// writes the first thing that went wrong in each; the notes are grouped and counted; each top group gets
// the cheapest fix of its kind; and tasks that pass every time graduate into the regression set.
//
//   node scripts/agent-bench-errors.mjs sheet <results.json> <answers tree>   a sheet of failed trials to read
//   node scripts/agent-bench-errors.mjs count <sheet.md>                     groups and counts the notes written
//   node scripts/agent-bench-errors.mjs graduate <results.json>…             tasks at 100 in every trial
//
// The sheet goes to bench/agent/errors/<date>-<label>.md: per failed trial, the score's deductions, what
// the agent said at the end, its MCP calls (when answers/mcp-usage.jsonl has them), and two lines to fill
// in: "First failure:" and "Group:". Groups are free words (a missing find, wrong use, an invented
// pattern, a grader bug, …); count tallies them and says the cheapest fix for the common kinds.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { ROOT } from "../bench/agent/paths.mjs"

const FIX = {
  "missing find": "a synonym in agents/synonyms.json, or an example on the part's docs page",
  "wrong use": "a sharper rule message, or a Do/Don't on the part's page",
  "invented pattern": "a candidate part: if agents keep building it, the library may be missing it",
  "grader bug": "fix the grader (scripts/agent-bench.mjs), then rescore: the answer was right",
  "harness": "fix the harness (scripts/agent-bench-run.mjs) and smoke-test one task per condition",
}

function sheet(resultsFile, tree) {
  const report = JSON.parse(readFileSync(resultsFile, "utf8"))
  const label = path.basename(resultsFile, ".json")
  const blocks = []
  for (const run of report.runs)
    for (const r of run.results) {
      if (r.score >= 100) continue
      const dir = path.join(tree, run.label, r.id)
      const meta = existsSync(path.join(dir, "meta.json")) ? JSON.parse(readFileSync(path.join(dir, "meta.json"), "utf8")) : {}
      blocks.push(
        [
          `## ${run.label} · ${r.id} · ${r.score}`,
          "",
          ...r.notes.map((n) => `- ${n}`),
          "",
          meta.said ? `What the agent said at the end:\n\n> ${String(meta.said).slice(0, 600).replace(/\n+/g, "\n> ")}` : "The agent said nothing at the end.",
          "",
          `Answer: \`${path.relative(ROOT, dir).split(path.sep).join("/")}\``,
          "",
          "First failure: ",
          "Group: ",
        ].join("\n")
      )
    }
  const dir = path.join(ROOT, "bench/agent/errors")
  mkdirSync(dir, { recursive: true })
  const file = path.join(dir, `${label}.md`)
  writeFileSync(
    file,
    `# Failed trials: ${label}\n\nRead each trial and write the first thing that went wrong, then a group in a few words (${Object.keys(FIX).join(", ")}, or your own). Then run \`node scripts/agent-bench-errors.mjs count ${path.relative(ROOT, file).split(path.sep).join("/")}\`.\n\n${blocks.join("\n\n")}\n`
  )
  console.log(`${blocks.length} failed trials in ${path.relative(ROOT, file)}.`)
}

function count(file) {
  const text = readFileSync(file, "utf8")
  const groups = new Map()
  for (const m of text.matchAll(/^Group:\s*(.+)$/gm)) {
    const g = m[1].trim().toLowerCase()
    if (g) groups.set(g, (groups.get(g) ?? 0) + 1)
  }
  if (!groups.size) return console.log("No groups written yet: fill in a Group: line under each trial.")
  for (const [g, n] of [...groups].sort((a, b) => b[1] - a[1])) console.log(`${n}× ${g}${FIX[g] ? ` → ${FIX[g]}` : ""}`)
}

function graduate(files) {
  const byTask = new Map()
  for (const f of files) for (const run of JSON.parse(readFileSync(f, "utf8")).runs) for (const r of run.results) byTask.set(r.id, [...(byTask.get(r.id) ?? []), r.score])
  const passed = [...byTask].filter(([, xs]) => xs.length >= 3 && xs.every((x) => x === 100)).map(([id]) => id)
  const file = path.join(ROOT, "bench/agent/regression.json")
  const was = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).tasks : []
  const tasks = [...new Set([...was, ...passed])].sort()
  writeFileSync(file, JSON.stringify({ $comment: "Tasks that scored 100 in every one of at least three trials: they guard against regressions, and no longer tell conditions apart.", tasks }, null, 2) + "\n")
  console.log(`${passed.length} task(s) at 100 in every trial; the regression set holds ${tasks.length}.`)
}

if (process.argv[1]?.endsWith("agent-bench-errors.mjs")) {
  const [cmd, ...rest] = process.argv.slice(2)
  if (cmd === "sheet" && rest[0] && rest[1]) sheet(path.resolve(rest[0]), path.resolve(rest[1]))
  else if (cmd === "count" && rest[0]) count(path.resolve(rest[0]))
  else if (cmd === "graduate" && rest.length) graduate(rest.map((f) => path.resolve(f)))
  else {
    console.error("Usage: sheet <results.json> <answers tree> | count <sheet.md> | graduate <results.json>…")
    process.exit(1)
  }
}
