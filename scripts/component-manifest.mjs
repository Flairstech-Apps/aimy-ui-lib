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

// What the props every overlay and control repeats mean, for a prop with no doc of its own. A prop's own
// doc comment always wins.
const COMMON_PROPS = {
  className: "Extra classes for its outer element.",
  children: "What it holds.",
  asChild: "Renders its one child as the element instead of its own, passing its behaviour and props on (a Link as a trigger).",
  value: "The current value, when the app holds it (controlled).",
  defaultValue: "The value it starts with, when it holds its own (uncontrolled).",
  onValueChange: "Called with the new value when the person changes it.",
  open: "Whether it is open, when the app holds it (controlled).",
  defaultOpen: "Whether it starts open, when it holds its own state (uncontrolled).",
  onOpenChange: "Called with true or false as it opens or closes.",
  disabled: "Turns it off: it can't be used, and says so to screen readers.",
  title: "Its title, said first and shown as its heading.",
  label: "Its name, shown and said by screen readers.",
  description: "One line under the title that says more.",
  placeholder: "An example of what to type. Never a label.",
  variant: "Which look, from the variants it lists.",
  size: "Which size, from the sizes it lists.",
  side: "Which side of its trigger it opens on; it flips when there's no room.",
  align: "How it lines up along that side: start, center or end.",
  sideOffset: "The gap between it and its trigger, in px.",
  alignOffset: "How far it moves along the side from where align puts it, in px.",
  collisionPadding: "How close to the window's edge it may come before it moves, in px.",
  avoidCollisions: "Whether it moves to stay inside the window. Default true.",
  modal: "Whether the rest of the page is inert while it is open.",
  forceMount: "Keeps it in the page while closed, for an animation library to run its exit.",
  onEscapeKeyDown: "Called when Escape closes it; call preventDefault to keep it open.",
  onPointerDownOutside: "Called on a press outside it; call preventDefault to keep it open.",
  onInteractOutside: "Called on a press or focus outside it; call preventDefault to keep it open.",
  onOpenAutoFocus: "Called as focus moves in on opening; call preventDefault to keep focus where it is.",
  onCloseAutoFocus: "Called as focus goes back on closing; call preventDefault to put it elsewhere.",
  container: "The element it portals into. Default document.body.",
  textValue: "The words typeahead matches on, when the item's content isn't plain text.",
  dir: "Reading direction, ltr or rtl. Default: the page's.",
  checked: "Whether it is on, when the app holds it (controlled).",
  defaultChecked: "Whether it starts on, when it holds its own state.",
  onCheckedChange: "Called with the new on or off state.",
  onClick: "Called when it is pressed.",
  name: "The field's name in a form's data.",
  id: "Its id; Field passes one to the control it wraps.",
  style: "Inline styles for its outer element.",
  icon: "A Lucide icon drawn before its words.",
  tone: "Which tone it says the moment in: none for plain, or the tones it lists.",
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
  // Every exported type and interface, as written (its members' comments included), so a manifest can
  // say what ReviewAction is when a prop takes ReviewAction[].
  const typeDefs = new Map()
  // A file's own header comment: the first block of // lines, past the registry's header line.
  const header = (sf) => {
    const lines = sf.getFullText().split(/\r?\n/)
    let i = lines.findIndex((l) => /^\/\/ (?!From AiMY UI|eslint|aimy-allow)\S/.test(l) && !/^\/\/\s*$/.test(l))
    if (i < 0) return ""
    const para = []
    for (; i < lines.length && /^\/\/ \S/.test(lines[i]); i++) para.push(lines[i].replace(/^\/\/ /, ""))
    return para.join(" ").replace(/\s+/g, " ").trim()
  }
  // Every name each file exports, under the path an app imports it by (@/components/x, @/lib/x, @/hooks/x),
  // and every prop each component takes: check_code's "verify or don't use".
  const moduleNames = {}
  const propNames = {}
  const appPath = (file) => {
    const rel = path.relative(path.join(ROOT, "registry/aimy"), file).replace(/\\/g, "/")
    const [folder, base] = [rel.split("/")[0], rel.split("/").pop().replace(/\.tsx?$/, "")]
    return `${folder === "ui" || folder === "brand" ? "components" : folder}/${base}`
  }
  for (const [file, item] of files) {
    const sf = program.getSourceFile(file)
    const mod = sf && checker.getSymbolAtLocation(sf)
    if (!mod) continue
    const list = out.get(item) ?? []
    let described = false
    const names = (moduleNames[appPath(file)] ??= [])
    for (let sym of checker.getExportsOfModule(mod)) {
      names.push(sym.getName())
      if (sym.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym)
      const decl = sym.valueDeclaration ?? sym.declarations?.[0]
      if (!decl || !ours(decl)) continue
      const name = sym.getName()
      if (sym.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface)) {
        if (!typeDefs.has(name)) {
          const text = decl
            .getText()
            .replace(/^export\s+/, "")
            .split("\n")
            .map((l) => l.replace(/\s+$/, ""))
            .join("\n")
          typeDefs.set(name, { name, from: item, definition: clip(text, 900), ...(doc(sym) ? { description: clip(doc(sym), 240) } : {}) })
        }
        continue
      }
      if (!(sym.flags & (ts.SymbolFlags.Function | ts.SymbolFlags.Variable))) continue
      // The file's first export with no doc comment of its own is the one its header describes.
      if (!described && !doc(sym) && sym.flags & ts.SymbolFlags.Function) {
        const h = header(sf)
        if (h) sym.__header = h
      }
      described = true
      const type = checker.getTypeOfSymbolAtLocation(sym, decl)
      const sig = type.getCallSignatures()[0]
      const description = doc(sym) || sym.__header || ""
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
              type: clip(checker.typeToString(checker.getTypeOfSymbolAtLocation(p, pd), undefined, ts.TypeFormatFlags.NoTruncation).replace(/^\((.*)\) \| undefined$/, "$1").replace(/ \| undefined$/, ""), 400),
              ...(p.flags & ts.SymbolFlags.Optional ? { optional: true } : {}),
              ...(doc(p) ? { description: clip(doc(p), 240) } : Object.hasOwn(COMMON_PROPS, p.getName()) ? { description: COMMON_PROPS[p.getName()] } : {}),
            })
          }
        }
        propNames[`${appPath(file)}#${name}`] = { props: props.map((p) => p.name), open: inherited > 0 }
        list.push({ name, kind: "component", ...(description ? { description: clip(description, 300) } : {}), props: props.slice(0, 40), ...(inherited ? { inherits: inherited } : {}) })
      } else if (sig) {
        list.push({ name, kind: "function", signature: clip(`${name}${checker.signatureToString(sig, undefined, ts.TypeFormatFlags.NoTruncation)}`, 300), ...(description ? { description: clip(description, 300) } : {}) })
      } else {
        list.push({ name, kind: "value", type: clip(checker.typeToString(type), 120), ...(description ? { description: clip(description, 300) } : {}) })
      }
    }
    out.set(item, list)
  }
  out.typeDefs = typeDefs
  out.names = { modules: moduleNames, props: propNames }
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
  // A part with no page of its own names the page that documents it in registry.json (meta.docs: Input on
  // the Field page). Said, not guessed: a guess once sent announce to the recovery page.
  const pageAt = (href) => pages.find((p) => p.href === href)
  // An example written for an item whose docs have none (agents/examples/<name>.tsx, .css or .sh), type-checked
  // by tests/unit/examples.test.ts.
  const ownExample = (name) => {
    for (const ext of ["tsx", "css", "sh"]) {
      const file = path.join(ROOT, "agents/examples", `${name}.${ext}`)
      if (existsSync(file)) return readFileSync(file, "utf8").replace(/\r\n/g, "\n").trim()
    }
    return undefined
  }
  for (const item of registry.items) {
    const n = nav.get(item.name)
    const hosted = item.meta?.docs ? pageAt(item.meta.docs) : undefined
    if (item.meta?.docs && !hosted) throw new Error(`registry.json: ${item.name}'s meta.docs, ${item.meta.docs}, is no docs page.`)
    const found = pageFor.get(item.name) ?? (hosted ? { page: hosted, exports: [], host: true } : undefined)
    const page = found?.page
    const href = n?.href ?? page?.href
    let exports = types.get(item.name) ?? []
    // Lead with what the docs page installs, in its order; the rest after.
    const named = found?.exports ?? []
    if (named.length) exports = [...named.map((e) => exports.find((x) => x.name === e)).filter(Boolean), ...exports.filter((x) => !named.includes(x.name))]
    // The types its props and signatures name (ReviewAction in actions: ReviewAction[]), one level deep, in
    // the order they are first named; a component's own Props type is its props, listed already.
    const named_ = exports
      .slice(0, 40)
      .flatMap((e) => [...(e.props ?? []).map((p) => p.type), e.signature ?? "", e.type ?? ""])
      .join(" ")
    const typeList = []
    let typeChars = 0
    for (const m of named_.matchAll(/\b[A-Z][A-Za-z0-9]+\b/g)) {
      const t = types.typeDefs.get(m[0])
      if (!t || /Props$/.test(t.name) || typeList.includes(t) || typeList.length >= 8 || typeChars + t.definition.length > 4000) continue
      typeList.push(t)
      typeChars += t.definition.length
    }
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
      ...(typeList.length ? { types: typeList } : {}),
      // On a host page, only the examples that use this part.
      examples: [
        ...(found?.host
          ? (page?.examples ?? []).filter((x) => exports.slice(0, 3).some((e) => new RegExp(`\\b${e.name}\\b`).test(x)))
          : (page?.examples ?? [])),
        ...(ownExample(item.name) ? [ownExample(item.name)] : []),
      ].slice(0, 2),
      do: rules.map((r) => r.do).filter(Boolean),
      dont: rules.map((r) => r.dont).filter(Boolean),
      synonyms: synonyms[item.name] ?? [],
      ...(instead.size ? { instead: [...instead] } : {}),
      dependsOn: (item.registryDependencies ?? []).map((d) => d.replace(/^.*\/r\/(.+)\.json$/, "$1").replace(/^@aimy\//, "")),
      ...(item.meta?.deprecated ? { deprecated: item.meta.deprecated } : {}),
      ...(item.meta?.replacedBy ? { replacedBy: item.meta.replacedBy } : {}),
    })
  }
  // The names index for check_code: what each module exports, what each component takes.
  manifest.names = types.names
  return manifest
}
