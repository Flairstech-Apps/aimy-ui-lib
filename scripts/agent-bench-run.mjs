#!/usr/bin/env node
// Runs an agent over the bench tasks in fresh copies of the starter, one layer of help switched on at a
// time, and keeps its answers for scripts/agent-bench.mjs to score. It spends model tokens: a full run
// is tasks × runs × conditions agent sessions.
//
//   node scripts/agent-bench-run.mjs --condition mcp --runs 3 --parallel 4
//   node scripts/agent-bench-run.mjs --condition mcp --mcp-url http://localhost:5199/mcp   (a local build)
//   node scripts/agent-bench-run.mjs --model claude-opus-5-5 --answers answers/opus --condition loop --runs 3
//   node scripts/agent-bench-run.mjs --harness codex --condition rules --tasks approve-email,payroll-estimate
//
// Conditions (what the agent has, each adding to the one before):
//   bare    no AGENTS.md, CLAUDE.md or skills, no MCP: what an agent knows on its own
//   rules   AGENTS.md (CLAUDE.md imports it) and the skills, as init installs them; no MCP
//   mcp     rules and the AiMY UI MCP server
//   loop    mcp, and the brief asks it to run check_code until it finds nothing
//   review  loop, and look_at_screen (bench/agent/look-mcp.mjs): the screen drawn in Chrome and audited,
//           fixed and looked at again, three looks at most
// Harnesses: claude (Claude Code, `claude -p`, project settings only, only the bench's MCP server),
// codex (`codex exec`; not tried here). Claude Code still reads the user's own ~/.claude/CLAUDE.md;
// every condition sees the same one. Answers land in answers/<harness>/<condition>/<n>/<task>/, with
// meta.json (model, turns, tokens, cost, time).

import { spawn } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { loadTasks } from "./agent-bench.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`)
  return i > 0 ? process.argv[i + 1] : d
}
const harness = arg("harness", "claude")
const condition = arg("condition", "mcp")
const runs = Number(arg("runs", "1"))
const first = Number(arg("first", "1"))
const parallel = Math.max(1, Number(arg("parallel", "1")))
const model = arg("model")
const mcpUrl = arg("mcp-url", "https://aimy-ui-lib.aimy.flairstech.com/mcp")
const only = arg("tasks")?.split(",")
// Where answers go: answers/<harness> by default; give each model its own (answers/opus) to run them side by side.
const answers = arg("answers", path.join("answers", harness))
if (!["bare", "rules", "mcp", "loop", "review"].includes(condition)) throw new Error(`Unknown condition ${condition}`)
const withMcp = condition === "mcp" || condition === "loop" || condition === "review"
// review: loop, and a local tool that draws the screen in Chrome and runs the visual audit (bench/agent/look-mcp.mjs).
const REVIEW = "\n\nThen call look_at_screen to see the screen drawn and audited. Fix what it finds, and look again: three looks at most. Keep the best version."

const brief = readFileSync(path.join(ROOT, "bench/agent/BRIEF.md"), "utf8").trim()
const LOOP = "\n\nBefore you stop, run the AiMY UI MCP server's check_code on every file in answer/, fix every break, and run it again until it finds nothing."

function project(task) {
  const dir = mkdtempSync(path.join(tmpdir(), `aimy-bench-${task.id}-`))
  cpSync(path.join(ROOT, "starter"), dir, { recursive: true, filter: (src) => !/node_modules|[\\/]dist([\\/]|$)/.test(src) })
  // Every library part is copied in, as in a project that installed what it needs: the bench sandbox
  // can't run `npx shadcn add`, and agents following the rules would otherwise build lookalikes.
  // A task marked `parts: starter` keeps only the starter's own parts, so the rules' no-shell fallback
  // (import from the package, or say what is missing) stays tested.
  if (task.parts !== "starter")
    for (const [from, to] of [
      ["registry/aimy/ui", "src/components"],
      ["registry/aimy/brand", "src/components"],
      ["registry/aimy/lib", "src/lib"],
      ["registry/aimy/hooks", "src/hooks"],
    ])
      if (existsSync(path.join(ROOT, from))) cpSync(path.join(ROOT, from), path.join(dir, to), { recursive: true })
  if (condition === "bare")
    for (const f of ["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".claude/skills", ".agents/skills", ".github/instructions"]) rmSync(path.join(dir, f), { recursive: true, force: true })
  if (withMcp) {
    const servers = { "aimy-ui": { type: "http", url: mcpUrl } }
    if (condition === "review") servers["aimy-look"] = { type: "stdio", command: process.execPath, args: [path.join(ROOT, "bench/agent/look-mcp.mjs"), "--task", task.id] }
    writeFileSync(path.join(dir, ".mcp.json"), JSON.stringify({ mcpServers: servers }, null, 2))
  }
  mkdirSync(path.join(dir, "answer"), { recursive: true })
  if (task.start) cpSync(path.join(ROOT, "bench/agent", task.start), path.join(dir, "answer"), { recursive: true })
  return dir
}

function exec(cmd, args, cwd) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { cwd, shell: process.platform === "win32", stdio: ["ignore", "pipe", "pipe"] })
    let out = ""
    let err = ""
    child.stdout.on("data", (d) => (out += d))
    child.stderr.on("data", (d) => (err += d))
    const timer = setTimeout(() => child.kill(), 30 * 60_000)
    child.on("close", (code) => {
      clearTimeout(timer)
      resolve({ code, out, err })
    })
  })
}

// On Windows the prompt goes through the shell, so it is passed as one quoted argument.
const quoted = (s) => (process.platform === "win32" ? `"${s.replace(/"/g, '\\"').replace(/\r?\n/g, " ")}"` : s)

async function run(task, dir) {
  const head = task.parts === "starter" ? brief.replace("every AiMY UI part is already there, so there is nothing to install", "only the starter's own parts are there, and nothing can be installed") : brief
  const prompt = `${head}\n\n## The task\n\n${task.brief}${condition === "loop" || condition === "review" ? LOOP : ""}${condition === "review" ? REVIEW : ""}`
  const started = Date.now()
  if (harness === "claude") {
    const args = ["-p", quoted(prompt), "--output-format", "json", "--permission-mode", "acceptEdits", "--max-turns", "80", "--setting-sources", "project,local", "--strict-mcp-config"]
    if (withMcp) args.push("--mcp-config", ".mcp.json", "--allowedTools", condition === "review" ? "mcp__aimy-ui,mcp__aimy-look" : "mcp__aimy-ui")
    if (model) args.push("--model", model)
    const r = await exec("claude", args, dir)
    let out
    try {
      out = JSON.parse(r.out)
    } catch {
      out = { error: (r.err || r.out || "").slice(0, 2000) }
    }
    return {
      seconds: Math.round((Date.now() - started) / 1000),
      model: Object.keys(out.modelUsage ?? {}).join(", ") || undefined,
      turns: out.num_turns,
      usage: out.usage,
      cost: out.total_cost_usd,
      error: out.is_error ? out.result : out.error,
      // What the agent said at the end, to read why an answer is missing or odd.
      said: typeof out.result === "string" ? out.result.slice(0, 3000) : undefined,
    }
  }
  // Codex CLI: not tried here; the flags are its documented non-interactive mode.
  const r = await exec("codex", ["exec", "--full-auto", "--json", quoted(prompt)], dir)
  return { seconds: Math.round((Date.now() - started) / 1000), error: r.code ? r.err.slice(0, 2000) : undefined, events: r.out.split("\n").filter(Boolean).length }
}

const tasks = loadTasks().filter((t) => !only || only.includes(t.id))
const jobs = []
for (let n = first; n < first + runs; n++) for (const task of tasks) jobs.push({ n, task })
let next = 0
let spent = 0
async function worker() {
  while (next < jobs.length) {
    const { n, task } = jobs[next++]
    const dir = project(task)
    const meta = await run(task, dir)
    spent += meta.cost ?? 0
    const dest = path.join(ROOT, answers, condition, String(n), task.id)
    rmSync(dest, { recursive: true, force: true })
    mkdirSync(dest, { recursive: true })
    if (existsSync(path.join(dir, "answer"))) cpSync(path.join(dir, "answer"), dest, { recursive: true })
    writeFileSync(path.join(dest, "meta.json"), JSON.stringify({ task: task.id, harness, condition, run: n, ...meta }, null, 2))
    console.log(
      `${harness} ${condition} run ${n} ${task.id}: ${meta.error ? `error: ${String(meta.error).slice(0, 160)}` : `${meta.turns ?? "?"} turns, ${meta.seconds}s${meta.cost ? `, $${meta.cost.toFixed(2)}` : ""}`}`
    )
    rmSync(dir, { recursive: true, force: true })
  }
}
await Promise.all(Array.from({ length: parallel }, worker))
console.log(`\nDone: ${jobs.length} sessions, $${spent.toFixed(2)}. Score them: node scripts/agent-bench.mjs ${answers.split(path.sep).join("/")}/${condition} --save ${harness}-${condition}`)
