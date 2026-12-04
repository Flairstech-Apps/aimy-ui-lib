#!/usr/bin/env node
// Scores agents' answers to the tasks in bench/agent/tasks (see bench/agent/README.md). An answer is
// judged on what it builds, not on the names it imports: it must type-check, draw something, pass axe,
// pass check_code, and use the parts the job calls for as parts on the screen.
//
//   node scripts/agent-bench.mjs <answers>            one run: <answers>/<task id>/Screen.tsx …
//   node scripts/agent-bench.mjs <runs>               many: <runs>/<harness>/<condition>/<n>/<task id>/…
//   … --no-render     skip drawing (faster; the score is then out of the 65 static points, scaled)
//   … --save <label>  also write bench/agent/results/<date>-<label>.json
//   … --look          also draw each answer in Chrome at 375, 1024 and 1536px in both themes and run the
//                     visual audit (scripts/agent-bench-browser.mjs); its findings are a gate beside the score
//
// With several runs per condition it reports each condition with the task as the unit (trials averaged
// per task, a 95% interval across tasks), the gates as pass^k, and each condition against the first as a
// paired difference on the same tasks.
//
// Per task, out of 100: type-checks (20, minus 5 per error), draws without throwing (20), axe finds
// nothing (15, minus 5 per violation), check_code finds nothing (20, minus 4 per break), the parts the
// job calls for are used on the screen (15, by share), and nothing on its avoid list (10, by share).
// Answers must sit inside this repo (answers/ is ignored by git), so their imports resolve.

import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs"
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
  // A test the agent wrote beside the screen isn't the screen: it is left out (its test runner's types aren't here).
  const roots = dirs.flatMap((d) => (existsSync(d) ? files(d).filter((f) => /\.tsx?$/.test(f) && !/\.(test|spec)\.tsx?$/.test(f)) : []))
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
  // The gates a trial must pass every time (pass^k): it type-checks, invents no AiMY name, draws, and axe finds nothing.
  const gates = {}
  if (typeErrs) {
    parts.types = Math.max(0, 20 - 5 * typeErrs.length)
    for (const e of typeErrs.slice(0, 3)) notes.push(`Type error: ${e}`)
    gates.types = typeErrs.length === 0
    // An import of an AiMY name that doesn't exist: the part or export was invented.
    const invented = typeErrs.filter((e) => /has no exported member|Cannot find module '@\/(?:components|lib|hooks)\/|Cannot find module '@flairstech-aimy/.test(e))
    gates.invents = invented.length === 0
    if (invented.length) notes.push(`Invented: ${invented.length} AiMY name(s) that don't exist.`)
  }
  if (drawn !== undefined) {
    const r = drawn ?? { rendered: false, error: "The render step didn't run.", axe: [] }
    parts.draws = r.rendered ? 20 : 0
    if (!r.rendered) notes.push(`Didn't draw: ${r.error}`)
    parts.axe = r.rendered ? Math.max(0, 15 - 5 * r.axe.length) : 0
    for (const v of r.axe.slice(0, 3)) notes.push(`axe: ${v}`)
    gates.draws = r.rendered
    gates.axe = r.rendered && r.axe.length === 0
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
  return { id: task.id, score: Math.round((100 * got) / outOf), parts, gates, notes }
}

/** Scores one run folder: every task, with the type check and (unless skipped) the render step. */
export async function scoreRun(dir, { render = true } = {}) {
  // A task the runner gave the agent has a folder (meta.json at least); one with none wasn't run, so it isn't scored.
  const tasks = loadTasks().filter((t) => existsSync(path.resolve(dir, t.id)))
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
const avg = (xs) => xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length)

// Student's t at 97.5% for small samples; 1.96 beyond.
const T975 = [0, 12.71, 4.3, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26, 2.23, 2.2, 2.18, 2.16, 2.14, 2.13, 2.12, 2.11, 2.1, 2.09, 2.09, 2.08, 2.07, 2.07, 2.06, 2.06, 2.06, 2.05, 2.05, 2.05, 2.04]
/** A mean with its 95% interval: { mean, low, high, n }. */
export function interval(xs) {
  const n = xs.length
  const m = avg(xs)
  if (n < 2) return { mean: m, low: m, high: m, n }
  const sd = Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1))
  const half = (T975[n - 1] ?? 1.96) * (sd / Math.sqrt(n))
  return { mean: m, low: m - half, high: m + half, n }
}
const fmt = (c) => `${c.mean.toFixed(1)} (95% interval ${c.low.toFixed(1)} to ${c.high.toFixed(1)}, ${c.n} tasks)`

/**
 * A condition's statistics with the task as the unit: each task's trials averaged, then the mean across
 * tasks with its 95% interval. Gates are pass^k: the share of tasks that passed in every one of their k
 * trials (at 75% a trial, three in a row happen about 42% of the time).
 */
export function conditionStats(runs) {
  const byTask = new Map()
  for (const run of runs) for (const r of run.results) byTask.set(r.id, [...(byTask.get(r.id) ?? []), r])
  const perTask = [...byTask].map(([id, trials]) => ({ id, score: avg(trials.map((t) => t.score)), trials }))
  const gates = {}
  for (const g of ["types", "invents", "draws", "axe", "looks"]) {
    const withGate = perTask.filter((t) => t.trials.every((x) => x.gates && g in x.gates))
    if (!withGate.length) continue
    gates[g] = {
      passK: withGate.filter((t) => t.trials.every((x) => x.gates[g])).length / withGate.length,
      perTrial: avg(withGate.flatMap((t) => t.trials.map((x) => (x.gates[g] ? 1 : 0)))),
      k: Math.min(...withGate.map((t) => t.trials.length)),
    }
  }
  return { score: interval(perTask.map((t) => t.score)), perTask: Object.fromEntries(perTask.map((t) => [t.id, t.score])), gates }
}

/** Conditions compared on the same tasks: the paired difference b − a, { mean, low, high, n }. */
export function pairedDifference(a, b) {
  const ids = Object.keys(a.perTask).filter((id) => id in b.perTask)
  return interval(ids.map((id) => b.perTask[id] - a.perTask[id]))
}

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
    // In the agent's project answer/ sits beside src/, so "../src/conversation" is a fair import: give the
    // run the same neighbour (the starter's src) while it is scored.
    const src = path.join(run.dir, "src")
    const linked = !existsSync(src)
    if (linked) symlinkSync(path.join(ROOT, "starter/src"), src, "junction")
    const results = await scoreRun(run.dir, { render })
    // The look step: Chrome, three widths, both themes, the visual audit. A gate beside the score, not in it.
    if (args.includes("--look")) {
      const { lookAtRun } = await import("./agent-bench-browser.mjs")
      const look = await lookAtRun(run.dir)
      for (const r of results) {
        const views = Object.values(look[r.id] ?? {})
        if (!views.length) continue
        const fixes = [...new Set(views.flatMap((v) => v.problems.filter((p) => p.startsWith("Fix"))))]
        r.gates = { ...r.gates, looks: fixes.length === 0 && views.every((v) => !v.errors.some((e) => e.startsWith("Couldn't draw"))) }
        for (const p of fixes.slice(0, 3)) r.notes.push(`Looks: ${p}`)
      }
    }
    if (linked) unlinkSync(src)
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
  // Per condition, the task as the unit, with the gates' pass^k; then each condition against the first,
  // paired on the same tasks (a two-sample comparison would throw the pairing away).
  {
    const groups = new Map()
    for (const r of report.runs) {
      const key = r.label.split("/").slice(0, -1).join("/") || r.label
      groups.set(key, [...(groups.get(key) ?? []), r])
    }
    report.conditions = {}
    console.log("")
    for (const [k, rs] of groups) {
      const st = conditionStats(rs)
      report.conditions[k] = st
      const g = Object.entries(st.gates).map(([n, v]) => `${n} pass^${v.k} ${Math.round(100 * v.passK)}% (a trial ${Math.round(100 * v.perTrial)}%)`)
      console.log(`${k}: ${fmt(st.score)}${g.length ? `; ${g.join(", ")}` : ""}`)
    }
    const keys = [...groups.keys()]
    if (keys.length > 1) {
      report.differences = {}
      console.log("")
      for (const k of keys.slice(1)) {
        const d = pairedDifference(report.conditions[keys[0]], report.conditions[k])
        report.differences[`${k} - ${keys[0]}`] = d
        console.log(`${k} against ${keys[0]}: ${d.mean >= 0 ? "+" : ""}${fmt(d)}${d.low > 0 || d.high < 0 ? ": a real difference" : ": within the noise"}`)
      }
    }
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
