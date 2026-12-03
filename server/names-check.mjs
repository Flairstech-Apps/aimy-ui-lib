// "Verify or don't use", as a check: an import of an AiMY name that doesn't exist, or a prop an AiMY part
// doesn't take, is an invented API. It says where the name really is, or the nearest real ones. Read against
// public/agents/names.json (written by scripts/agent-files.mjs from the library's types): what each module
// exports, under the path an app imports it by, and what each component takes.

import { blankComments } from "./doctrine-rules.mjs"

const REF = "Tools for agents"

/** Edit distance, for "did you mean". */
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}
const nearest = (name, list, n = 3) =>
  [...new Set(list)]
    .map((x) => [x, distance(name.toLowerCase(), x.toLowerCase())])
    .sort((a, b) => a[1] - b[1])
    .slice(0, n)
    .filter(([, d]) => d <= Math.max(3, Math.floor(name.length / 2)))
    .map(([x]) => x)

/** The JSX attributes of the tag opening at i: the names, outside braces and strings. */
function attributesAt(code, i) {
  const names = []
  let depth = 0
  let j = i
  while (j < code.length) {
    const c = code[j]
    if (depth === 0 && (c === '"' || c === "'")) {
      const e = code.indexOf(c, j + 1)
      j = e < 0 ? code.length : e + 1
      continue
    }
    if (c === "{") depth++
    else if (c === "}") depth--
    else if (depth === 0 && (c === ">" || (c === "/" && code[j + 1] === ">"))) break
    else if (depth === 0 && /\s/.test(c)) {
      const m = code.slice(j + 1).match(/^([A-Za-z_$][\w$-]*)(?=\s*=|\s|\/?>)/)
      if (m) names.push({ name: m[1], at: j + 1 })
    }
    j++
  }
  return names
}

/**
 * Every invented name and prop in one file, as check_code's breaks: unknown-name (an import the module
 * doesn't export) and unknown-prop (a prop a component doesn't take, for components that pass nothing
 * else on to an element).
 */
export function checkNames(text, file, index) {
  if (!index?.modules) return []
  const src = String(text)
  const code = blankComments(src, false, !/\.[cm]?ts$/i.test(file))
  const lines = src.split(/\r?\n/)
  const lineAt = (at) => code.slice(0, at).split("\n").length
  const out = []
  const owner = new Map()
  for (const [mod, names] of Object.entries(index.modules)) for (const n of names) if (!owner.has(n)) owner.set(n, mod)
  const everything = [...owner.keys()]
  const used = new Map() // local name -> { module, name }
  for (const m of code.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s*from\s*["'](@\/(components|lib|hooks)\/(?:ui\/)?([\w.-]+)|@flairstech-aimy\/ui(?:\/[a-z]+)?)["']/g)) {
    const spec = m[2]
    const mod = m[3] ? `${m[3]}/${m[4].replace(/\.(tsx?|js)$/, "")}` : null
    // An app's own module under components/ (not a library file) is the app's business.
    if (mod && !index.modules[mod]) continue
    const exported = mod ? index.modules[mod] : everything
    for (const raw of m[1].split(",")) {
      const part = raw.trim().replace(/^type\s+/, "")
      if (!part) continue
      const [name, alias] = part.split(/\s+as\s+/)
      if (!exported.includes(name)) {
        const elsewhere = owner.get(name)
        const line = lineAt(m.index)
        out.push({
          file,
          line,
          column: 1,
          rule: "unknown-name",
          why: `\`${name}\` isn't exported by ${spec}: an import of a name the library doesn't have.`,
          use: elsewhere
            ? `It is in @/${elsewhere}: import it from there.`
            : `${nearest(name, exported).length ? `Its nearest names: ${nearest(name, exported).join(", ")}. ` : ""}If the part you need isn't in the library, say so rather than build a lookalike.`,
          ref: REF,
          code: (lines[line - 1] ?? "").trim(),
        })
        continue
      }
      used.set(alias ?? name, { module: mod ?? owner.get(name), name })
    }
  }
  for (const [local, { module, name }] of used) {
    const props = index.props?.[`${module}#${name}`]
    if (!props || props.open) continue
    for (const m of code.matchAll(new RegExp(`<${local.replace(/\$/g, "\\$")}(?=[\\s/>])`, "g")))
      for (const attr of attributesAt(code, m.index + local.length + 1)) {
        if (props.props.includes(attr.name) || ["key", "ref", "children"].includes(attr.name) || /^(data|aria)-/.test(attr.name)) continue
        const line = lineAt(attr.at)
        out.push({
          file,
          line,
          column: 1,
          rule: "unknown-prop",
          why: `${name} takes no prop \`${attr.name}\`: an invented prop does nothing, or breaks the build.`,
          use: `${nearest(attr.name, props.props).length ? `Did you mean ${nearest(attr.name, props.props).join(", ")}? ` : ""}Its props: ${props.props.slice(0, 12).join(", ")}${props.props.length > 12 ? " …" : ""}.`,
          ref: REF,
          code: (lines[line - 1] ?? "").trim(),
        })
      }
  }
  return out
}
