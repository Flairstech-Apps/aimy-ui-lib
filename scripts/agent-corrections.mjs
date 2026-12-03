#!/usr/bin/env node
// People's corrections to agent-built UI, mined from a product repo's history for the bench's error loop: a
// commit an agent made (a Co-Authored-By trailer naming Claude, Copilot, Codex or Cursor, or a bot author),
// then a person's commit within a few days touching the same UI file. The person's diff to that file is the
// correction; read it, write what the agent got wrong, and group it as the error sheets do. No study has shown
// this works for UI yet, so treat what it finds as leads.
//
//   node scripts/agent-corrections.mjs <repo> [--days 3] [--since 2026-11-01] [--out bench/agent/errors/corrections.md]

import { execFileSync } from "node:child_process"
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const AGENT = /co-authored-by:\s*(?:claude|.*copilot|.*codex|.*cursor|.*\[bot\])|^author:.*\[bot\]/im
const UI = /\.(tsx|jsx|css|html|vue|svelte)$/

/** Commits, oldest first: hash, time, whether an agent made it, and the UI files it changed. */
export function commitsOf(repo, since) {
  const raw = execFileSync("git", ["-C", repo, "log", "--reverse", `--since=${since}`, "--name-only", "--format=@@@%H%x09%ct%x09%an%x09%B%x1f"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
  return raw
    .split("@@@")
    .filter(Boolean)
    .map((block) => {
      const [head, files = ""] = block.split("\x1f")
      const [hash, time, author, ...body] = head.split("\t")
      return { hash, time: Number(time), agent: AGENT.test(`author: ${author}\n${body.join("\t")}`), files: files.split("\n").map((f) => f.trim()).filter((f) => UI.test(f)) }
    })
}

/** For each agent change to a UI file, the person's later commits to it within the window. */
export function corrections(commits, days = 3) {
  const out = []
  for (const [i, c] of commits.entries()) {
    if (!c.agent || !c.files.length) continue
    for (const later of commits.slice(i + 1)) {
      if (later.time - c.time > days * 86400) break
      if (later.agent) continue
      for (const f of later.files) if (c.files.includes(f)) out.push({ agent: c.hash, person: later.hash, file: f, hours: Math.round((later.time - c.time) / 3600) })
    }
  }
  return out
}

if (process.argv[1]?.endsWith("agent-corrections.mjs")) {
  const args = process.argv.slice(2)
  const opt = (k, d) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : d)
  const repo = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"))
  if (!repo) {
    console.error("Give a repo: node scripts/agent-corrections.mjs ../Sales --days 3")
    process.exit(1)
  }
  const found = corrections(commitsOf(repo, opt("since", "90 days ago")), Number(opt("days", 3)))
  // A change that only moves numbers (a ?v= stamp, a version) isn't a correction.
  const onlyNumbers = (diff) => {
    const changed = diff.split("\n").filter((l) => /^[+-](?![+-])/.test(l))
    const strip = (l) => l.slice(1).replace(/\d+/g, "#").trim()
    const minus = changed.filter((l) => l.startsWith("-")).map(strip).sort().join("\n")
    const plus = changed.filter((l) => l.startsWith("+")).map(strip).sort().join("\n")
    return minus === plus
  }
  const real = []
  for (const c of found) {
    const diff = execFileSync("git", ["-C", repo, "show", "--format=%an, %ad%n%s", "--date=short", c.person, "--", c.file], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    if (!onlyNumbers(diff)) real.push({ ...c, diff: diff.slice(0, 4000) })
    if (real.length >= 60) break
  }
  const blocks = real.map((c) => {
    const diff = c.diff
    return `## ${c.file}, ${c.hours} hours after the agent's ${c.agent.slice(0, 8)}\n\n\`\`\`diff\n${diff}\n\`\`\`\n\nWhat the agent got wrong: \nGroup: `
  })
  const file = path.resolve(opt("out", "bench/agent/errors/corrections.md"))
  mkdirSync(path.dirname(file), { recursive: true })
  writeFileSync(file, `# People's corrections to agent-built UI: ${path.basename(path.resolve(repo))}\n\nEach is a person's change to a file an agent changed in the ${opt("days", 3)} days before. Write what the agent got wrong and a group (as in the bench's error sheets), then count them with \`node scripts/agent-bench-errors.mjs count ${path.relative(process.cwd(), file).split(path.sep).join("/")}\`.\n\n${blocks.join("\n\n")}\n`)
  console.log(`${found.length} later change(s) by a person; ${real.length} written (stamp-only changes left out${real.length >= 60 ? ", at most 60" : ""}) in ${path.relative(process.cwd(), file)}.`)
}
