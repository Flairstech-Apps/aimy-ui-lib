// suggest_token: the AiMY token for a raw value, read against public/agents/tokens.json (from the DTCG export,
// scripts/tokens-dtcg.mjs). The rules, after Mozilla's use-design-tokens: an exact match is replaced outright;
// spacing snaps to the scale only when the step is a token and the gap is 2px or less; a colour is only ever
// suggested (never replaced), nearest in OKLab, from the tokens meant for that property, so a text token is
// never offered for a background. No dependencies: the server image runs without node_modules.

/** What a CSS property (or a Tailwind prefix) paints: text, a ground, an edge, or space. */
export function propertyKind(property = "") {
  const p = String(property).toLowerCase()
  if (/^(bg|background)/.test(p) || p === "surface" || p === "fill-surface") return "surface"
  if (/border|outline|ring|stroke|divide/.test(p)) return "border"
  if (/^(color|text|fill|icon|caret|placeholder|accent)/.test(p)) return "text"
  if (/^(padding|margin|gap|inset|top|right|bottom|left|space|p[xytrblse]?|m[xytrblse]?)$/.test(p) || /^(padding|margin|gap|scroll)-/.test(p)) return "space"
  if (/radius|rounded/.test(p)) return "radius"
  return "any"
}

function hexToRgb(hex) {
  let h = hex.replace("#", "")
  if (h.length <= 4) h = [...h].map((c) => c + c).join("")
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
}
/** A colour as OKLab, for distances that match what the eye sees. */
function oklab([r, g, b]) {
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const [R, G, B] = [lin(r), lin(g), lin(b)]
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
const delta = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** A CSS colour (hex or rgb) as #rrggbb, or null. */
function asHex(value) {
  const v = String(value).trim().toLowerCase()
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})(?:[0-9a-f]{2})?$/.exec(v)
  if (m) return `#${m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]}`
  const r = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(v)
  return r ? `#${[r[1], r[2], r[3]].map((x) => Number(x).toString(16).padStart(2, "0")).join("")}` : null
}
/** A length in px, or null. */
function asPx(value) {
  const m = /^(-?[\d.]+)(px|rem)?$/.exec(String(value).trim())
  return m ? Number(m[1]) * (m[2] === "rem" ? 16 : 1) : null
}

const PREFIX = { padding: "p", margin: "m", gap: "gap" }

/**
 * The token for a value: { action: "replace" | "suggest" | "none", tokens: [{ name, class, cssVar }], why }.
 * property: a CSS property ("background-color", "padding") or a Tailwind prefix ("bg", "p").
 */
export function suggestToken(value, property, index) {
  const tokens = Array.isArray(index) ? index : []
  const kind = propertyKind(property)
  const hex = asHex(value)
  if (hex) {
    const fits = tokens.filter((t) => t.kind === "color" && (kind === "any" || kind === "space" || kind === "radius" || t.for.includes(kind === "text" ? "text" : kind)) && (t.alpha ?? 1) === 1)
    const name = (t) => ({ name: t.name, class: t.classes.find((c) => (kind === "surface" ? c.startsWith("bg-") : kind === "border" ? c.startsWith("border-") : c.startsWith("text-"))) ?? t.classes[0], cssVar: t.cssVar })
    // The semantic token, not the palette step it is made from (ink, not d50), unless only a step matches.
    const matched = fits.filter((t) => t.dark === hex || t.light === hex)
    const exact = matched.some((t) => !t.palette) ? matched.filter((t) => !t.palette) : matched
    if (exact.length) return { action: "replace", tokens: exact.slice(0, 3).map(name), why: `${hex} is ${exact[0].name}'s own value (${exact[0].dark === hex ? "dark" : "light"} theme).` }
    const at = oklab(hexToRgb(hex))
    // A grey is offered greys first: what a neutral colour says is its lightness, not a hue it barely has.
    const chroma = (lab) => Math.hypot(lab[1], lab[2])
    const neutral = chroma(at) < 0.03
    // A raw palette step (d400) is never the suggestion: the semantic token says what the colour is for.
    const near = fits
      .filter((t) => !t.palette && (!neutral || chroma(oklab(hexToRgb(t.dark))) < 0.03 || chroma(oklab(hexToRgb(t.light))) < 0.03))
      .map((t) => ({ t, d: Math.min(delta(at, oklab(hexToRgb(t.dark))), delta(at, oklab(hexToRgb(t.light)))) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3)
    return near.length
      ? { action: "suggest", tokens: near.map((n) => name(n.t)), why: `Nearest in OKLab for ${kind === "any" ? "this" : kind}; a colour is suggested, never swapped: check it says the same thing.` }
      : { action: "none", tokens: [], why: "No colour token is meant for this property." }
  }
  const px = asPx(value)
  if (px !== null && (kind === "space" || kind === "any")) {
    const steps = tokens.filter((t) => t.kind === "space").sort((a, b) => Math.abs(a.px - px) - Math.abs(b.px - px))
    const best = steps[0]
    if (!best) return { action: "none", tokens: [], why: "No spacing scale to read." }
    const prefix = PREFIX[String(property).replace(/-.*$/, "")] ?? (String(property).length <= 3 ? property : "p")
    const as = { name: best.name, class: `${prefix}-${best.name}` }
    const gap = Math.abs(best.px - px)
    if (gap === 0) return { action: "replace", tokens: [as], why: `${px}px is step ${best.name} on the 4px scale.` }
    if (gap <= 2) return { action: "replace", tokens: [as], why: `${px}px is ${gap}px from step ${best.name} (${best.px}px): snapped.` }
    return { action: "suggest", tokens: steps.slice(0, 2).map((s) => ({ name: s.name, class: `${prefix}-${s.name}` })), why: `${px}px is more than 2px from any step: pick one, or change the part's form.` }
  }
  if (px !== null && kind === "radius") {
    const r = tokens.filter((t) => t.kind === "radius").sort((a, b) => Math.abs(a.px - px) - Math.abs(b.px - px))
    if (!r.length) return { action: "none", tokens: [], why: "No radius tokens to read." }
    return { action: r[0].px === px ? "replace" : "suggest", tokens: r.slice(0, 2).map((t) => ({ name: t.name, class: t.classes[0], cssVar: t.cssVar })), why: r[0].px === px ? `${px}px is ${r[0].name}.` : "The nearest radius tokens." }
  }
  return { action: "none", tokens: [], why: "Give a colour (#rrggbb, rgb()) or a length (12px, 0.75rem) with the property it is for." }
}

/** For check_code: the replacement for a raw value a break names, said in a sentence, or "". */
export function suggestionFor(rule, code, index) {
  if (rule === "raw-colour") {
    const hex = /#[0-9a-fA-F]{3,8}\b/.exec(code)?.[0]
    if (!hex) return ""
    const prop = /\b(bg|background|border|outline|ring|stroke|fill|text|color)\b/i.exec(code)?.[1] ?? "any"
    const s = suggestToken(hex, prop, index)
    return s.tokens.length ? ` For ${hex}: ${s.action === "replace" ? "use" : "nearest"} ${s.tokens.map((t) => t.class).join(", ")}.` : ""
  }
  if (rule === "off-scale-space" || rule === "arbitrary-size") {
    const m = /(?<![\w-])-?(p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y)-(?:\[(-?[\d.]+(?:px|rem)?)\]|(\d+))/.exec(code)
    if (!m) return ""
    const px = m[2] ? (asPx(m[2]) ?? null) : Number(m[3]) * 4
    if (px === null) return ""
    const s = suggestToken(`${px}px`, m[1], index)
    return s.tokens.length ? ` For ${m[0]}: ${s.action === "replace" ? "use" : "nearest"} ${s.tokens.map((t) => t.class).join(" or ")}.` : ""
  }
  return ""
}
