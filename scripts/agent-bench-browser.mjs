#!/usr/bin/env node
// The bench's look step: draws every answer of a run in a real browser (the installed Chrome, through
// playwright-core) at a phone, a middle and Nour's desk width, waits for the fonts, turns transitions off,
// runs AiMY UI's visual audit (registry/aimy/lib/visual-audit.ts, as public/agents/visual-audit.js) in the
// page, and keeps a screenshot of each. jsdom has no layout, so alignment, overflow and target size can only
// be measured here. What it finds is reported beside the score, not in it, so scores stay comparable.
//
//   node scripts/agent-bench-browser.mjs answers/claude/mcp/1            one run
//   … --widths 375,1024,1536 --theme dark|light (default both)
//
// Writes <run>/<task>/look/<theme>-<width>.png and <run>/look.json: per task, per theme and width, the
// audit's findings ("Fix" or "Check", with where) and any error the page logged.

/* global window, document -- these lines run in the page, through playwright */
import { existsSync, mkdirSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { PREFIXES, ROOT } from "../bench/agent/paths.mjs"

const EXT = ["", ".tsx", ".ts", "/index.tsx", "/index.ts", ".css"]

/** Resolves an answer's imports the way the scorer's type check does (bench/agent/paths.mjs). */
const answerPaths = {
  name: "aimy-answer-paths",
  enforce: "pre",
  resolveId(id) {
    for (const [prefix, dirs] of PREFIXES) {
      if (prefix.endsWith("/") ? !id.startsWith(prefix) : id !== prefix) continue
      const rest = prefix.endsWith("/") ? id.slice(prefix.length) : ""
      for (const dir of dirs)
        for (const ext of EXT) {
          const file = prefix.endsWith("/") ? path.join(dir, rest + ext) : dir
          if (existsSync(file) && !file.endsWith(path.sep)) return file
        }
    }
    return null
  },
}

/** Draws every answer in one run folder and audits it. Returns { [task]: { [theme-width]: { problems, errors } } }. */
export async function lookAtRun(runDir, { widths = [375, 1024, 1536], themes = ["dark", "light"] } = {}) {
  const run = path.resolve(runDir)
  const tasks = readdirSync(run).filter((t) => existsSync(path.join(run, t, "Screen.tsx")))
  const out = {}
  if (!tasks.length) return out
  // A page per run, inside the repo so Vite serves the library and the answers from one root.
  const page = path.join(ROOT, "answers", ".look", String(process.pid))
  mkdirSync(page, { recursive: true })
  const rel = (p) => path.relative(page, p).split(path.sep).join("/")
  writeFileSync(
    path.join(page, "look.css"),
    `@import "tailwindcss";\n@import "@flairstech-aimy/tokens/tailwind.css";\n@source "${rel(path.join(ROOT, "registry"))}";\n@source "${rel(run)}";\n`
  )
  writeFileSync(
    path.join(page, "main.tsx"),
    `import "./look.css"
import { createRoot } from "react-dom/client"
const screens = import.meta.glob("/${path.relative(ROOT, run).split(path.sep).join("/")}/*/Screen.tsx")
const task = new URLSearchParams(location.search).get("task")
const load = Object.entries(screens).find(([k]) => k.split("/").at(-2) === task)?.[1]
document.documentElement.dataset.theme = new URLSearchParams(location.search).get("theme") ?? "dark"
if (load) load().then((m) => { createRoot(document.getElementById("root")).render(<m.default />); window.__drawn = true }, (e) => { window.__failed = String(e) })
else window.__failed = "No Screen.tsx for " + task
`
  )
  writeFileSync(path.join(page, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module" src="./main.tsx"></script></body></html>`)

  const { createServer } = await import("vite")
  const server = await createServer({
    root: ROOT,
    configFile: false,
    logLevel: "error",
    plugins: [answerPaths],
    // node_modules may be a link (a worktree sharing the main checkout's, whose workspace packages point back into
    // it): allow that checkout too, or the fonts are refused.
    server: { port: 0, fs: { allow: [ROOT, path.dirname(realpathSync(path.join(ROOT, "node_modules")))] } },
  })
  await server.listen()
  const origin = server.resolvedUrls.local[0].replace(/\/$/, "")
  const { chromium } = await import("playwright-core")
  const browser = await chromium.launch({ channel: "chrome", headless: true })
  const audit = path.join(ROOT, "public/agents/visual-audit.js")
  // Vite optimises the libraries on the first load and reloads; a first visit no one measures takes that.
  {
    const warm = await browser.newPage()
    await warm.goto(`${origin}/${path.relative(ROOT, page).split(path.sep).join("/")}/index.html?task=${encodeURIComponent(tasks[0])}`, { waitUntil: "networkidle", timeout: 120_000 }).catch(() => {})
    await warm.waitForTimeout(1500)
    await warm.close()
  }
  try {
    for (const task of tasks) {
      out[task] = {}
      const shots = path.join(run, task, "look")
      mkdirSync(shots, { recursive: true })
      for (const theme of themes)
        for (const width of widths) {
          const tab = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: theme })
          const errors = []
          tab.on("pageerror", (e) => errors.push(String(e.message).slice(0, 200)))
          tab.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)))
          try {
            await tab.goto(`${origin}/${path.relative(ROOT, page).split(path.sep).join("/")}/index.html?task=${encodeURIComponent(task)}&theme=${theme}`, { waitUntil: "networkidle", timeout: 60_000 })
            await tab.waitForFunction(() => window.__drawn || window.__failed, null, { timeout: 30_000 })
            const failed = await tab.evaluate(() => window.__failed)
            if (failed) throw new Error(failed)
            // Measure the settled page: fonts in, nothing mid-transition.
            await tab.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" })
            await tab.evaluate(() => document.fonts.ready)
            await tab.waitForTimeout(150)
            await tab.addScriptTag({ path: audit })
            const problems = await tab.evaluate(() => window.aimyVisualAudit.describeVisualProblems(window.aimyVisualAudit.visualProblems(document.body)))
            await tab.screenshot({ path: path.join(shots, `${theme}-${width}.png`), fullPage: true })
            out[task][`${theme}-${width}`] = { problems, errors }
          } catch (e) {
            out[task][`${theme}-${width}`] = { problems: [], errors: [...errors, `Couldn't draw: ${String(e.message ?? e).split("\n")[0].slice(0, 200)}`] }
          } finally {
            await tab.close()
          }
        }
    }
  } finally {
    await browser.close()
    await server.close()
    rmSync(page, { recursive: true, force: true })
  }
  writeFileSync(path.join(run, "look.json"), JSON.stringify(out, null, 2) + "\n")
  return out
}

/** One line per task: how many "Fix" findings at each width and theme, and errors. */
export function describeLook(look) {
  return Object.entries(look).map(([task, views]) => {
    const fixes = Object.entries(views).map(([k, v]) => `${k} ${v.problems.filter((p) => p.startsWith("Fix")).length}${v.errors.length ? "!" : ""}`)
    return `${task}: ${fixes.join(", ")}`
  })
}

if (process.argv[1]?.endsWith("agent-bench-browser.mjs")) {
  const args = process.argv.slice(2)
  const dir = args.find((a) => !a.startsWith("--") && !/^[\d,]+$/.test(a) && !["dark", "light"].includes(a))
  if (!dir) {
    console.error("Give a run folder: node scripts/agent-bench-browser.mjs answers/claude/mcp/1")
    process.exit(1)
  }
  const opt = (k) => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : undefined)
  const look = await lookAtRun(dir, {
    ...(opt("widths") ? { widths: opt("widths").split(",").map(Number) } : {}),
    ...(opt("theme") ? { themes: [opt("theme")] } : {}),
  })
  console.log(`Fix findings per view ("!" when the page logged an error):\n${describeLook(look).join("\n")}`)
}
