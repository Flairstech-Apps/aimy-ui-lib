#!/usr/bin/env node
// Keeps the starters' copies of library parts the same as the registry, the way `shadcn add --overwrite`
// would write them: the starters are what agents and teams copy from, so a stale copy (a doc editor
// without the sanitiser, say) teaches the old code. Every part a copy imports comes along, and the npm
// packages they need must be in the starter's package.json.
//
//   node scripts/starter-sync.mjs           write the copies
//   node scripts/starter-sync.mjs --check   fail if any copy differs (pnpm check)

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"
import { libraryHeader } from "../server/doctrine-rules.mjs"

const ROOT = path.resolve(import.meta.dirname, "..")
const check = process.argv.includes("--check")

// Where each registry folder lands in an app (components.json's aliases, the same in both starters).
const FOLDERS = [
  ["registry/aimy/ui", "components"],
  ["registry/aimy/brand", "components"],
  ["registry/aimy/lib", "lib"],
  ["registry/aimy/hooks", "hooks"],
]
// Which item ships each file, for the header line.
const itemOf = new Map()
for (const item of JSON.parse(readFileSync(path.join(ROOT, "registry.json"), "utf8")).items) for (const f of item.files ?? []) if (!itemOf.has(f.path)) itemOf.set(f.path, item.name)
const source = new Map()
for (const [from, to] of FOLDERS)
  for (const f of readdirSync(path.join(ROOT, from))) source.set(`${to}/${f}`, path.join(ROOT, from, f))

/** The registry file as shadcn writes it into this app: without "use client" where the app has no server components. */
function asWritten(file, rsc) {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n")
  const body = rsc ? text : text.replace(/^(["'])use client\1;?\n+/, "")
  // The registry writes a line naming the item at the top of every code file (scripts/registry-urls.mjs).
  const item = itemOf.get(path.relative(ROOT, file).split(path.sep).join("/"))
  return item && /\.(tsx?|css)$/.test(file) ? `${libraryHeader(item, file)}\n${body}` : body
}

/** The library files a source imports (@/components/x, @/lib/x, @/hooks/x, or ./x beside it), as "lib/x.ts" keys. */
function importsOf(text, key) {
  const out = []
  const here = key.split("/")[0]
  const add = (folder, name) => {
    for (const ext of ["", ".tsx", ".ts", ".css"]) if (source.has(`${folder}/${name}${ext}`)) return void out.push(`${folder}/${name}${ext}`)
  }
  for (const m of text.matchAll(/(?:from|import)\s+["']@\/(components|lib|hooks)\/([\w.-]+)["']/g)) add(m[1], m[2])
  for (const m of text.matchAll(/(?:from|import)\s+["']\.\/([\w.-]+)["']/g)) add(here, m[1])
  return out
}

/** The npm packages a source imports by name. */
const packagesOf = (text) =>
  [...text.matchAll(/(?:from|import)\s+["']([^"'./@][^"']*|@[^/"']+\/[^"']+)["']/g)]
    .map((m) => m[1])
    .filter((p) => !p.startsWith("@/"))
    .map((p) => (p.startsWith("@") ? p.split("/").slice(0, 2).join("/") : p.split("/")[0]))

const problems = []
let wrote = 0
for (const starter of ["starter", "starter-next", "demo"]) {
  const dir = path.join(ROOT, starter)
  const rsc = JSON.parse(readFileSync(path.join(dir, "components.json"), "utf8")).rsc === true
  const pkg = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"))
  const has = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})])
  // The library files the starter already holds, then everything they import, and so on.
  const queue = []
  for (const [, to] of FOLDERS) {
    const at = path.join(dir, "src", to)
    if (!existsSync(at)) continue
    for (const f of readdirSync(at)) if (source.has(`${to}/${f}`)) queue.push(`${to}/${f}`)
  }
  const seen = new Set()
  while (queue.length) {
    const key = queue.shift()
    if (seen.has(key)) continue
    seen.add(key)
    const want = asWritten(source.get(key), rsc)
    const file = path.join(dir, "src", key)
    const now = existsSync(file) ? readFileSync(file, "utf8").replace(/\r\n/g, "\n") : undefined
    if (now !== want) {
      if (check) problems.push(`${starter}/src/${key} ${now === undefined ? "is missing (a part it needs imports it)" : "differs from the registry"}`)
      else {
        mkdirSync(path.dirname(file), { recursive: true })
        writeFileSync(file, want)
        wrote++
      }
    }
    queue.push(...importsOf(want, key))
    for (const p of packagesOf(want)) if (!has.has(p) && p !== "react" && !p.startsWith("node:")) problems.push(`${starter}: ${key} imports ${p}, which its package.json doesn't list`)
  }
}

const unique = [...new Set(problems)]
if (unique.length) {
  console.error(`Starters: ${unique.length} out of step with the registry.\n\n${unique.map((p) => `- ${p}`).join("\n")}\n\nRun node scripts/starter-sync.mjs, or add the package to the starter.`)
  process.exit(1)
}
console.log(check ? "Starters: every library copy matches the registry." : `Starters: wrote ${wrote} files.`)
