#!/usr/bin/env node
// Runs an agent over the bench tasks in fresh copies of the starter, one layer of help switched on at a
// time, and keeps its answers for scripts/agent-bench.mjs to score. It spends model tokens: a full run
// is tasks × runs × conditions agent sessions.
//
//   node scripts/agent-bench-run.mjs --condition mcp --runs 3
//   node scripts/agent-bench-run.mjs --harness codex --condition rules --tasks approve-email,payroll-estimate
//
// Conditions (what the agent has, each adding to the one before):
//   bare    no AGENTS.md, no skills, no MCP: what an agent knows on its own
//   rules   AGENTS.md and the skills, as init installs them; no MCP (the docs alone)
//   mcp     rules and the AiMY UI MCP server
//   loop    mcp, and the brief asks it to run check_code until it finds nothing
// Harnesses: claude (Claude Code, `claude -p`), codex (`codex exec`; not tried here).
// Answers land in answers/<harness>/<condition>/<n>/<task>/, with meta.json (turns, tokens, cost, time).

import { spawnSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { loadTasks } from "./agent-bench.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const SITE = "https://aimy-ui-lib.aimy.flairstech.com"
const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`)
  return i > 0 ? process.argv[i + 1] : d
}
const harness = arg("harness", "claude")
const condition = arg("condition", "mcp")
const runs = Number(arg("runs", "1"))
const model = arg("model")
const only = arg("tasks")?.split(",")
if (!["bare", "rules", "mcp", "loop"].includes(condition)) throw new Error(`Unknown condition ${condition}`)

const brief = readFileSync(path.join(ROOT, "bench/agent/BRIEF.md"), "utf8").trim()
const LOOP = "\n\nBefore you stop, run the AiMY UI MCP server's check_code on every file in answer/, fix every break, and run it again until it finds nothing."

function project(task) {
  const dir = mkdtempSync(path.join(tmpdir(), `aimy-bench-${task.id}-`))
  cpSync(path.join(ROOT, "starter"), dir, { recursive: true, filter: (src) => !/node_modules|[\\/]dist[\\/]?/.test(src) })
  if (condition === "bare") for (const f of ["AGENTS.md", "GEMINI.md", ".claude/skills", ".agents/skills", ".github/instructions"]) rmSync(path.join(dir, f), { recursive: true, force: true })
  if (condition === "mcp" || condition === "loop") writeFileSync(path.join(dir, ".mcp.json"), JSON.stringify({ mcpServers: { "aimy-ui": { type: "http", url: `${SITE}/mcp` } } }, null, 2))
  mkdirSync(path.join(dir, "answer"), { recursive: true })
  if (task.start) cpSync(path.join(ROOT, "bench/agent", task.start), path.join(dir, "answer"), { recursive: true })
  return dir
}

function run(task, dir) {
  const prompt = `${brief}\n\n## The task\n\n${task.brief}${condition === "loop" ? LOOP : ""}`
  const started = Date.now()
  const shell = process.platform === "win32"
  if (harness === "claude") {
    const args = ["-p", prompt, "--output-format", "json", "--permission-mode", "acceptEdits", "--max-turns", "80"]
    if (condition === "mcp" || condition === "loop") args.push("--mcp-config", ".mcp.json")
    if (model) args.push("--model", model)
    const r = spawnSync("claude", args, { cwd: dir, encoding: "utf8", shell, timeout: 30 * 60_000, maxBuffer: 64 * 1024 * 1024 })
    let out = {}
    try {
      out = JSON.parse(r.stdout)
    } catch {
      out = { error: (r.stderr || r.stdout || "").slice(0, 2000) }
    }
    return { seconds: Math.round((Date.now() - started) / 1000), turns: out.num_turns, usage: out.usage, cost: out.total_cost_usd, error: out.is_error ? out.result : out.error }
  }
  // Codex CLI: not tried here; the flags are its documented non-interactive mode.
  const r = spawnSync("codex", ["exec", "--full-auto", "--json", prompt], { cwd: dir, encoding: "utf8", shell, timeout: 30 * 60_000, maxBuffer: 64 * 1024 * 1024 })
  return { seconds: Math.round((Date.now() - started) / 1000), error: r.status ? (r.stderr || "").slice(0, 2000) : undefined, events: (r.stdout || "").split("\n").filter(Boolean).length }
}

const tasks = loadTasks().filter((t) => !only || only.includes(t.id))
for (let n = 1; n <= runs; n++) {
  for (const task of tasks) {
    const dir = project(task)
    console.log(`${harness} ${condition} run ${n}: ${task.id} …`)
    const meta = run(task, dir)
    const dest = path.join(ROOT, "answers", harness, condition, String(n), task.id)
    rmSync(dest, { recursive: true, force: true })
    mkdirSync(dest, { recursive: true })
    if (existsSync(path.join(dir, "answer"))) cpSync(path.join(dir, "answer"), dest, { recursive: true })
    writeFileSync(path.join(dest, "meta.json"), JSON.stringify({ task: task.id, harness, condition, run: n, ...meta }, null, 2))
    console.log(`  ${meta.error ? `error: ${String(meta.error).slice(0, 160)}` : `${meta.turns ?? "?"} turns, ${meta.seconds}s${meta.cost ? `, $${meta.cost.toFixed(2)}` : ""}`}`)
    rmSync(dir, { recursive: true, force: true })
  }
}
console.log(`\nScore them: node scripts/agent-bench.mjs answers/${harness}/${condition} --save ${harness}-${condition}`)
