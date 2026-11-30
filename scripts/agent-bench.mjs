#!/usr/bin/env node
// Scores an agent's answers to the tasks in bench/agent/tasks (see bench/agent/README.md).
//
//   node scripts/agent-bench.mjs <answers dir>      answers/<task id>/*.tsx …
//
// Per task, out of 100: the parts it had to use, imported from the library (40); the patterns it
// had to avoid (30); the doctrine rules check_code applies (30, minus 5 per break, not below 0).

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { checkSource } from "../server/doctrine-rules.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")

/** The tasks: front matter (id, uses, avoid) and the brief. */
export function loadTasks(dir = path.join(ROOT, "bench/agent/tasks")) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const src = readFileSync(path.join(dir, f), "utf8")
      const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
      if (!m) throw new Error(`${f} needs front matter`)
      const head = m[1]
      const id = head.match(/^id: (.+)$/m)?.[1]?.trim()
      const uses = (head.match(/^uses: \[(.*)\]$/m)?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean)
      const avoid = [...head.matchAll(/- pattern: "((?:[^"\\]|\\.)*)"\n\s+why: (.+)/g)].map((a) => ({
        // The pattern as written in the front matter, a doubled backslash read as one.
        pattern: new RegExp(a[1].replace(/\\\\/g, "\\")),
        why: a[2].trim(),
      }))
      return { id, uses, avoid, brief: m[2].trim() }
    })
}

function files(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) out.push(...files(full))
    else if (/\.(tsx?|css)$/.test(name)) out.push(full)
  }
  return out
}

/** One task's score from the folder holding the agent's files. */
export function scoreTask(task, dir) {
  if (!existsSync(dir)) return { id: task.id, score: 0, notes: ["No answer."] }
  const list = files(dir)
  const code = list.map((f) => readFileSync(f, "utf8")).join("\n")
  const notes = []
  // Imported from the library: a copied component (@/components/…) or the package.
  const imported = new Set(
    [...code.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](?:@\/components\/[^"']+|@flairstech-aimy\/ui)["']/g)].flatMap((m) =>
      m[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0])
    )
  )
  const missing = task.uses.filter((u) => !imported.has(u))
  const usesScore = task.uses.length ? Math.round((40 * (task.uses.length - missing.length)) / task.uses.length) : 40
  if (missing.length) notes.push(`Didn't use: ${missing.join(", ")}.`)
  const hit = task.avoid.filter((a) => a.pattern.test(code))
  const avoidScore = task.avoid.length ? Math.round((30 * (task.avoid.length - hit.length)) / task.avoid.length) : 30
  for (const h of hit) notes.push(`Should avoid: ${h.why}.`)
  const problems = list.flatMap((f) => checkSource(readFileSync(f, "utf8"), path.relative(dir, f)))
  const rulesScore = Math.max(0, 30 - 5 * problems.length)
  for (const p of problems.slice(0, 5)) notes.push(`${p.file}:${p.line} [${p.rule}] ${p.why}`)
  return { id: task.id, score: usesScore + avoidScore + rulesScore, notes }
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, "/").replace(/^(?=[A-Za-z]:)/, "/")}` || process.argv[1]?.endsWith("agent-bench.mjs")) {
  const answers = process.argv[2]
  if (!answers) {
    console.error("Give the folder of answers: node scripts/agent-bench.mjs answers")
    process.exit(1)
  }
  const results = loadTasks().map((t) => scoreTask(t, path.resolve(answers, t.id)))
  for (const r of results) console.log(`${String(r.score).padStart(3)}  ${r.id}${r.notes.length ? `\n     ${r.notes.join("\n     ")}` : ""}`)
  const avg = Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
  console.log(`\n${avg}/100 across ${results.length} tasks.`)
}
