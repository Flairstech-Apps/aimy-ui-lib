#!/usr/bin/env node
// The bench's "review" condition: a local MCP server (stdio) with one tool, look_at_screen, that draws the
// agent's answer/Screen.tsx in Chrome at a phone and a desk width in both themes, runs AiMY UI's visual
// audit on it, and hands back the findings and two screenshots. It lets an agent in the sandbox do what the
// aimy-ui-visual-review skill asks for, without a browser of its own.
//
//   node bench/agent/look-mcp.mjs --task <task id>     (started by scripts/agent-bench-run.mjs; cwd is the task's project)

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync } from "node:fs"
import path from "node:path"
import { createInterface } from "node:readline"
import { lookAtRun } from "../../scripts/agent-bench-browser.mjs"
import { ROOT } from "./paths.mjs"

const task = process.argv[process.argv.indexOf("--task") + 1] ?? "screen"
const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n")
const TOOL = {
  name: "look_at_screen",
  description:
    "Draws answer/Screen.tsx in a real browser at 375px and 1536px, dark and light, runs AiMY UI's visual audit (alignment, overflow, target size, contrast), and returns what it found with two screenshots. Use it after check_code is clean; fix what it finds and look again, at most three times.",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
  annotations: { readOnlyHint: true },
}

async function look() {
  const answer = path.join(process.cwd(), "answer")
  if (!existsSync(path.join(answer, "Screen.tsx"))) return { content: [{ type: "text", text: "There is no answer/Screen.tsx to look at yet." }], isError: true }
  // The look step reads answers from inside the repo, so their imports resolve as the scorer's do.
  const run = path.join(ROOT, "answers", ".review", `${process.pid}-${Date.now()}`)
  mkdirSync(run, { recursive: true })
  cpSync(answer, path.join(run, task), { recursive: true })
  try {
    const views = (await lookAtRun(run, { widths: [375, 1536], themes: ["dark", "light"] }))[task] ?? {}
    const lines = Object.entries(views).map(([view, v]) => {
      const found = [...v.problems, ...v.errors.map((e) => `Error: ${e}`)]
      return `${view}: ${found.length ? `\n  - ${found.join("\n  - ")}` : "nothing found"}`
    })
    const shot = (name) => {
      const file = path.join(run, task, "look", `${name}.png`)
      return existsSync(file) ? [{ type: "image", data: readFileSync(file).toString("base64"), mimeType: "image/png" }] : []
    }
    return {
      content: [
        { type: "text", text: `What the visual audit found ("Fix" is a break; "Check" needs a look):\n\n${lines.join("\n")}\n\nThe screenshots: dark at 1536px, then dark at 375px.` },
        ...shot("dark-1536"),
        ...shot("dark-375"),
      ],
    }
  } finally {
    rmSync(run, { recursive: true, force: true })
  }
}

createInterface({ input: process.stdin }).on("line", async (line) => {
  let msg
  try {
    msg = JSON.parse(line)
  } catch {
    return
  }
  if (msg.id === undefined) return // a notification
  const reply = (result) => send({ jsonrpc: "2.0", id: msg.id, result })
  const fail = (code, message) => send({ jsonrpc: "2.0", id: msg.id, error: { code, message } })
  try {
    if (msg.method === "initialize")
      reply({ protocolVersion: msg.params?.protocolVersion ?? "2025-11-25", capabilities: { tools: { listChanged: false } }, serverInfo: { name: "aimy-look", version: "1.0.0" } })
    else if (msg.method === "ping") reply({})
    else if (msg.method === "tools/list") reply({ tools: [TOOL] })
    else if (msg.method === "tools/call" && msg.params?.name === TOOL.name) reply(await look())
    else if (msg.method === "tools/call") reply({ content: [{ type: "text", text: `There is no tool called ${msg.params?.name}.` }], isError: true })
    else fail(-32601, `Method not found: ${msg.method}`)
  } catch (e) {
    reply({ content: [{ type: "text", text: `The look failed: ${String(e?.message ?? e).slice(0, 300)}` }], isError: true })
  }
})
