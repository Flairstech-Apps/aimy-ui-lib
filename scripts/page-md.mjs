#!/usr/bin/env node
// Every docs page as Markdown, for agents: out/<page>.md beside out/<page>/index.html
// (/components/button/ is also /components/button.md). The same parts Copy for AI
// takes (data-ai: the title and lead, sections, install and usage code, rules,
// where it comes from, accessibility), never the live previews. Runs after
// `next build`; the per-section indexes (/llms/<section>.txt) link these files.

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import path from "node:path"
import { JSDOM } from "jsdom"

const ROOT = path.resolve(import.meta.dirname, "..")
const OUT = path.join(ROOT, "out")
const SITE = "https://aimy-ui-lib.aimy.flairstech.com"
const SKIP = /^(_next|r|npm|skills|agents|llms|lab|login)$/

function pages(dir, rel = "") {
  const found = []
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name)
    if (!statSync(full).isDirectory()) continue
    if (!rel && SKIP.test(name)) continue
    const r = rel ? `${rel}/${name}` : name
    if (existsSync(path.join(full, "index.html"))) found.push(r)
    found.push(...pages(full, r))
  }
  return found
}

const text = (el) => el.textContent.replace(/\s+\n/g, "\n").trim()

function asMarkdown(html, url) {
  const { window } = new JSDOM(html)
  try {
    return read(window.document, url)
  } finally {
    window.close()
  }
}

function read(document, url) {
  const nodes = [...document.querySelectorAll("main [data-ai]")].filter((el) => !el.parentElement?.closest("[data-ai]"))
  const out = []
  for (const el of nodes) {
    const kind = el.getAttribute("data-ai")
    const t = kind === "code" ? el.textContent.trim() : text(el).replace(/\s+/g, " ")
    if (!t) continue
    if (kind === "h1") out.push(`# ${t}`)
    else if (kind === "h2") out.push(`## ${t}`)
    else if (kind === "h3") out.push(`### ${t}`)
    else if (kind === "code") out.push("```tsx\n" + t + "\n```")
    else if (kind === "li") out.push(`- ${t}`)
    else out.push(t)
  }
  if (!out.length) return null
  out.push(`Source: ${url}`)
  return out.join("\n\n").replace(/\n(- [^\n]+)\n\n(?=- )/g, "\n$1\n") + "\n"
}

let n = 0
for (const p of pages(OUT)) {
  const md = asMarkdown(readFileSync(path.join(OUT, p, "index.html"), "utf8"), `${SITE}/${p}/`)
  if (!md) continue
  writeFileSync(path.join(OUT, `${p}.md`), md)
  n++
  // Let go of this page before the next: in one unbroken loop every parsed page stays in memory, and the
  // whole site no longer fits in CI's 2 GB.
  await new Promise((done) => setImmediate(done))
}
console.log(`Page markdown: wrote ${n}.`)
