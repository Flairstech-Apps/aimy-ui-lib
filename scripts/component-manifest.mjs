// The component manifest: what an agent needs to use each registry item
// without reading its source. Built from the library itself, so it can't
// drift from it:
//
// - props and signatures from the TypeScript types (the compiler API), with
//   each prop's own doc comment; props inherited from React's HTML attributes
//   are counted, not listed
// - the docs page's first examples (its "Use it" code blocks), its Do and
//   Don't lines, and its lead
// - other words people use for it (agents/synonyms.json), and the parts its
//   Don't lines point to instead
//
// Imported by scripts/agent-files.mjs, which writes public/agents/manifest/
// <name>.json (one per item, for the MCP server's get_component) and folds
// the search words into public/agents/components.json.

import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dirname, "..")
const DOCS = path.join(ROOT, "app/(docs)/components")
const FOUNDATIONS = path.join(ROOT, "app/(docs)/foundations")

/** JSON.parse for a JS string literal written in a page (double-quoted), or a template with no ${}. */
function literal(raw) {
  if (raw.startsWith('"')) {
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  }
  if (raw.startsWith("'")) {
    try {
      return JSON.parse(`"${raw.slice(1, -1).replace(/\\'/g, "'").replace(/(?<!\\)"/g, '\\"')}"`)
    } catch {
      return null
    }
  }
  if (raw.startsWith("`") && !raw.includes("${")) return raw.slice(1, -1).replace(/\\`/g, "`").replace(/\\\\/g, "\\")
  return null
}

const STR = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/

/** Every docs page: which items it installs, its lead, examples and Do/Don't lines. */
export function readDocs() {
  const pages = []
  const dirs = [
    ...readdirSync(DOCS).map((d) => ({ dir: d, file: path.join(DOCS, d, "page.tsx"), href: `/components/${d}/` })),
    ...readdirSync(FOUNDATIONS).map((d) => ({ dir: `foundations-${d}`, file: path.join(FOUNDATIONS, d, "page.tsx"), href: `/foundations/${d}/` })),
  ]
  for (const { dir, file, href } of dirs) {
    if (!existsSync(file)) continue
    const src = readFileSync(file, "utf8")
    const installs = [...src.matchAll(/<Install\s+name="([a-z0-9-]+)"(?:\s+exports="([^"]*)")?/g)].map((m) => ({
      name: m[1],
      exports: (m[2] ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    }))
    const lead = src.match(/<PageHeader[^>]*\blead=("(?:[^"\\]|\\.)*")/)?.[1]
    const examples = [...src.matchAll(new RegExp(`<CodeBlock[^>]*>\\s*\\{\\s*(${STR.source})\\s*\\}\\s*</CodeBlock>`, "g"))]
      .map((m) => literal(m[1]))
      .filter(Boolean)
    const rules = [...src.matchAll(new RegExp(`<DoDont\\s+doText=\\{?\\s*(${STR.source})\\s*\\}?\\s+dontText=\\{?\\s*(${STR.source})\\s*\\}?`, "g"))].map((m) => ({
      do: literal(m[1]),
      dont: literal(m[2]),
    }))
    pages.push({ dir, file, href, src, installs, lead: lead ? literal(lead) : undefined, examples, rules })
  }
  return pages
}

/** Props and signatures from the types, per registry item. */
export async function readTypes(registry) {
  const ts = (await import("typescript")).default
  const files = new Map()
  for (const item of registry.items)
    for (const f of item.files ?? []) if (/\.tsx?$/.test(f.path) && existsSync(path.join(ROOT, f.path))) files.set(path.join(ROOT, f.path), item.name)
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    baseUrl: ROOT,
    paths: { "@/*": ["./*"] },
    lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.esnext.d.ts"],
  }
  const program = ts.createProgram([...files.keys()], options)
  const checker = program.getTypeChecker()
  const ours = (decl) => decl.getSourceFile().fileName.replace(/\\/g, "/").includes("/registry/")
  const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
  const doc = (sym) => ts.displayPartsToString(sym.getDocumentationComment(checker)).replace(/\s+/g, " ").trim()
  const out = new Map()
  for (const [file, item] of files) {
    const sf = program.getSourceFile(file)
    const mod = sf && checker.getSymbolAtLocation(sf)
    if (!mod) continue
    const list = out.get(item) ?? []
    for (let sym of checker.getExportsOfModule(mod)) {
      if (sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym)
      const decl = sym.valueDeclaration ?? sym.declarations?.[0]
      if (!decl || !ours(decl)) continue
      const name = sym.getName()
      if (!(sym.flags & (ts.SymbolFlags.Function | ts.SymbolFlags.Variable))) continue
      const type = checker.getTypeOfSymbolAtLocation(sym, decl)
      const sig = type.getCallSignatures()[0]
      const description = doc(sym)
      if (sig && /^[A-Z]/.test(name)) {
        // A component: its props, as declared in the library; React's own attributes are counted.
        const param = sig.getParameters()[0]
        const props = []
        let inherited = 0
        if (param) {
          const pt = checker.getTypeOfSymbolAtLocation(param, decl)
          for (const p of checker.getPropertiesOfType(pt)) {
            const pd = p.declarations?.[0]
            if (!pd || !ours(pd)) {
              inherited++
              continue
            }
            props.push({
              name: p.getName(),
              type: clip(checker.typeToString(checker.getTypeOfSymbolAtLocation(p, pd), undefined, ts.TypeFormatFlags.NoTruncation).replace(/^\((.*)\) \| undefined$/, "$1").replace(/ \| undefined$/, ""), 160),
              ...(p.flags & ts.SymbolFlags.Optional ? { optional: true } : {}),
              ...(doc(p) ? { description: clip(doc(p), 240) } : {}),
            })
          }
        }
        list.push({ name, kind: "component", ...(description ? { description: clip(description, 300) } : {}), props: props.slice(0, 40), ...(inherited ? { inherits: inherited } : {}) })
      } else if (sig) {
        list.push({ name, kind: "function", signature: clip(`${name}${checker.signatureToString(sig, undefined, ts.TypeFormatFlags.NoTruncation)}`, 300), ...(description ? { description: clip(description, 300) } : {}) })
      } else {
        list.push({ name, kind: "value", type: clip(checker.typeToString(type), 120), ...(description ? { description: clip(description, 300) } : {}) })
      }
    }
    out.set(item, list)
  }
  return out
}

/**
 * One manifest entry per registry item. nav: { name -> { title, group, href } } from the docs nav.
 * synonyms: { name -> [words] }.
 */
export async function buildManifest({ registry, nav, synonyms, site }) {
  const pages = readDocs()
  const pageFor = new Map()
  for (const p of pages) for (const i of p.installs) if (!pageFor.has(i.name)) pageFor.set(i.name, { page: p, exports: i.exports })
  for (const p of pages) if (!pageFor.has(p.dir)) pageFor.set(p.dir, { page: p, exports: [] })
  const types = await readTypes(registry)
  const names = new Set(registry.items.map((i) => i.name))
  const manifest = []
  // A part with no page of its own is documented where it is used most: the page that names its exports
  // (Input on the Field page) or its install name most often.
  const sources = new Map(pages.map((p) => [p.dir, p.src]))
  const hostPage = (item) => {
    const words = (types.get(item.name) ?? []).slice(0, 3).map((e) => e.name)
    let best = null
    let bestScore = 0
    for (const p of pages) {
      const src = sources.get(p.dir)
      let s = (src.split(`@aimy/${item.name}`).length - 1) * 3 + (src.split(`/${item.name}"`).length - 1) * 2
      for (const w of words) s += src.match(new RegExp(`\\b${w}\\b`, "g"))?.length ?? 0
      if (s > bestScore) {
        best = p
        bestScore = s
      }
    }
    return best
  }
  for (const item of registry.items) {
    const n = nav.get(item.name)
    const found = pageFor.get(item.name) ?? (item.type === "registry:style" || item.name === "init" ? undefined : ((p) => (p ? { page: p, exports: [], host: true } : undefined))(hostPage(item)))
    const page = found?.page
    const href = n?.href ?? page?.href
    let exports = types.get(item.name) ?? []
    // Lead with what the docs page installs, in its order; the rest after.
    const named = found?.exports ?? []
    if (named.length) exports = [...named.map((e) => exports.find((x) => x.name === e)).filter(Boolean), ...exports.filter((x) => !named.includes(x.name))]
    // A host page's examples and rules are about its own part, not this one.
    const rules = found?.host ? [] : (page?.rules ?? [])
    // The parts a Don't line names as the better choice ("Use Segmented"), when they are library items.
    const instead = new Set()
    for (const r of rules)
      for (const m of String(r.dont ?? "").matchAll(/\b(?:Use|use)\s+(?:a |an |the )?`?([A-Z][A-Za-z]+)/g)) {
        const slug = m[1].replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()
        if (names.has(slug) && slug !== item.name) instead.add(slug)
      }
    manifest.push({
      name: item.name,
      title: n?.title ?? item.title ?? item.name,
      group: n?.group ?? (item.type === "registry:component" ? "Also in the registry" : item.type === "registry:lib" || item.type === "registry:hook" ? "Libraries and hooks" : "Setup"),
      kind: item.type.replace("registry:", ""),
      description: item.description ?? "",
      ...(page?.lead && !found?.host ? { lead: page.lead } : {}),
      ...(href ? { docs: `${site}${href}` } : {}),
      install: `npx shadcn@latest add ${site}/r/${item.name}.json`,
      exports: exports.slice(0, 40),
      // On a host page, only the examples that use this part.
      examples: (found?.host
        ? (page?.examples ?? []).filter((x) => exports.slice(0, 3).some((e) => new RegExp(`\\b${e.name}\\b`).test(x)))
        : (page?.examples ?? [])
      ).slice(0, 2),
      do: rules.map((r) => r.do).filter(Boolean),
      dont: rules.map((r) => r.dont).filter(Boolean),
      synonyms: synonyms[item.name] ?? [],
      ...(instead.size ? { instead: [...instead] } : {}),
      dependsOn: (item.registryDependencies ?? []).map((d) => d.replace(/^.*\/r\/(.+)\.json$/, "$1").replace(/^@aimy\//, "")),
      ...(item.meta?.deprecated ? { deprecated: item.meta.deprecated } : {}),
      ...(item.meta?.replacedBy ? { replacedBy: item.meta.replacedBy } : {}),
    })
  }
  return manifest
}
