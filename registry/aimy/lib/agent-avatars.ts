// AiMY's agents' data and drawing, in a plain module so a server component can read the list and
// write the files. AgentAvatar (@aimy/agent-avatar) draws them in the page.
// AiMY's agents, each the AiMY mark on its own gradient (decided 9 Dec 2026,
// "AiMY agent avatars"). The drawing is ported from that sheet's generator, so
// agentAvatarSvg() gives the same files the sheet exports, and AgentAvatar draws
// the same tile in the page.
// - Light theme: liquid glass. The agent's main colour leads, its second colour
//   sits lower right, AiMY blue glows upper right (AiMY's own tile has its violet
//   there); the mark is solid white at 90% of the tile with a shadow in a dark
//   shade of the main colour.
// - Dark theme: holographic chrome. The same mark in metal banded in the agent's
//   two colours, on a near-black ground lit with the main colour.
// - Email, Teams and WhatsApp keep one photo in both modes: always the glass one.
// An agent is never a face, a person, an animal or sparkles, and the mark is
// never redrawn, outlined or recoloured. Coral, gold and green are also the
// error, warning and done colours; on an avatar they mean the agent.
import { MARK_ICON } from "@/components/aimy-mark"

export const AIMY_AGENTS = [
  { id: "aimy", name: "AiMY", senderName: "AiMY", colourName: "AiMY blue", main: "#3369ff", second: "#8b4ff4", token: "--brand" },
  { id: "sales", name: "Sales", senderName: "AiMY Sales", colourName: "Violet", main: "#8b4ff4", second: "#c35cf2", token: "--accent" },
  { id: "talent", name: "Talent", senderName: "AiMY Talent", colourName: "Coral", main: "#ff7282", second: "#ff9a5c", token: "--err" },
  { id: "knowledge", name: "Knowledge", senderName: "AiMY Knowledge", colourName: "Gold", main: "#f7c95c", second: "#f39a3d", token: "--warn" },
  { id: "qa", name: "QA", senderName: "AiMY QA", colourName: "Green", main: "#4ed6a1", second: "#2bb3a0", token: "--ok" },
  { id: "voice", name: "Voice", senderName: "AiMY Voice", colourName: "Cyan", main: "#45d3e6", second: "#2f9fe0", token: "--cyan" },
] as const

export type AgentId = (typeof AIMY_AGENTS)[number]["id"]
export type Agent = (typeof AIMY_AGENTS)[number]
/** glass is the light theme's look and every profile photo; chrome is the dark theme's. */
export type AgentLook = "glass" | "chrome"

/** Profile photo sizes in px. Upload the glass look square and full-bleed: the app crops it to a circle. */
export const AGENT_PHOTO_SIZES = { outlook: 648, whatsapp: 640, teamsColour: 192, teamsOutline: 32 } as const

export function agentById(id: AgentId): Agent {
  return AIMY_AGENTS.find((a) => a.id === id) ?? AIMY_AGENTS[0]
}

// ---- Colour, as the sheet mixes it -------------------------------------------------------------

const BASE = "#3369ff"
const rgb = (c: string) => [0, 2, 4].map((i) => parseInt(c.replace("#", "").slice(i, i + 2), 16))
const hex = (a: number[]) => "#" + a.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")
const mix = (a: string, b: string, t: number) => {
  const x = rgb(a)
  const y = rgb(b)
  return hex(x.map((v, i) => v + (y[i]! - v) * t))
}
const lt = (c: string, t: number) => mix(c, "#ffffff", t)
const dk = (c: string, t: number) => mix(c, "#000000", t)

// ---- One drawing, two outputs ------------------------------------------------------------------
// A tile is a small tree of SVG elements. AgentAvatar turns it into React elements and
// agentAvatarSvg() into a standalone file, so the page and the downloads can never drift.

type Attrs = Record<string, string | number>
export type SvgNode = [tag: string, attrs: Attrs, ...children: SvgNode[]]

const el = (tag: string, attrs: Attrs = {}, ...children: SvgNode[]): SvgNode => [tag, attrs, ...children]

const mark = (inner: SvgNode[]) => el("g", { transform: "translate(100 100) scale(0.9) translate(-75.7 -73.8)" }, ...inner)
const blur = (id: string, s: number) =>
  el("filter", { id, x: "-50%", y: "-50%", width: "200%", height: "200%" }, el("feGaussianBlur", { stdDeviation: s }))

function glass(a: Agent, u: string): SvgNode[] {
  return [
    el("defs", {}, blur(`b${u}`, 22)),
    el("rect", { width: 200, height: 200, fill: lt(mix(a.main, a.second, 0.35), 0) }),
    el(
      "g",
      { filter: `url(#b${u})` },
      el("circle", { cx: 50, cy: 52, r: 84, fill: lt(a.main, 0.12) }),
      el("circle", { cx: 172, cy: 165, r: 82, fill: lt(a.second, 0) }),
      el("circle", { cx: 172, cy: 28, r: 44, fill: a.id === "aimy" ? lt(a.second, 0.25) : BASE, opacity: a.id === "aimy" ? 0.9 : 0.7 }),
      el("circle", { cx: 26, cy: 182, r: 46, fill: dk(a.main, 0.18) })
    ),
    el("rect", { width: 200, height: 200, fill: "#fff", opacity: ".08" }),
    el(
      "defs",
      {},
      el(
        "filter",
        { id: `l${u}`, x: "-30%", y: "-30%", width: "160%", height: "170%" },
        el("feGaussianBlur", { in: "SourceAlpha", stdDeviation: 4, result: "b" }),
        el("feOffset", { in: "b", dy: 5, result: "o" }),
        el("feFlood", { floodColor: dk(a.main, 0.6), floodOpacity: ".55" }),
        el("feComposite", { in2: "o", operator: "in", result: "sh" }),
        el("feMerge", {}, el("feMergeNode", { in: "sh" }), el("feMergeNode", { in: "SourceGraphic" }))
      ),
      el(
        "linearGradient",
        { id: `w${u}`, x1: 0, y1: 0, x2: 0, y2: 148, gradientUnits: "userSpaceOnUse" },
        el("stop", { offset: 0, stopColor: "#fff" }),
        el("stop", { offset: 1, stopColor: lt(a.main, 0.82) })
      )
    ),
    mark([
      el("path", { d: MARK_ICON, fill: `url(#w${u})`, filter: `url(#l${u})` }),
      el("path", { d: MARK_ICON, fill: "none", stroke: "#fff", strokeWidth: 1.6, strokeOpacity: ".9" }),
    ]),
  ]
}

function chrome(a: Agent, u: string): SvgNode[] {
  const bands = ["#ffffff", lt(a.main, 0.3), dk(mix(a.main, "#6b7388", 0.4), 0.15), "#ffffff", lt(a.second, 0.25), mix(a.main, "#5d6478", 0.45), "#f2f3f8"]
  return [
    el(
      "defs",
      {},
      blur(`b${u}`, 24),
      el(
        "radialGradient",
        { id: `r${u}`, cx: "30%", cy: "22%", r: "95%" },
        el("stop", { offset: 0, stopColor: dk(a.main, 0.55) }),
        el("stop", { offset: ".55", stopColor: dk(a.main, 0.82) }),
        el("stop", { offset: 1, stopColor: "#05060a" })
      ),
      el(
        "linearGradient",
        { id: `m${u}`, x1: 10, y1: 0, x2: 140, y2: 148, gradientUnits: "userSpaceOnUse" },
        ...bands.map((c, i) => el("stop", { offset: (i / 6).toFixed(3), stopColor: c }))
      ),
      el(
        "filter",
        { id: `l${u}`, x: "-25%", y: "-25%", width: "150%", height: "160%" },
        el("feGaussianBlur", { in: "SourceAlpha", stdDeviation: 2.5, result: "b" }),
        el(
          "feSpecularLighting",
          { in: "b", surfaceScale: 5, specularConstant: 1.1, specularExponent: 22, lightingColor: "#fff", result: "s" },
          el("feDistantLight", { azimuth: 235, elevation: 45 })
        ),
        el("feComposite", { in: "s", in2: "SourceAlpha", operator: "in", result: "s2" }),
        el("feComposite", { in: "SourceGraphic", in2: "s2", operator: "arithmetic", k1: 0, k2: 1, k3: ".75", k4: 0, result: "l" }),
        el("feGaussianBlur", { in: "SourceAlpha", stdDeviation: 5, result: "sb" }),
        el("feOffset", { in: "sb", dy: 6, result: "so" }),
        el("feFlood", { floodColor: "#000", floodOpacity: ".6" }),
        el("feComposite", { in2: "so", operator: "in", result: "sh" }),
        el("feMerge", {}, el("feMergeNode", { in: "sh" }), el("feMergeNode", { in: "l" }))
      )
    ),
    el("rect", { width: 200, height: 200, fill: `url(#r${u})` }),
    el("circle", { cx: 100, cy: 106, r: 70, fill: a.main, opacity: ".5", filter: `url(#b${u})` }),
    el("circle", { cx: 168, cy: 30, r: 34, fill: a.id === "aimy" ? a.second : BASE, opacity: ".35", filter: `url(#b${u})` }),
    mark([el("path", { d: MARK_ICON, fill: `url(#m${u})`, filter: `url(#l${u})` })]),
  ]
}

/** round: a circle, as in lists and chats. tile: corners at 23% with a light edge, as in logos and app icons. square: full-bleed, for uploads. */
export type AgentShape = "round" | "tile" | "square"

export function agentTile(a: Agent, look: AgentLook, shape: AgentShape, u: string): SvgNode[] {
  const body = look === "chrome" ? chrome(a, u) : glass(a, u)
  if (shape === "square") return body
  const clip = shape === "round" ? el("circle", { cx: 100, cy: 100, r: 100 }) : el("rect", { width: 200, height: 200, rx: 46 })
  const nodes: SvgNode[] = [el("defs", {}, el("clipPath", { id: `k${u}` }, clip)), el("g", { clipPath: `url(#k${u})` }, ...body)]
  if (shape === "tile")
    nodes.push(el("rect", { x: 1.5, y: 1.5, width: 197, height: 197, rx: 45, fill: "none", stroke: "#fff", strokeOpacity: ".35", strokeWidth: 3 }))
  return nodes
}

// React names some SVG attributes in camelCase; the file needs them as written in SVG.
const KEBAB: Record<string, string> = {
  strokeWidth: "stroke-width",
  strokeOpacity: "stroke-opacity",
  stopColor: "stop-color",
  floodColor: "flood-color",
  floodOpacity: "flood-opacity",
  lightingColor: "lighting-color",
  clipPath: "clip-path",
}

const toString = ([tag, attrs, ...children]: SvgNode): string => {
  const a = Object.entries(attrs)
    .map(([k, v]) => ` ${KEBAB[k] ?? k}="${v}"`)
    .join("")
  return children.length ? `<${tag}${a}>${children.map(toString).join("")}</${tag}>` : `<${tag}${a}/>`
}

/**
 * The agent's avatar as a standalone SVG file, 200 units drawn at `px` (1024 by default). Square and
 * full-bleed unless a shape is given. Export profile photos from the glass look.
 */
export function agentAvatarSvg(agent: AgentId, look: AgentLook = "glass", { shape = "square", px = 1024 }: { shape?: AgentShape; px?: number } = {}) {
  const a = agentById(agent)
  const body = agentTile(a, look, shape, `x${a.id}`).map(toString).join("")
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${px}" height="${px}">${body}</svg>`
}

/** The white mark alone on a transparent ground: only for the Teams 32px outline icon. */
export function agentOutlineSvg(px = 32) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 151.43 147.66" width="${px}" height="${px}"><path d="${MARK_ICON}" fill="#ffffff"/></svg>`
}

