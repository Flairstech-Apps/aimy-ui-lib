#!/usr/bin/env node
// Scores agents' answers to the tasks in bench/agent/tasks (see bench/agent/README.md). An answer is
// judged on what it builds, not on the names it imports: it must type-check, draw something, pass axe,
// pass check_code, and use the parts the job calls for as parts on the screen.
//
//   node scripts/agent-bench.mjs <answers>            one run: <answers>/<task id>/Screen.tsx …
//   node scripts/agent-bench.mjs <runs>               many: <runs>/<harness>/<condition>/<n>/<task id>/…
//   … --no-render     skip drawing (faster; the score is then out of the 65 static points, scaled)
//   … --save <label>  also write bench/agent/results/<date>-<label>.json
//
// Per task, out of 100: type-checks (20, minus 5 per error), draws without throwing (20), axe finds
// nothing (15, minus 5 per violation), check_code finds nothing (20, minus 4 per break), the parts the
// job calls for are used on the screen (15, by share), and nothing on its avoid list (10, by share).
// Answers must sit inside this repo (answers/ is ignored by git), so their imports resolve.

import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { ROOT, TS_PATHS } from "../bench/agent/paths.mjs"
import { checkSource } from "../server/doctrine-rules.mjs"

const TASKS = path.join(ROOT, "bench/agent/tasks")

/** The tasks: front matter (id, type, area, expect, avoid, start) and the brief. */
export function loadTasks(dir = TASKS) {
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((f) => {
      const src = readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n")
      const m = src.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
      if (!m) throw new Error(`${f} needs front matter`)
      const head = m[1]
      const field = (k) => head.match(new RegExp(`^${k}: (.+)$`, "m"))?.[1]?.trim()
      const list = (k) => (head.match(new RegExp(`^${k}: \\[(.*)\\]$`, "m"))?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean)
      const avoid = [...head.matchAll(/- pattern: "((?:[^"\\]|\\.)*)"\n\s+why: (.+)/g)].map((a) => ({
        // The pattern as written in the front matter, a doubled backslash read as one.
        pattern: new RegExp(a[1].replace(/\\\\/g, "\\")),
        why: a[2].trim(),
      }))
      return { id: field("id"), type: field("type") ?? "new-screen", area: field("area") ?? "", expect: list("expect"), avoid, start: field("start"), parts: field("parts") ?? "all", brief: m[2].trim() }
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

/** Names imported from AiMY UI: a copied part (@/components/…, @/lib/…, @/hooks/…) or the package. */
function importedFromAimy(code) {
  const names = new Set()
  for (const m of code.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*["'](@\/(?:components|lib|hooks)\/[^"']+|@flairstech-aimy\/ui(?:\/[a-z]+)?)["']/g))
    for (const n of m[1].split(",")) {
      const name = n.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop()
      if (name) names.add(name)
    }
  return names
}

/** Whether the answer uses a part the job calls for: imported from AiMY UI and drawn (<Name …>) or called (name()). */
function uses(code, imported, want) {
  return want.split("|").some((alt) => {
    const call = alt.endsWith("()")
    const name = call ? alt.slice(0, -2) : alt
    if (!imported.has(name)) return false
    return call ? new RegExp(`\\b${name}\\(`).test(code) : new RegExp(`<${name}[\\s/>]`).test(code)
  })
}

/** Type errors per task folder, from one program over every answer (paths as an app that copied AiMY UI in). */
async function typeErrors(dirs) {
  const ts = (await import("typescript")).default
  const roots = dirs.flatMap((d) => (existsSync(d) ? files(d).filter((f) => /\.tsx?$/.test(f)) : []))
  const out = new Map(dirs.map((d) => [path.resolve(d), []]))
  if (!roots.length) return out
  const program = ts.createProgram(roots, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    esModuleInterop: true,
    resolveJsonModule: true,
    baseUrl: ROOT,
    paths: TS_PATHS,
    lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.esnext.d.ts"],
  })
  for (const d of ts.getPreEmitDiagnostics(program)) {
    const file = d.file?.fileName ? path.resolve(d.file.fileName) : ""
    for (const [dir, list] of out)
      if (file.startsWith(dir + path.sep)) {
        const { line } = d.file.getLineAndCharacterOfPosition(d.start ?? 0)
        list.push(`${path.relative(dir, file)}:${line + 1} ${ts.flattenDiagnosticMessageText(d.messageText, " ").slice(0, 200)}`)
      }
  }
  return out
}

/** Draws every answer in one run folder (vitest, jsdom) and runs axe; null when it couldn't run. */
function renderRun(dir) {
  const out = path.join(tmpdir(), `aimy-bench-${process.pid}-${Date.now()}.json`)
  try {
    execFileSync(process.execPath, [path.join(ROOT, "node_modules/vitest/vitest.mjs"), "run", "--config", "bench/agent/vitest.bench.config.mts"], {
      cwd: ROOT,
      env: { ...process.env, BENCH_ANSWERS: path.resolve(dir), BENCH_OUT: out },
      stdio: "pipe",
      timeout: 600_000,
    })
  } catch {
    // vitest fails when a module can't load; whatever it wrote still counts.
  }
  return existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : null
}

/** One task's score from the folder holding the agent's files. typeErrs and drawn come from the run-wide steps. */
export function scoreTask(task, dir, { typeErrs, drawn } = {}) {
  if (!existsSync(dir)) return { id: task.id, score: 0, parts: {}, notes: ["No answer."] }
  const list = files(dir)
  const code = list.map((f) => readFileSync(f, "utf8")).join("\n")
  const notes = []
  const parts = {}
  if (typeErrs) {
    parts.types = Math.max(0, 20 - 5 * typeErrs.length)
    for (const e of typeErrs.slice(0, 3)) notes.push(`Type error: ${e}`)
  }
  if (drawn !== undefined) {
    const r = drawn ?? { rendered: false, error: "The render step didn't run.", axe: [] }
    parts.draws = r.rendered ? 20 : 0
    if (!r.rendered) notes.push(`Didn't draw: ${r.error}`)
    parts.axe = r.rendered ? Math.max(0, 15 - 5 * r.axe.length) : 0
    for (const v of r.axe.slice(0, 3)) notes.push(`axe: ${v}`)
  }
  const problems = list.flatMap((f) => checkSource(readFileSync(f, "utf8"), path.relative(dir, f).split(path.sep).join("/")))
  parts.rules = Math.max(0, 20 - 4 * problems.length)
  for (const p of problems.slice(0, 5)) notes.push(`${p.file}:${p.line} [${p.rule}] ${p.why}`)
  const imported = importedFromAimy(code)
  const missing = task.expect.filter((e) => !uses(code, imported, e))
  parts.reuse = task.expect.length ? Math.round((15 * (task.expect.length - missing.length)) / task.expect.length) : 15
  if (missing.length) notes.push(`Didn't use on the screen: ${missing.join(", ")}.`)
  const hit = task.avoid.filter((a) => a.pattern.test(code))
  parts.avoid = task.avoid.length ? Math.round((10 * (task.avoid.length - hit.length)) / task.avoid.length) : 10
  for (const h of hit) notes.push(`Should avoid: ${h.why}.`)
  const got = Object.values(parts).reduce((s, n) => s + n, 0)
  const outOf = 20 + 15 + 10 + (typeErrs ? 20 : 0) + (drawn !== undefined ? 35 : 0)
  return { id: task.id, score: Math.round((100 * got) / outOf), parts, notes }
}

/** Scores one run folder: every task, with the type check and (unless skipped) the render step. */
export async function scoreRun(dir, { render = true } = {}) {
  const tasks = loadTasks()
  const dirs = tasks.map((t) => path.resolve(dir, t.id))
  const errs = await typeErrors(dirs)
  const drew = render ? renderRun(dir) : null
  return tasks.map((t, i) =>
    scoreTask(t, dirs[i], { typeErrs: errs.get(dirs[i]) ?? [], ...(render ? { drawn: drew?.[t.id] ?? null } : {}) })
  )
}

/** The run folders under a tree: a folder holding task folders is a run; otherwise look one level down. */
function runsUnder(dir, ids, label = "") {
  const kids = readdirSync(dir).filter((n) => statSync(path.join(dir, n)).isDirectory())
  if (kids.some((k) => ids.has(k))) return [{ label: label || ".", dir }]
  return kids.flatMap((k) => runsUnder(path.join(dir, k), ids, label ? `${label}/${k}` : k))
}

const mean = (xs) => Math.round(xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length))

if (process.argv[1]?.endsWith("agent-bench.mjs")) {
  const args = process.argv.slice(2)
  const answers = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--save")
  if (!answers) {
    console.error("Give the folder of answers: node scripts/agent-bench.mjs answers")
    process.exit(1)
  }
  const render = !args.includes("--no-render")
  const ids = new Set(loadTasks().map((t) => t.id))
  const runs = runsUnder(path.resolve(answers), ids)
  const report = { date: new Date().toISOString().slice(0, 10), render, runs: [] }
  for (const run of runs) {
    const results = await scoreRun(run.dir, { render })
    report.runs.push({ label: run.label, average: mean(results.map((r) => r.score)), results })
    if (runs.length === 1) {
      for (const r of results) console.log(`${String(r.score).padStart(3)}  ${r.id}${r.notes.length ? `\n     ${r.notes.join("\n     ")}` : ""}`)
    }
    console.log(`${runs.length > 1 ? `${run.label}: ` : "\n"}${mean(results.map((r) => r.score))}/100 across ${results.length} tasks${render ? "" : " (static checks only, scaled)"}.`)
  }
  // Several runs of one condition (harness/condition/n): the spread says how far one run can be trusted.
  if (runs.length > 1) {
    const groups = new Map()
    for (const r of report.runs) {
      const key = r.label.split("/").slice(0, -1).join("/") || r.label
      groups.set(key, [...(groups.get(key) ?? []), r.average])
    }
    console.log("")
    for (const [k, xs] of groups) console.log(`${k}: mean ${mean(xs)}, from ${Math.min(...xs)} to ${Math.max(...xs)} over ${xs.length} runs`)
  }
  const save = args[args.indexOf("--save") + 1]
  if (args.includes("--save") && save) {
    const dir = path.join(ROOT, "bench/agent/results")
    mkdirSync(dir, { recursive: true })
    const file = path.join(dir, `${report.date}-${save}.json`)
    writeFileSync(file, JSON.stringify(report, null, 2) + "\n")
    console.log(`Saved ${path.relative(ROOT, file)}`)
  }
}
