#!/usr/bin/env node
// AiMY's tokens as Design Tokens (DTCG 2025.10), generated from the CSS the library actually ships, never by
// hand: the Tailwind v4 @theme map (package/tokens/theme.css) says which tokens exist and their classes, and
// the token sheets (aimy.css, motion.css …) give their values in the dark theme (the default) and the light
// one. Each token carries what agents need under $extensions["com.aimy"]: its CSS variable, its Tailwind
// classes and what it is for (text, surface, border, icon), so a lint message or suggest_token can name the
// replacement for a raw value.
//
//   import { buildTokens } from "./tokens-dtcg.mjs"   (scripts/agent-files.mjs writes the files)
//
// Writes, through agent-files: public/tokens/aimy.tokens.json (dark), public/tokens/aimy.light.tokens.json
// (what light changes), public/tokens/aimy.resolver.json (the theme modifier), and the compact index the
// server's suggest_token reads (public/agents/tokens.json).

import { readFileSync } from "node:fs"
import path from "node:path"

const TOK = path.resolve(import.meta.dirname, "../package/tokens")
const read = (f) => readFileSync(path.join(TOK, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "")

/** The custom properties declared in each theme's block of the token sheets. */
function declarations() {
  const dark = {}
  const light = {}
  const sheets = [...read("index.css").matchAll(/@import\s+"\.\/([^"]+\.css)"/g)].map((m) => m[1])
  for (const sheet of sheets) {
    const css = read(sheet)
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel = m[1].trim()
      const target = /\[data-theme="light"\]/.test(sel) && !/:root/.test(sel) ? light : /^(?::root|html)(?:\s*,\s*\[data-theme="dark"\])?$/.test(sel) || /^\[data-theme="dark"\]$/.test(sel) ? dark : null
      if (!target) continue
      for (const d of m[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) target[d[1]] = d[2].trim()
    }
  }
  return { dark, light }
}

/** A value with its var() references followed through the theme's declarations (and dark's, for light). */
function resolve(value, own, base, depth = 0) {
  if (depth > 12) return value
  return value.replace(/var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)/g, (all, name, fallback) => {
    const v = own[name] ?? base[name] ?? fallback
    return v === undefined ? all : resolve(v, own, base, depth + 1)
  })
}

const hex2 = (n) => Math.round(n * 255).toString(16).padStart(2, "0")
/** A CSS colour as DTCG's colour value, or null when it isn't a plain colour (a gradient, a mix). */
export function colourValue(css) {
  const v = css.trim().toLowerCase()
  let m = /^#([0-9a-f]{3,8})$/.exec(v)
  if (m) {
    let h = m[1]
    if (h.length <= 4) h = [...h].map((c) => c + c).join("")
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    const alpha = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1
    return { colorSpace: "srgb", components: [r, g, b].map((x) => Number(x.toFixed(4))), ...(alpha < 1 ? { alpha: Number(alpha.toFixed(3)) } : {}), hex: `#${h.slice(0, 6)}` }
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(v)
  if (m) {
    const [r, g, b] = [m[1], m[2], m[3]].map((x) => Number(x) / 255)
    const alpha = m[4] === undefined ? 1 : m[4].endsWith("%") ? Number(m[4].slice(0, -1)) / 100 : Number(m[4])
    return { colorSpace: "srgb", components: [r, g, b].map((x) => Number(x.toFixed(4))), ...(alpha < 1 ? { alpha: Number(alpha.toFixed(3)) } : {}), hex: `#${hex2(r)}${hex2(g)}${hex2(b)}` }
  }
  if (v === "transparent") return { colorSpace: "srgb", components: [0, 0, 0], alpha: 0, hex: "#000000" }
  return null
}

/** A length as DTCG's dimension (px or rem), or null. */
function dimension(css) {
  const m = /^(-?[\d.]+)(px|rem)$/.exec(css.trim())
  return m ? { value: Number(m[1]), unit: m[2] } : null
}
/** A time as DTCG's duration (ms), or null. */
function duration(css) {
  const m = /^([\d.]+)(ms|s)$/.exec(css.trim())
  return m ? { value: m[2] === "s" ? Number(m[1]) * 1000 : Number(m[1]), unit: "ms" } : null
}

/** What a colour token is for, from its name: words, grounds, edges or glyphs. */
function purpose(name) {
  // ink-faint and ink-rule are for hairlines and glyphs, never words (the faint-text rule).
  if (/^ink-(faint|rule)$/.test(name)) return ["icon", "border"]
  if (/(^|-)ink|text|link|^on-|placeholder/.test(name)) return ["text", "icon"]
  if (/edge|hairline|line|border|ring/.test(name)) return ["border"]
  if (/bg$|-bg-|body|card|raised|panel|deep|float|sunken|glass|topbar|veil|well|scrim|code|dim|badge|wash/.test(name)) return ["surface"]
  return ["text", "surface", "border", "icon"]
}

/** The Tailwind utilities a theme key makes, by its namespace. */
const CLASSES = {
  color: (n) => [`bg-${n}`, `text-${n}`, `border-${n}`],
  radius: (n) => [`rounded-${n}`],
  text: (n) => [`text-${n}`],
  "font-weight": (n) => [`font-${n}`],
  font: (n) => [`font-${n}`],
  ease: (n) => [`ease-${n}`],
}

export function buildTokens() {
  const { dark, light } = declarations()
  const theme = read("theme.css")
  // A colour kept out of the theme map so its name can't clash with a size (the page ground: text-body is the
  // body type size) is a pair of @utility rules instead; it is still a token.
  const utilityColours = [...theme.matchAll(/@utility bg-([\w-]+)\s*\{\s*background-color:\s*([^;]+);/g)].map(([, n, v]) => `--color-${n}: ${v};`)
  const body = utilityColours.join("\n") + "\n" + (theme.match(/@theme inline\s*\{([\s\S]*?)\n\}/)?.[1] ?? "")
  const tokens = { $schema: "https://www.designtokens.org/schemas/2025.10/format.json", color: {}, radius: {}, "font-size": {}, "font-weight": {}, "font-family": {}, duration: {} }
  const lightTokens = { color: {} }
  const index = []
  for (const m of body.matchAll(/(--([a-z]+(?:-weight)?)-([\w-]+))\s*:\s*([^;]+);/g)) {
    const [, , ns, name, raw] = m
    if (raw.trim() === "initial" || name.includes("*")) continue
    const cssVar = /^var\((--[\w-]+)\)$/.exec(raw.trim())?.[1]
    const dv = resolve(raw.trim(), dark, dark)
    const ext = (extra = {}) => ({ "com.aimy": { ...(cssVar ? { cssVar } : {}), classes: (CLASSES[ns] ?? (() => []))(name), ...extra } })
    if (ns === "color") {
      const value = colourValue(dv)
      if (!value) continue
      const lv = cssVar ? resolve(light[cssVar] ?? `var(${cssVar})`, light, dark) : dv
      const lightValue = colourValue(lv)
      const forWhat = purpose(name)
      // Its classes follow what it is for: a text token is text-*, a ground is bg-*, an edge is border-*.
      const classes = [...new Set(forWhat.map((p) => (p === "surface" ? `bg-${name}` : p === "border" ? `border-${name}` : `text-${name}`)))]
      tokens.color[name] = { $type: "color", $value: value, $extensions: { "com.aimy": { ...(cssVar ? { cssVar } : {}), classes, for: forWhat } } }
      if (lightValue && lightValue.hex !== value.hex) lightTokens.color[name] = { $type: "color", $value: lightValue }
      index.push({ name, kind: "color", cssVar: cssVar ?? `--color-${name}`, classes, for: forWhat, ...(/^[dw]\d+$/.test(name) ? { palette: true } : {}), dark: value.hex, light: (lightValue ?? value).hex, alpha: value.alpha ?? 1 })
    } else if (ns === "radius") {
      const value = dimension(dv)
      if (value) {
        tokens.radius[name] = { $type: "dimension", $value: value, $extensions: ext() }
        index.push({ name, kind: "radius", cssVar, classes: CLASSES.radius(name), px: value.unit === "rem" ? value.value * 16 : value.value })
      }
    } else if (ns === "text" && !name.includes("--")) {
      const value = dimension(dv)
      if (value) tokens["font-size"][name] = { $type: "dimension", $value: value, $extensions: ext() }
    } else if (ns === "font-weight") {
      const n = Number(dv)
      if (Number.isFinite(n)) tokens["font-weight"][name] = { $type: "fontWeight", $value: n, $extensions: ext() }
    } else if (ns === "font") {
      tokens["font-family"][name] = { $type: "fontFamily", $value: dv.split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")), $extensions: ext() }
    }
  }
  // Motion: the duration tokens (--t-*) the motion rule names.
  for (const [k, v] of Object.entries(dark)) {
    const m = /^--t-([\w-]+)$/.exec(k)
    const value = m && duration(resolve(v, dark, dark))
    if (value) tokens.duration[m[1]] = { $type: "duration", $value: value, $extensions: { "com.aimy": { cssVar: k, classes: [`duration-(--t-${m[1]})`] } } }
  }
  // Spacing: the steps on the 4px scale the doctrine allows.
  tokens.spacing = {}
  for (const step of ["0", "px", "0.5", "1", "1.5", "2", "2.5", "3", "3.5", "4", "5", "6", "8", "10", "12", "15"]) {
    const px = step === "px" ? 1 : Number(step) * 4
    tokens.spacing[step.replace(".", "-")] = { $type: "dimension", $value: { value: px, unit: "px" }, $extensions: { "com.aimy": { classes: [`p-${step}`, `m-${step}`, `gap-${step}`] } } }
    index.push({ name: step, kind: "space", px })
  }
  const resolver = {
    $schema: "https://www.designtokens.org/schemas/2025.10/resolver.json",
    name: "AiMY UI",
    version: "2025.10",
    description: "AiMY's tokens: dark is the default; the theme modifier's light context applies what the light theme changes.",
    sets: { base: { sources: [{ $ref: "aimy.tokens.json" }] } },
    modifiers: { theme: { contexts: { dark: [], light: [{ $ref: "aimy.light.tokens.json" }] }, default: "dark" } },
    resolutionOrder: [{ $ref: "#/sets/base" }, { $ref: "#/modifiers/theme" }],
  }
  return { tokens, light: lightTokens, resolver, index }
}
