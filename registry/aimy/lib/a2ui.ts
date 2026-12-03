// A2UI (Google's open agent-to-user interface standard) for AiMY UI, speaking
// 1.0 on the wire and reading 0.9 and 0.8 on the way in. An agent describes a
// screen as data, built only from parts the app has registered, and the app
// draws it with its own components. That is how the library's Generative UI
// already works, so this is formats, not a second renderer:
//
// - a2uiCatalog(catalog, { functions }): the catalogue as an A2UI 1.0 catalog
//   (one flat JSON Schema per part, which parts may hold others, the
//   instructions an agent's SDK puts in its system prompt, and the functions
//   with who may call them), under a versioned id.
// - a2uiUpgrade(message): a 0.8 or 0.9 message as the 1.0 one (Gemini and the
//   native renderers still spoke 0.9 in November 2026).
// - applyA2ui(surfaces, message): createSurface, updateComponents,
//   updateDataModel and deleteSurface folded into surfaces.
// - surfaceToUi(surface): one surface as the UiNode tree GenerativeUI draws,
//   with {"@path"} bindings read from its data model, and remembered so an
//   input the person changes writes back (a2uiSet).
// - runA2uiFunction(message, functions): an agent's callRendererFunction,
//   answered. A function the agent may not call (rendererOnly, or one that
//   needs the person's gesture) is refused with the spec's error, never run;
//   bridgeFunctions(bridge) offers the page's agent-bridge actions this way,
//   so the bridge's asks, vetoes and the person's edits still decide.
// - a2uiAction(…): what a person did, as the renderer-to-agent message.
//
// Nothing the agent sends runs as code: unknown parts and props are dropped by
// checkUi, the same as any generative answer; unknown "@" keys are refused.

import { isObj, uiSchema, type UiCatalog, type UiNode } from "./generative-ui"

const SITE = "https://aimy-ui-lib.aimy.flairstech.com"
/** The catalog's id: a new version gets a new id, so an agent never draws with parts it doesn't know. */
export const AIMY_CATALOG_ID = `${SITE}/a2ui/catalog/v2.json`
/** The ids this renderer draws (supportedCatalogIds): the current one and the 0.9-era id. */
export const AIMY_CATALOG_IDS = [AIMY_CATALOG_ID, `${SITE}/a2ui/catalog.json`]
export const A2UI_VERSION = "1.0"

/* ---------- The catalog ---------- */

/** A function the renderer offers: what it does, its arguments, and who may call it. */
export type A2uiFunction = {
  description: string
  /** Its arguments, as a JSON Schema object. */
  parameters?: Record<string, unknown>
  returnType?: "string" | "number" | "boolean" | "object" | "array" | "void"
  /** Who may call it. Default rendererOnly: the agent may not. */
  allowedCallers?: "rendererOnly" | "agentOnly" | "rendererOrAgent"
  /** It runs only from the person's own gesture (a click), so never when the agent calls it. */
  requiresUserActivation?: boolean
  run: (args: Record<string, unknown>) => unknown | Promise<unknown>
}

export type A2uiFunctions = Record<string, A2uiFunction>

/** The catalogue as an A2UI 1.0 catalog document. */
export function a2uiCatalog(catalog: UiCatalog, opts: { catalogId?: string; functions?: A2uiFunctions; title?: string } = {}) {
  const catalogId = opts.catalogId ?? AIMY_CATALOG_ID
  type Shape = { properties?: { type?: { const?: string }; props?: { properties?: Record<string, unknown>; required?: string[] } } }
  const shapes = ((uiSchema(catalog) as { $defs?: { node?: { anyOf?: Shape[] } } }).$defs?.node?.anyOf ?? []) as Shape[]
  const components: Record<string, unknown> = {}
  for (const [name, part] of Object.entries(catalog)) {
    const props = shapes.find((s) => s.properties?.type?.const === name)?.properties?.props ?? {}
    components[name] = {
      description: part.description,
      type: "object",
      properties: {
        id: { type: "string", description: "This component's id on the surface." },
        component: { const: name },
        ...(props.properties ?? {}),
        ...(part.children
          ? { children: { type: "array", items: { type: "string" }, description: "Ids of the components inside it, in order; or {\"@path\", template} for one per item of a list." } }
          : {}),
      },
      required: ["id", "component", ...(props.required ?? [])],
      ...(part.children ? {} : { allowedChildren: [] }),
    }
  }
  const functions = Object.fromEntries(
    Object.entries(opts.functions ?? {}).map(([name, f]) => [
      name,
      {
        description: f.description,
        parameters: f.parameters ?? { type: "object", properties: {} },
        returnType: f.returnType ?? "object",
        allowedCallers: f.allowedCallers ?? "rendererOnly",
        ...(f.requiresUserActivation ? { requiresUserActivation: true } : {}),
      },
    ])
  )
  const instructions = [
    `Use only these components: ${Object.keys(catalog).join(", ")}.`,
    'Every surface has one component with id "root".',
    "A component that holds others lists their ids in children; nothing else has children.",
    'Bind a value to the data model with {"@path": "/json/pointer"}; inputs write the person\'s answer back there, and it is sent with the next action.',
    "Every number says what it means: give it a label or a sentence beside it.",
    "Write in plain English: sentence case, a verb on every button.",
    "Before the app does anything with side effects, ask with Review: the question, the exact values, the action's own verb.",
    ...Object.entries(catalog).map(([n, p]) => `${n}: ${p.description}`),
  ].join("\n")
  return {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    $id: catalogId,
    catalogId,
    protocolVersion: A2UI_VERSION,
    title: opts.title ?? "AiMY UI",
    description: "AiMY's own parts for an agent's answer: frames, figures, tables, charts, fields, choices, reviews and people.",
    instructions,
    components,
    ...(Object.keys(functions).length ? { functions } : {}),
  }
}

/* ---------- Surfaces ---------- */

export type A2uiComponent = { id: string; component: string; child?: string; children?: unknown; [prop: string]: unknown }

export type A2uiSurface = {
  surfaceId: string
  catalogId?: string
  /** Send the data model with every action (createSurface's sendDataModel). */
  sendDataModel?: boolean
  /** The root component's id: "root" (0.8's beginRendering named its own). */
  root?: string
  components: Record<string, A2uiComponent>
  dataModel: Record<string, unknown>
  /** What was wrong in what the agent sent, as sentences to send back. */
  problems?: string[]
}

export type A2uiSurfaces = Record<string, A2uiSurface>

const unescape = (k: string) => k.replace(/~1/g, "/").replace(/~0/g, "~")

/** JSON Pointer ("/a/0/b") read. */
export function readPointer(root: unknown, path: string): unknown {
  if (!path || path === "/") return root
  let cur: unknown = root
  for (const raw of path.replace(/^\//, "").split("/")) {
    const k = unescape(raw)
    if (Array.isArray(cur)) cur = cur[Number(k)]
    else if (isObj(cur)) cur = cur[k]
    else return undefined
  }
  return cur
}

/** JSON Pointer write, making objects on the way; returns a new root. A null value removes the key (1.0's upsert). */
export function writePointer(root: Record<string, unknown>, path: string | undefined, value: unknown): Record<string, unknown> {
  // The whole model: an object replaces it, null clears it. Nothing else can be the model.
  if (!path || path === "/") return isObj(value) ? { ...value } : value === null ? {} : root
  const keys = path.replace(/^\//, "").split("/").map(unescape)
  const set = (node: unknown, i: number): unknown => {
    const k = keys[i]!
    const base: Record<string, unknown> | unknown[] = Array.isArray(node) ? [...node] : isObj(node) ? { ...node } : {}
    // In a list, "-" is the end: a write there appends (JSON Pointer's past-the-end).
    const at = Array.isArray(base) && k === "-" ? String(base.length) : k
    if (i === keys.length - 1 && value === null) {
      if (Array.isArray(base)) base.splice(Number(at), 1)
      else delete base[k]
      return base
    }
    const next = i === keys.length - 1 ? value : set((base as Record<string, unknown>)[at], i + 1)
    if (Array.isArray(base)) base[Number(at)] = next
    else base[at] = next
    return base
  }
  return set(root, 0) as Record<string, unknown>
}

/* ---------- 0.8 and 0.9, read as 1.0 ---------- */

/** A 0.8 value ({literalString}, {literalNumber}, {path}) or a 0.9 binding ({path}) as 1.0's. */
function upValue(v: unknown): unknown {
  if (isObj(v)) {
    if ("literalString" in v) return v.literalString
    if ("literalNumber" in v) return v.literalNumber
    if ("literalBoolean" in v) return v.literalBoolean
    if (typeof v.path === "string" && Object.keys(v).length === 1) return { "@path": v.path }
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, upValue(x)]))
  }
  if (typeof v === "string" && v.startsWith("@/")) return { "@path": v.slice(1) }
  if (Array.isArray(v)) return v.map(upValue)
  return v
}

/** 0.8's children: {explicitList: [...]} or {template: {componentId, dataBinding}}. */
function upChildren(c: unknown): unknown {
  if (isObj(c) && Array.isArray(c.explicitList)) return c.explicitList
  if (isObj(c) && isObj(c.template)) return { "@path": c.template.dataBinding, template: c.template.componentId }
  if (isObj(c) && typeof c.path === "string") return { "@path": c.path, template: c.componentId ?? c.template }
  return c
}

/** One component in 1.0's flat form, from 0.9's flat form or 0.8's wrapped one ({ id, component: { Text: {…} } }). */
function upComponent(c: unknown): unknown {
  if (!isObj(c) || typeof c.id !== "string") return c
  let flat: Record<string, unknown> = c
  if (isObj(c.component)) {
    const [name, props] = Object.entries(c.component)[0] ?? []
    flat = { id: c.id, component: name, ...(isObj(props) ? props : {}) }
  }
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(flat)) out[k] = k === "children" ? upChildren(v) : k === "id" || k === "component" ? v : upValue(v)
  return out
}

/** One 0.8 value: a string, number or boolean, a map (its own contents) or a list of values. */
function upEntry(e: Record<string, unknown>): unknown {
  if ("valueString" in e) return e.valueString
  if ("valueNumber" in e) return e.valueNumber
  if ("valueBoolean" in e) return e.valueBoolean
  if ("valueMap" in e) return upContents(e.valueMap)
  if ("valueList" in e && Array.isArray(e.valueList)) return e.valueList.map((x) => (isObj(x) ? upEntry(x) : x))
  return undefined
}

/** 0.8's dataModelUpdate contents ([{ key, valueString | valueNumber | valueBoolean | valueMap }]) as a plain object. */
function upContents(contents: unknown): unknown {
  if (!Array.isArray(contents)) return contents
  const out: Record<string, unknown> = {}
  for (const e of contents as Record<string, unknown>[]) {
    if (!isObj(e) || typeof e.key !== "string") continue
    out[e.key] = upEntry(e)
  }
  return out
}

/** Whether a message says it is A2UI 1.x. Its values are then 1.0's: { path: "…" } and "@/…" are literals. */
const isOne = (m: Record<string, unknown>) => typeof m.version === "string" && /^v?1(?:\.|$)/.test(m.version)

/** A message from any version as the 1.0 one. 1.0 messages come back unchanged, values and all. */
export function a2uiUpgrade(message: unknown): unknown {
  if (!isObj(message)) return message
  const m = message
  if (isOne(m)) return m
  if (isObj(m.beginRendering)) {
    const b = m.beginRendering
    return { version: A2UI_VERSION, createSurface: { surfaceId: b.surfaceId, ...(typeof b.root === "string" ? { root: b.root } : {}), ...(b.catalogId ? { catalogId: b.catalogId } : {}) } }
  }
  const upd = (m.surfaceUpdate ?? m.updateComponents) as Record<string, unknown> | undefined
  if (isObj(upd)) {
    const components = Array.isArray(upd.components) ? upd.components.map(upComponent) : []
    return { version: A2UI_VERSION, updateComponents: { ...upd, components } }
  }
  if (isObj(m.dataModelUpdate)) {
    const d = m.dataModelUpdate
    return { version: A2UI_VERSION, updateDataModel: { surfaceId: d.surfaceId, path: d.path ?? "/", value: "contents" in d ? upContents(d.contents) : d.value } }
  }
  if (isObj(m.createSurface)) {
    const c = m.createSurface
    return { ...m, version: A2UI_VERSION, createSurface: { ...c, ...(Array.isArray(c.components) ? { components: c.components.map(upComponent) } : {}) } }
  }
  return m.version ? m : { version: A2UI_VERSION, ...m }
}

/* ---------- Agent to renderer ---------- */

const KNOWN_AT = new Set(["@path", "@call", "@catalogId", "@accessibility", "@metadata", "@checks"])

/** One message from the agent (any version), folded into the surfaces. */
export function applyA2ui(surfaces: A2uiSurfaces, message: unknown): A2uiSurfaces {
  const m = a2uiUpgrade(message)
  if (!isObj(m)) return surfaces
  const blank = (id: string): A2uiSurface => ({ surfaceId: id, components: {}, dataModel: {} })
  const create = m.createSurface as Record<string, unknown> | undefined
  if (isObj(create) && typeof create.surfaceId === "string") {
    const id = create.surfaceId
    const was = surfaces[id]
    let s: A2uiSurface = {
      ...blank(id),
      catalogId: typeof create.catalogId === "string" ? create.catalogId : was?.catalogId,
      sendDataModel: create.sendDataModel === true,
      ...(typeof create.root === "string" ? { root: create.root } : was?.root ? { root: was.root } : {}),
      components: was?.components ?? {},
      dataModel: isObj(create.dataModel) ? { ...create.dataModel } : (was?.dataModel ?? {}),
    }
    // 1.0 removed themes: colours come from the app's own theme.
    if ("theme" in create) s = { ...s, problems: [...(s.problems ?? []), "createSurface: theme isn't part of A2UI 1.0; AiMY's own theme is used."] }
    if (Array.isArray(create.components)) s = withComponents(s, create.components)
    return { ...surfaces, [id]: s }
  }
  const update = m.updateComponents as Record<string, unknown> | undefined
  if (isObj(update) && typeof update.surfaceId === "string") {
    const s = surfaces[update.surfaceId] ?? blank(update.surfaceId)
    return { ...surfaces, [update.surfaceId]: withComponents(s, Array.isArray(update.components) ? update.components : []) }
  }
  const data = m.updateDataModel as Record<string, unknown> | undefined
  if (isObj(data) && typeof data.surfaceId === "string") {
    const s = surfaces[data.surfaceId] ?? blank(data.surfaceId)
    return { ...surfaces, [data.surfaceId]: { ...s, dataModel: writePointer(s.dataModel, (data.path as string | undefined) ?? "/", data.value) } }
  }
  const del = m.deleteSurface as Record<string, unknown> | undefined
  if (isObj(del) && typeof del.surfaceId === "string") {
    const next = { ...surfaces }
    delete next[del.surfaceId]
    return next
  }
  return surfaces
}

function withComponents(s: A2uiSurface, list: unknown[]): A2uiSurface {
  const components = { ...s.components }
  const problems = [...(s.problems ?? [])]
  for (const raw of list) {
    if (!isObj(raw) || typeof raw.id !== "string" || typeof raw.component !== "string") continue
    // Unknown "@" keys anywhere in the component, not only at its top.
    const bad: string[] = []
    const scan = (v: unknown) => {
      if (Array.isArray(v)) v.forEach(scan)
      else if (isObj(v))
        for (const [k, x] of Object.entries(v)) {
          if (k.startsWith("@") && !KNOWN_AT.has(k) && !bad.includes(k)) bad.push(k)
          scan(x)
        }
    }
    scan(raw)
    if (bad.length) {
      problems.push(`${raw.id}: ${bad.join(", ")} isn't an A2UI key; the component was left out.`)
      continue
    }
    components[raw.id] = raw as A2uiComponent
  }
  return { ...s, components, ...(problems.length ? { problems: problems.slice(-20) } : {}) }
}

/** A person's change to a bound value, as the local data-model update (it reaches the agent with the next action). */
export function a2uiSet(surfaceId: string, path: string, value: unknown) {
  return { version: A2UI_VERSION, updateDataModel: { surfaceId, path, value } }
}

/* ---------- Drawing ---------- */

const isBinding = (v: unknown): v is { "@path": string } => isObj(v) && typeof v["@path"] === "string"
/** A path as absolute: one without a leading slash is relative to the list item it is drawn for. */
const absolute = (path: string, scope: string) => (path.startsWith("/") ? path : `${scope.replace(/\/$/, "")}/${path}`)

/** A value with its bindings read from the data model. */
function resolve(v: unknown, model: unknown, scope: string): unknown {
  if (isBinding(v)) return readPointer(model, absolute(v["@path"], scope))
  if (Array.isArray(v)) return v.map((x) => resolve(x, model, scope))
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolve(x, model, scope)]))
  return v
}

/**
 * One surface as the tree GenerativeUI draws, from its root. Nothing draws until the root has arrived;
 * a child that hasn't arrived yet, or that would draw itself again, is skipped.
 */
export function surfaceToUi(surface: A2uiSurface | undefined): UiNode | null {
  if (!surface) return null
  const build = (id: string, scope: string, seen: Set<string>): UiNode | null => {
    const c = surface.components[id]
    if (!c || seen.has(id)) return null
    const inner = new Set(seen).add(id)
    const { component, child, children, id: _id, ...rest } = c
    void _id
    const props: Record<string, unknown> = {}
    const bind: Record<string, string> = {}
    for (const [k, v] of Object.entries(rest)) {
      if (k.startsWith("@")) continue
      if (isBinding(v)) bind[k] = absolute(v["@path"], scope)
      props[k] = resolve(v, surface.dataModel, scope)
    }
    let kids: UiNode[] = []
    if (typeof child === "string") kids = [build(child, scope, inner)].filter((n): n is UiNode => n !== null)
    else if (Array.isArray(children)) kids = children.filter((k): k is string => typeof k === "string").map((k) => build(k, scope, inner)).filter((n): n is UiNode => n !== null)
    else if (isBinding(children)) {
      // One copy of the template per item of the list, each reading its own item.
      const at = absolute(children["@path"], scope)
      const items = readPointer(surface.dataModel, at)
      const template = (children as Record<string, unknown>).template
      if (Array.isArray(items) && typeof template === "string")
        kids = items.map((_, i) => build(template, `${at}/${i}`, inner)).filter((n): n is UiNode => n !== null)
    }
    return { type: component, props, ...(kids.length ? { children: kids } : {}), ...(Object.keys(bind).length ? { bind } : {}) }
  }
  return build(surface.root ?? "root", "", new Set())
}

/* ---------- Renderer to agent ---------- */

/** What a person did on a surface, as the 1.0 action message. */
export function a2uiAction(surface: A2uiSurface, name: string, context: Record<string, unknown> = {}, sourceComponentId?: string) {
  return {
    version: A2UI_VERSION,
    action: {
      name,
      surfaceId: surface.surfaceId,
      ...(sourceComponentId ? { sourceComponentId } : {}),
      timestamp: new Date().toISOString(),
      context,
      ...(surface.sendDataModel ? { dataModel: surface.dataModel } : {}),
    },
  }
}

/** The renderer's answer to callRendererFunction: the value, or an error with the spec's code. */
export type A2uiFunctionResponse = {
  version: string
  rendererFunctionResponse: { functionCallId: string; value?: unknown; error?: { code: "INVALID_FUNCTION_CALL" | "EXECUTION_ERROR"; message: string } }
}

/**
 * Answers an agent's callRendererFunction. Always answers (the spec requires it). Refuses, without
 * running it, a function the catalog doesn't have, one only the renderer may call, and one that needs
 * the person's own gesture; a function that throws answers EXECUTION_ERROR with its message.
 */
export async function runA2uiFunction(message: unknown, functions: A2uiFunctions = {}): Promise<A2uiFunctionResponse | null> {
  const m = a2uiUpgrade(message)
  const call = isObj(m) ? m.callRendererFunction : undefined
  if (!isObj(call)) return null
  const id = String(call.functionCallId ?? "")
  const fn = isObj(call.callFunction) ? call.callFunction : {}
  const name = String(fn["@call"] ?? fn.call ?? "")
  const args = isObj(fn.args) ? fn.args : {}
  const answer = (r: { value?: unknown; error?: { code: "INVALID_FUNCTION_CALL" | "EXECUTION_ERROR"; message: string } }): A2uiFunctionResponse => ({
    version: A2UI_VERSION,
    rendererFunctionResponse: { functionCallId: id, ...r },
  })
  const f = Object.hasOwn(functions, name) ? functions[name] : undefined
  if (!f) return answer({ error: { code: "INVALID_FUNCTION_CALL", message: `There is no function called ${name}.` } })
  if ((f.allowedCallers ?? "rendererOnly") === "rendererOnly")
    return answer({ error: { code: "INVALID_FUNCTION_CALL", message: `${name} can only be run by the person on the page, not by the agent.` } })
  if (f.requiresUserActivation)
    return answer({ error: { code: "INVALID_FUNCTION_CALL", message: `${name} runs only when the person does it themselves; ask them to.` } })
  try {
    return answer({ value: (await f.run(args)) ?? null })
  } catch (e) {
    return answer({ error: { code: "EXECUTION_ERROR", message: e instanceof Error ? e.message : "It didn't work." } })
  }
}

type BridgeLike = {
  tools: () => { name: string; description: string; input_schema: Record<string, unknown> }[]
  act: (name: string, input?: Record<string, unknown>) => Promise<{ ok: boolean; message: string; state?: unknown }>
}

/**
 * The agent bridge's actions as A2UI functions the agent may call. Each runs through the bridge, so
 * the person's rules, its asks, beforeAct and their recent edits decide, exactly as for a tool call;
 * a refusal answers EXECUTION_ERROR with the bridge's sentence.
 */
export function bridgeFunctions(bridge: BridgeLike): A2uiFunctions {
  const out: A2uiFunctions = {}
  for (const t of bridge.tools()) {
    if (t.name === "do_steps") continue
    out[t.name] = {
      description: t.description,
      parameters: t.input_schema,
      returnType: "object",
      allowedCallers: "agentOnly",
      run: async (args) => {
        const r = await bridge.act(t.name, args)
        if (!r.ok) throw new Error(r.message)
        return { message: r.message, state: r.state ?? null }
      },
    }
  }
  return out
}
