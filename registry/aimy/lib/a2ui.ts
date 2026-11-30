// A2UI (Google's open agent-to-user interface standard, v0.9 and 1.0, as
// carried by AG-UI, MCP or A2A) for AiMY UI. An agent describes a screen as
// data, built only from parts the app has registered, and the app draws it
// with its own components. That is how the library's Generative UI already
// works, so this is formats, not a second renderer:
//
// - a2uiCatalog(catalog): the catalogue as an A2UI catalog (a JSON Schema per
//   part, children rules, and the rules text an agent's SDK puts in its
//   system prompt), with an id agents can ask for.
// - applyA2ui(surfaces, message): the server-to-client messages (createSurface,
//   updateComponents, updateDataModel, deleteSurface; v0.8 names too) folded
//   into surfaces.
// - surfaceToUi(surface): one surface as the UiNode tree GenerativeUI draws,
//   with data bindings ({ path: "/a/b" } or "@/a/b") read from its data model.
// - a2uiAction(...): what a person did, as the client-to-server message.
//
// Nothing the agent sends runs as code: unknown parts and props are dropped by
// checkUi, the same as any generative answer.

import { uiSchema, type UiCatalog, type UiNode } from "./generative-ui"

export const AIMY_CATALOG_ID = "https://aimy-ui-lib.aimy.flairstech.com/a2ui/catalog.json"

/** The catalogue as an A2UI catalog: components with their prop schemas, rules for the model, and its id. */
export function a2uiCatalog(catalog: UiCatalog, catalogId = AIMY_CATALOG_ID) {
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
        ...(part.children ? { children: { type: "array", items: { type: "string" }, description: "Ids of the components inside it, in order." } } : {}),
      },
      required: ["id", "component", ...(props.required ?? [])],
      ...(part.children ? {} : { "x-allowedChildren": [] }),
    }
  }
  const rules = [
    `Use only these components: ${Object.keys(catalog).join(", ")}.`,
    "Every surface has one component with id \"root\".",
    "A component that holds others lists their ids in children; nothing else has children.",
    "Every number says what it means: give it a label or a sentence beside it.",
    "Write in plain English: sentence case, a verb on every button.",
    ...Object.entries(catalog).map(([n, p]) => `${n}: ${p.description}`),
  ].join("\n")
  return { catalogId, version: "1.0", components, rules }
}

/* ---------- Server to client ---------- */

export type A2uiComponent = { id: string; component: string; child?: string; children?: string[] | { path: string }; [prop: string]: unknown }

export type A2uiSurface = {
  surfaceId: string
  catalogId?: string
  /** Send the data model with every action (createSurface's sendDataModel). */
  sendDataModel?: boolean
  components: Record<string, A2uiComponent>
  dataModel: Record<string, unknown>
}

export type A2uiSurfaces = Record<string, A2uiSurface>

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v)

/** JSON Pointer ("/a/0/b") read. */
export function readPointer(root: unknown, path: string): unknown {
  if (!path || path === "/") return root
  let cur: unknown = root
  for (const raw of path.replace(/^\//, "").split("/")) {
    const k = raw.replace(/~1/g, "/").replace(/~0/g, "~")
    if (Array.isArray(cur)) cur = cur[Number(k)]
    else if (isObj(cur)) cur = cur[k]
    else return undefined
  }
  return cur
}

/** JSON Pointer write, making objects on the way; returns a new root. */
export function writePointer(root: Record<string, unknown>, path: string | undefined, value: unknown): Record<string, unknown> {
  if (!path || path === "/") return isObj(value) ? { ...value } : root
  const keys = path.replace(/^\//, "").split("/").map((k) => k.replace(/~1/g, "/").replace(/~0/g, "~"))
  const set = (node: unknown, i: number): unknown => {
    const k = keys[i]!
    const base: Record<string, unknown> | unknown[] = Array.isArray(node) ? [...node] : isObj(node) ? { ...node } : {}
    const next = i === keys.length - 1 ? value : set((base as Record<string, unknown>)[k], i + 1)
    if (Array.isArray(base)) base[Number(k)] = next
    else base[k] = next
    return base
  }
  return set(root, 0) as Record<string, unknown>
}

/** One message from the agent, with or without the version wrapper; v0.8 names are read too. */
export function applyA2ui(surfaces: A2uiSurfaces, message: unknown): A2uiSurfaces {
  if (!isObj(message)) return surfaces
  const m = message
  const create = (m.createSurface ?? m.beginRendering) as Record<string, unknown> | undefined
  if (isObj(create) && typeof create.surfaceId === "string") {
    const id = create.surfaceId
    const was = surfaces[id]
    return {
      ...surfaces,
      [id]: {
        surfaceId: id,
        catalogId: typeof create.catalogId === "string" ? create.catalogId : was?.catalogId,
        sendDataModel: create.sendDataModel === true,
        components: was?.components ?? {},
        dataModel: was?.dataModel ?? {},
      },
    }
  }
  const update = (m.updateComponents ?? m.surfaceUpdate) as Record<string, unknown> | undefined
  if (isObj(update) && typeof update.surfaceId === "string") {
    const id = update.surfaceId
    const s = surfaces[id] ?? { surfaceId: id, components: {}, dataModel: {} }
    const components = { ...s.components }
    for (const c of Array.isArray(update.components) ? update.components : []) {
      const flat = toFlat(c)
      if (flat) components[flat.id] = flat
    }
    return { ...surfaces, [id]: { ...s, components } }
  }
  const data = (m.updateDataModel ?? m.dataModelUpdate) as Record<string, unknown> | undefined
  if (isObj(data) && typeof data.surfaceId === "string") {
    const id = data.surfaceId
    const s = surfaces[id] ?? { surfaceId: id, components: {}, dataModel: {} }
    return { ...surfaces, [id]: { ...s, dataModel: writePointer(s.dataModel, data.path as string | undefined, data.value ?? data.contents) } }
  }
  const del = m.deleteSurface as Record<string, unknown> | undefined
  if (isObj(del) && typeof del.surfaceId === "string") {
    const next = { ...surfaces }
    delete next[del.surfaceId]
    return next
  }
  return surfaces
}

/** A component in v0.9/1.0's flat form, or v0.8's wrapped one ({ id, component: { Text: {…} } }). */
function toFlat(c: unknown): A2uiComponent | null {
  if (!isObj(c) || typeof c.id !== "string") return null
  if (typeof c.component === "string") return c as A2uiComponent
  if (isObj(c.component)) {
    const [name, props] = Object.entries(c.component)[0] ?? []
    if (typeof name === "string") return { id: c.id, component: name, ...(isObj(props) ? props : {}) }
  }
  return null
}

/** A bound value: { path: "/x" } or "@/x" reads the data model; anything else is itself. */
function resolve(v: unknown, model: unknown): unknown {
  if (isObj(v) && typeof v.path === "string" && Object.keys(v).length === 1) return readPointer(model, v.path)
  if (typeof v === "string" && v.startsWith("@/")) return readPointer(model, v.slice(1))
  if (Array.isArray(v)) return v.map((x) => resolve(x, model))
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolve(x, model)]))
  return v
}

/** One surface as the tree GenerativeUI draws, from its "root" component. Cycles and missing ids are skipped. */
export function surfaceToUi(surface: A2uiSurface | undefined): UiNode | null {
  if (!surface) return null
  const seen = new Set<string>()
  const build = (id: string): UiNode | null => {
    const c = surface.components[id]
    if (!c || seen.has(id)) return null
    seen.add(id)
    const { component, child, children, ...withId } = c
    const rest: Record<string, unknown> = { ...withId }
    delete rest.id
    const kids = (
      typeof child === "string" ? [child] : Array.isArray(children) ? children : isObj(children) ? (resolve(children, surface.dataModel) as unknown[]) : []
    )
      .filter((k): k is string => typeof k === "string")
      .map(build)
      .filter((n): n is UiNode => n !== null)
    return { type: component, props: resolve(rest, surface.dataModel) as Record<string, unknown>, ...(kids.length ? { children: kids } : {}) }
  }
  return build("root")
}

/* ---------- Client to server ---------- */

/** What a person did on a surface, as the message back to the agent (1.0's action; v0.8 called it userAction). */
export function a2uiAction(surface: A2uiSurface, name: string, context: Record<string, unknown> = {}, sourceComponentId?: string) {
  return {
    version: "1.0",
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
