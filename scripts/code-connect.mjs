#!/usr/bin/env node
// Code Connect templates (.figma.ts, Figma's current format) generated from the manifest, for when AiMY has a
// Figma library that mirrors its parts. List a component's Figma link in agents/figma-map.json and its template
// is written from its types: string props read the Figma property of the same name in words, booleans read a
// boolean, and a union of words reads an enum. A map entry can name the Figma property where it differs.
//
//   agents/figma-map.json:  { "ActionReview": { "url": "https://www.figma.com/design/…?node-id=12-34", "item": "action-review",
//                                               "props": { "verb": "Button label" } } }
//   node scripts/code-connect.mjs            writes figma/<Component>.figma.ts and figma.config.json
//   npx figma connect publish                 (with a Figma token) publishes them
//
// The map is empty while no Figma library mirrors the parts, so nothing is written.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")

/** A Figma property's name for a prop: "verb" → "Verb", "maxHeight" → "Max height". */
const title = (prop) => {
  const words = prop.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** One component's template, from its manifest entry and its map entry. */
export function template(name, entry, manifest) {
  const comp = manifest.exports.find((e) => e.name === name && e.kind === "component")
  if (!comp) throw new Error(`${manifest.name} exports no component ${name}`)
  const lines = []
  const attrs = []
  for (const p of comp.props ?? []) {
    if (["className", "children", "style", "ref", "asChild"].includes(p.name)) continue
    const figmaName = entry.props?.[p.name] ?? title(p.name)
    // A union of words (a cva variant allows null too): its words.
    const type = p.type.replace(/\s*\|\s*null\b/g, "").trim()
    const words = [...type.matchAll(/"([^"]+)"/g)].map((m) => m[1])
    if (p.type === "string") {
      lines.push(`const ${p.name} = instance.getString(${JSON.stringify(figmaName)})`)
      attrs.push(`${p.name}="\${${p.name}}"`)
    } else if (p.type === "boolean") {
      lines.push(`const ${p.name} = instance.getBoolean(${JSON.stringify(figmaName)})`)
      attrs.push(`\${${p.name} ? "${p.name}" : ""}`)
    } else if (words.length && /^("[^"]+"\s*\|\s*)*"[^"]+"$/.test(type)) {
      const map = Object.fromEntries(words.map((w) => [title(w), w]))
      lines.push(`const ${p.name} = instance.getEnum(${JSON.stringify(figmaName)}, ${JSON.stringify(map)})`)
      attrs.push(`${p.name}="\${${p.name}}"`)
    }
  }
  // A part that holds words (children, or a button's own content) takes them from the Label property.
  const holds = (comp.props ?? []).some((p) => p.name === "children") || comp.inherits > 0
  if (holds) lines.push(`const label = instance.getString("Label")`)
  const open = [name, ...attrs].join(" ")
  const jsx = holds ? `<${open}>\${label}</${name}>` : `<${open} />`
  return `// url=${entry.url}
// source=registry/aimy/ui/${manifest.name}.tsx
// component=${name}
// Written by scripts/code-connect.mjs from the AiMY UI manifest. Edit agents/figma-map.json, not this.
import figma from "figma"

const instance = figma.selectedInstance
${lines.join("\n")}

export default {
  example: figma.code\`${jsx}\`,
  imports: [${JSON.stringify(`import { ${name} } from "@/components/${manifest.name}"`)}],
  id: ${JSON.stringify(`${manifest.name}-${name}`)},
  metadata: { nestable: true },
}
`
}

if (process.argv[1]?.endsWith("code-connect.mjs")) {
  const mapFile = path.join(ROOT, "agents/figma-map.json")
  const map = existsSync(mapFile) ? JSON.parse(readFileSync(mapFile, "utf8")) : {}
  delete map.$comment
  const names = Object.keys(map)
  if (!names.length) {
    console.log("Code Connect: agents/figma-map.json lists no components yet, so nothing was written.")
    process.exit(0)
  }
  mkdirSync(path.join(ROOT, "figma"), { recursive: true })
  for (const name of names) {
    const entry = map[name]
    const manifest = JSON.parse(readFileSync(path.join(ROOT, "public/agents/manifest", `${entry.item}.json`), "utf8"))
    writeFileSync(path.join(ROOT, "figma", `${name}.figma.ts`), template(name, entry, manifest))
  }
  writeFileSync(path.join(ROOT, "figma.config.json"), JSON.stringify({ codeConnect: { include: ["figma/**/*.figma.ts"], label: "React", language: "jsx" } }, null, 2) + "\n")
  console.log(`Code Connect: ${names.length} template(s) in figma/. Publish with npx figma connect publish.`)
}
