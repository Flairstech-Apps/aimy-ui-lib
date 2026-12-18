// Changes the library makes on top of design-system/index.html, each with
// the decision behind it. Every patch is also a fix or a question to send
// back to the design-system repo. Keep this list short and named.

// Rebuilds a Map with one key renamed in place, so token order is kept.
function rename(map, from, to) {
  if (!map.has(from)) return map
  const entries = [...map].map(([k, v]) => [k === from ? to : k, v])
  map.clear()
  for (const [k, v] of entries) map.set(k, v)
  return map
}

const px = (value) => {
  const m = /^(-?\d*\.?\d+)px$/.exec(value)
  return m ? `${Number(m[1]) / 16}rem` : value
}

export const PATCHES = [
  {
    id: "brand-hover",
    why: "dark --brand-hover referred to itself (invalid); set to Knowledge's #4a7bff",
    apply({ dark }) {
      if (dark.get("--brand-hover") === "var(--brand-hover)") dark.set("--brand-hover", "#4a7bff")
    },
  },
  {
    id: "one-accent",
    why: "one global --accent with Sales' values (Nour, 27 Oct); --qa-accent* lives on only in aimy-aliases.css",
    apply({ dark, light }) {
      for (const map of [dark, light]) {
        for (const s of ["", "-rgb", "-dim", "-glow", "-label"]) rename(map, `--qa-accent${s}`, `--accent${s}`)
      }
      dark.set("--accent-label", "#ab7ffb")
      // #a374f8, not #a06ff7: 4.7:1 on the raised card, where #a06ff7 was 4.46:1 (bench look step, 4 Dec)
      dark.set("--accent-text", "#a374f8")
      light.set("--accent-label", "var(--accent)")
      light.set("--accent-text", "#6d3bd4")
    },
  },
  {
    id: "on-brand",
    why: "new --on-brand (#fff both themes) for words and marks on brand-filled controls; Sales typed #fff directly (Nour, 28 Oct)",
    apply({ dark, light }) {
      dark.set("--on-brand", "#ffffff")
      light.set("--on-brand", "#ffffff")
    },
  },
  {
    id: "badge-ground",
    why: "Sales' --badge-ground (#d92d20, sales.css:341) for count badges: white on it reads 4.8:1, white on dark --err does not",
    apply({ dark, light }) {
      dark.set("--badge-ground", "#d92d20")
      light.set("--badge-ground", "#d92d20")
    },
  },
  {
    id: "aimy-tile",
    why: "Knowledge's .aimy-av-tile ground and edge behind the AiMY mark (aimy-ds.css:1728 and :787), as tokens so the AI avatar can use them",
    apply({ dark, light }) {
      dark.set("--aimy-tile", "linear-gradient(135deg, #3d1f6b, #1a3a6e)")
      dark.set("--aimy-tile-edge", "rgba(139,79,244,0.3)")
      light.set("--aimy-tile", "linear-gradient(135deg, #f2ecff, #e6efff)")
      light.set("--aimy-tile-edge", "rgba(110,70,220,0.28)")
    },
  },
  {
    id: "product-inks",
    why: "Sales and Knowledge both set --ink-secondary to d200 and --ink-rule to d600, and add --ink-quiet, --ink-faint, --ink-action; where both products agree, they win",
    apply({ dark, light }) {
      for (const map of [dark, light]) {
        map.set("--ink-secondary", "var(--d200)")
        map.set("--ink-rule", "var(--d600)")
      }
      dark.set("--ink-quiet", "var(--d300)")
      dark.set("--ink-faint", "var(--d400)")
      dark.set("--ink-action", "var(--accent-text)")
    },
  },
  {
    id: "product-leading",
    why: "Sales and Knowledge both set line heights to 1.25 / 1.5 / 1.6 (tight / base / relaxed); where both products agree, they win",
    apply({ dark }) {
      dark.set("--lh-tight", "1.25")
      dark.set("--lh-base", "1.5")
      dark.set("--lh-relaxed", "1.6")
    },
  },
  {
    id: "motion-moves-out",
    why: "durations, curves and lifts move to motion.css, which follows transitions.dev (PLAN.md 7a)",
    apply({ dark, light }) {
      for (const map of [dark, light]) {
        for (const k of [
          "--t-fast",
          "--t-base",
          "--t-slow",
          "--t-press",
          "--ease-out",
          "--ease-spring",
          "--transition-fast",
          "--transition-base",
          "--motion-hover-lift-sm",
          "--motion-hover-lift-md",
        ])
          map.delete(k)
      }
    },
  },
  {
    id: "rem",
    why: "sizes in rem so apps can scale them (decision 9); same values at a 16px root",
    apply({ dark, light }) {
      for (const map of [dark, light]) {
        for (const [k, v] of map) {
          if (/^--(r-(xs|sm|md|lg|xl|2xl)|sp-\d+|fs-[a-z0-9]+|topbar-height|sidebar-width)$/.test(k)) map.set(k, px(v))
        }
      }
    },
  },
  {
    id: "safe-areas",
    why: "the phone's own bars never cover the app (Nour, 11 Nov; Sales ead3a9e, Knowledge d3e44a2): --safe-* name the status bar, home indicator and landscape notch (0 on a laptop), and the top bar grows by the status bar so everything hung off it follows",
    apply({ dark }) {
      dark.set("--safe-top", "env(safe-area-inset-top, 0px)")
      dark.set("--safe-bottom", "env(safe-area-inset-bottom, 0px)")
      dark.set("--safe-left", "env(safe-area-inset-left, 0px)")
      dark.set("--safe-right", "env(safe-area-inset-right, 0px)")
      dark.set("--topbar-height", "calc(3.75rem + var(--safe-top))")
    },
  },
  {
    id: "ambient",
    why: "the wash Sales and Knowledge draw behind the app (QA my-profile.html, Sales sales.css 1056-1090, Knowledge knowledge.css 2064-2105): --grad-ellipse-* re-centred at center with the products' own stops, and the dark ground they are calibrated on (#171a1c, QA's); --grad-ellipse-* stay as the design system tunes them for its docs column",
    apply({ dark, light }) {
      dark.set("--ambient-1", "radial-gradient(ellipse at center, rgba(0,102,255,0.18) 0%, rgba(97,173,241,0.1) 28%, transparent 60%)")
      dark.set("--ambient-2", "radial-gradient(ellipse at center, rgba(111,223,226,0.1) 0%, rgba(139,79,244,0.07) 38%, transparent 60%)")
      dark.set("--ambient-body", "#171a1c")
      light.set("--ambient-1", "radial-gradient(ellipse at center, rgba(0,102,255,0.07) 0%, rgba(97,173,241,0.04) 28%, transparent 60%)")
      light.set("--ambient-2", "radial-gradient(ellipse at center, rgba(111,223,226,0.05) 0%, rgba(139,79,244,0.035) 38%, transparent 60%)")
      light.set("--ambient-body", light.get("--body-bg"))
    },
  },
  {
    id: "light-elevated",
    why: "light read flat next to dark (Nour, 20 Nov): the slate ground #eef1f6 greyed every white surface, the brand blue sat a step duller than dark's, the status inks had browned (warn #6b4500), the 14% status grounds read as candy, and the light and glow that make dark feel premium were near zero. Every ink here stays AA on the new ground, on white and on its own 10% ground",
    apply({ light }) {
      // A cleaner ground with half the blue cast: slate under violet and blue light turned it
      // lilac-grey. White cards still lift off it with their edge and shadow. The grey steps
      // move with it, keeping their order and their distance from white.
      light.set("--body-bg", "#f4f5f8")
      light.set("--ambient-body", "#f4f5f8")
      light.set("--d950", "#e7eaef")
      light.set("--d900", "#eff1f5")
      light.set("--d800", "#f4f6f9")
      light.set("--d750", "#e9ecf1")
      light.set("--d700", "#d3d9e1")
      light.set("--surface-sunken", "#f4f6f9")
      // Brand: the same hue as dark's #3369ff, as vivid as white text on it allows (5.9:1).
      light.set("--brand", "#1f55ea")
      light.set("--brand-rgb", "31,85,234")
      light.set("--brand-hover", "#1a49cf")
      light.set("--brand-dim", "rgba(31,85,234,0.10)")
      light.set("--brand-glow", "rgba(31,85,234,0.18)")
      light.set("--text-link", "#1f55ea")
      // AI: brand blue into a clear sky blue (dark's ends at cyan); the old teal end went murky.
      light.set("--ai", "linear-gradient(104deg, #1f55ea 0%, #2563eb 47%, #0a78b0 100%)")
      // Status inks with their colour back: green, amber and red, not forest, brown and wine.
      light.set("--ok-text", "#05764a")
      light.set("--warn-text", "#985600")
      light.set("--err-text", "#bb1a30")
      // The amber fill (bars, arcs, dots; never words, which take --warn-text) as amber, not brown.
      // 3.8:1 on white and 3.5:1 on the ground, past the 3:1 a shape needs.
      light.set("--warn", "#c76a00")
      light.set("--warn-rgb", "199,106,0")
      // Status grounds: a tint, not a fill, and solid: a see-through amber or red over the cool
      // grey ground turned beige and dusty pink, so each is its 10% tint already laid on white
      // and looks the same on the page, a card or a row.
      light.set("--ok-bg", "#e8f7f0")
      light.set("--warn-bg", "#fef4e6")
      light.set("--err-bg", "#feeceb")
      light.set("--info-bg", "#e7f6fd")
      light.set("--cyan-bg", "#e7f4f4")
      // The light behind the app, strong enough to be seen on a light ground.
      light.set("--ambient-1", "radial-gradient(ellipse at center, rgba(0,102,255,0.11) 0%, rgba(97,173,241,0.065) 28%, transparent 60%)")
      light.set("--ambient-2", "radial-gradient(ellipse at center, rgba(111,223,226,0.09) 0%, rgba(139,79,244,0.06) 38%, transparent 60%)")
      light.set("--grad-ellipse-1", "radial-gradient(ellipse at 30% 50%, rgba(0,82,212,0.11) 0%, rgba(97,173,241,0.07) 28%, transparent 60%)")
      light.set("--grad-ellipse-2", "radial-gradient(ellipse at 75% 70%, rgba(10,115,130,0.08) 0%, rgba(115,49,224,0.06) 38%, transparent 60%)")
    },
  },
  {
    id: "refresh-identity",
    why: "the visual-identity refresh's foundations (Nour, 14 to 18 Dec; aimy-refresh-review/REFRESH-LOG.md 1.1 to 1.5): two blues (dark #3b68e8, light #305edb), links in a link blue and violet only for AiMY, no muted ink (every muted, faint and quiet ink is the secondary ink), no pure white (near-white #f7f9fc surfaces, #f5f7fb ink), a darker dark card, a subtly warm light page, lighter edges, control and field edges as tokens, layered shadows (a faint contact shadow plus a wide pale blur) and the shape tokens (8px acts, 12px menus, round is a place or AiMY)",
    apply({ dark, light }) {
      // Grounds and surfaces. Dark card #161f2d: #192231 read too light, #141c2a too dark (17 Dec).
      dark.set("--body-bg", "#0b101a")
      for (const k of ["--card-bg", "--card-bg-raised", "--panel-bg"]) dark.set(k, "#161f2d")
      dark.set("--glass-bg", "rgba(22,31,45,0.92)")
      dark.set("--glass-strong", "rgba(22,31,45,0.95)")
      dark.set("--glass-soft", "rgba(22,31,45,0.70)")
      // Light: a page only subtly warm (#faf8f5 was too warm), and near-white for everything that reads white.
      light.set("--body-bg", "#f9f9f7")
      for (const k of ["--card-bg", "--card-bg-raised", "--surface-deep", "--surface-float", "--d850"]) light.set(k, "#f7f9fc")
      light.set("--panel-bg", "rgba(247,249,252,0.96)")
      light.set("--glass-bg", "rgba(247,249,252,0.92)")
      light.set("--glass-strong", "rgba(247,249,252,0.94)")
      light.set("--glass-soft", "rgba(247,249,252,0.72)")
      light.set("--topbar-bg", "rgba(247,249,252,0.85)")
      light.set("--panel-veil", "rgba(247,249,252,0.92)")
      for (const map of [dark, light]) {
        map.set("--white-surface", "#f7f9fc")
        map.set("--white-ink", "#f5f7fb")
        map.set("--on-brand", "var(--white-ink)")
      }
      light.set("--text-on-status", "var(--white-ink)") // dark keeps its dark ink on the light status fills

      // Inks. No muted ink: every muted, faint and quiet ink is the secondary ink. Placeholders keep theirs.
      dark.set("--d50", "#f2f5ff")
      dark.set("--text-strong", "#f2f5ff")
      dark.set("--d100", "#e3e8f4")
      dark.set("--text-primary", "#e3e8f4")
      light.set("--d50", "#192137")
      light.set("--text-strong", "#192137")
      light.set("--d100", "#232c44")
      light.set("--text-primary", "#232c44")
      for (const [map, ink] of [[dark, "#c6cfe1"], [light, "#404b62"]]) {
        for (const k of ["--d200", "--d300", "--d400", "--text-secondary", "--text-subtext", "--text-muted", "--text-caption"]) map.set(k, ink)
        map.set("--ink-secondary", "var(--d200)")
        for (const k of ["--ink-muted", "--ink-faint", "--ink-quiet"]) map.set(k, "var(--ink-secondary)")
      }

      // Two blues: one blue for both themes was too dull in dark (2.85:1 on a dark card).
      dark.set("--brand", "#3b68e8")
      dark.set("--brand-rgb", "59,104,232")
      dark.set("--brand-hover", "#305edb")
      dark.set("--brand-dim", "rgba(59,104,232,0.15)")
      dark.set("--brand-glow", "rgba(59,104,232,0.25)")
      dark.set("--card-border-focus", "rgba(59,104,232,0.45)")
      light.set("--brand", "#305edb")
      light.set("--brand-rgb", "48,94,219")
      light.set("--brand-hover", "#244fc2")
      light.set("--brand-dim", "rgba(48,94,219,0.10)")
      light.set("--brand-glow", "rgba(48,94,219,0.18)")
      light.set("--card-border-focus", "rgba(48,94,219,0.45)")

      // Links take the link blue, never violet; info and AiMY's own words share it.
      for (const [map, ink, rgb, soft, bg, edge] of [
        [dark, "#91b6ff", "145,182,255", "#b9cfff", "rgba(145,182,255,0.10)", "rgba(145,182,255,0.28)"],
        [light, "#255bd6", "37,91,214", "#4a78e0", "rgba(37,91,214,0.08)", "rgba(37,91,214,0.24)"],
      ]) {
        for (const k of ["--text-link", "--info", "--info-text", "--ai-ink"]) map.set(k, ink)
        map.set("--ink-action", "var(--text-link)")
        map.set("--info-rgb", rgb)
        map.set("--ai-ink-rgb", rgb)
        map.set("--ai-ink-soft", soft)
        map.set("--info-bg", bg)
        map.set("--info-border", edge)
      }
      // Violet is AiMY's: its words a little lighter in dark, a little deeper in light.
      dark.set("--accent-text", "#c4a6ff")
      dark.set("--accent-label", "#c4a6ff")
      light.set("--accent-text", "#6640ca")
      light.set("--accent-label", "#6640ca")
      // Light state words (the refresh's; Sales' light warn tag keeps its own #985600 in the product).
      light.set("--ok-text", "#066640")
      light.set("--warn-text", "#6b4500")
      light.set("--err-text", "#a81029")

      // Edges: lighter cards, and the control, field and hover edges and the hairline as tokens.
      // Field edges stay under 3:1 by Nour's choice; they firm up under prefers-contrast: more (base.css).
      for (const [map, c] of [[dark, "173,196,250"], [light, "37,55,92"]]) {
        map.set("--card-border", `rgba(${c},${map === dark ? "0.10" : "0.09"})`)
        map.set("--card-border-hover", `rgba(${c},0.18)`)
        map.set("--control-border", `rgba(${c},0.14)`)
        map.set("--field-border", `rgba(${c},0.20)`)
        map.set("--control-border-hover", `rgba(${c},0.32)`)
        map.set("--hairline", `rgba(${c},${map === dark ? "0.06" : "0.07"})`)
      }

      // Shadows: a faint contact shadow plus a wide pale blur, never one tight dark drop. --shadow-pop
      // is for what floats (menus, panels, peek, composer, toasts); --shadow-md is a card's hover.
      const pop = (a, b, c) => `0 1px 2px rgba(${c},${a}), 0 8px 24px -${b[0]}px rgba(${c},${b[1]}), 0 24px 48px -${b[2]}px rgba(${c},${b[1]})`
      dark.set("--shadow-sm", "0 1px 2px rgba(0,0,0,0.12)")
      dark.set("--shadow-md", "0 1px 2px rgba(0,0,0,0.10), 0 10px 28px -12px rgba(0,0,0,0.32)")
      dark.set("--shadow-pop", pop("0.12", [8, "0.22", 16], "0,0,0"))
      dark.set("--shadow-lg", "var(--shadow-pop)")
      dark.set("--shadow-xl", "0 1px 2px rgba(0,0,0,0.12), 0 16px 40px -12px rgba(0,0,0,0.30), 0 40px 80px -24px rgba(0,0,0,0.30)")
      light.set("--shadow-sm", "0 1px 2px rgba(25,33,55,0.04)")
      light.set("--shadow-md", "0 1px 2px rgba(25,33,55,0.04), 0 10px 28px -14px rgba(25,33,55,0.12)")
      light.set("--shadow-pop", pop("0.04", [10, "0.10", 20], "25,33,55"))
      light.set("--shadow-lg", "var(--shadow-pop)")
      light.set("--shadow-xl", "0 1px 2px rgba(25,33,55,0.04), 0 16px 40px -14px rgba(25,33,55,0.12), 0 40px 80px -28px rgba(25,33,55,0.12)")

      // The secondary action's ground (16 Dec): an ink tint that shows on any surface, the page, a card or a panel.
      dark.set("--secondary-bg", "rgba(242,245,255,0.07)")
      dark.set("--secondary-bg-hover", "rgba(242,245,255,0.11)")
      light.set("--secondary-bg", "rgba(25,33,55,0.05)")
      light.set("--secondary-bg-hover", "rgba(25,33,55,0.085)")

      // The selected view tab and an "on" toggle (16 Dec): a 12% brand ground in dark; in light a 4.5% ink ground,
      // which read cleaner than blue on the pale surfaces.
      dark.set("--selected-bg", "rgba(59,104,232,0.12)")
      light.set("--selected-bg", "rgba(16,24,40,0.045)")

      // A card under a pointer lifts its fill 3% (the refresh, 1.20): toward near-white in dark, toward ink in light.
      dark.set("--card-bg-hover", "color-mix(in srgb, var(--white-surface) 3%, var(--card-bg))")
      light.set("--card-bg-hover", "color-mix(in srgb, rgb(16,24,40) 3%, var(--card-bg))")
      // AiMY's round chip behind its mark (1.20b): AiMY's two colours, a faint ring, stronger on hover and while open.
      dark.set("--aimy-chip", "linear-gradient(135deg, rgba(140,79,244,0.16), rgba(6,102,255,0.16))")
      dark.set("--aimy-chip-hover", "linear-gradient(135deg, rgba(140,79,244,0.26), rgba(6,102,255,0.26))")
      dark.set("--aimy-chip-edge", "rgba(105,84,246,0.28)")
      dark.set("--aimy-chip-edge-hover", "rgba(105,84,246,0.45)")
      light.set("--aimy-chip", "linear-gradient(135deg, rgba(140,79,244,0.10), rgba(6,102,255,0.10))")
      light.set("--aimy-chip-hover", "linear-gradient(135deg, rgba(140,79,244,0.18), rgba(6,102,255,0.18))")
      light.set("--aimy-chip-edge", "rgba(105,84,246,0.22)")
      light.set("--aimy-chip-edge-hover", "rgba(105,84,246,0.36)")

      // A selected nav row (1.23): a flat step lighter in dark, a 10% brand tint on the near-white in light.
      dark.set("--nav-selected", "#243048")
      light.set("--nav-selected", "rgba(48,94,219,0.10)")

      // The ground the lights sit on is the page itself now (1.8): the six lights are calibrated on it.
      dark.set("--ambient-body", "#0b101a")
      light.set("--ambient-body", "#f9f9f7")

      // AiMY's own act (1.2): the voice and send button, flat violet with no shadow or lift.
      for (const map of [dark, light]) {
        map.set("--aimy-act", "#6740cc")
        map.set("--aimy-act-hover", "#5b37b8")
        map.set("--aimy-act-rgb", "103,64,204")
      }

      // Shapes mean something: 8px is what you do, 12px a menu or panel, 16px a big surface, round a place or AiMY.
      dark.set("--r-action", "var(--r-md)")
      dark.set("--r-menu", "var(--r-xl)")
      dark.set("--r-surface", "var(--r-2xl)")
      dark.set("--r-place", "var(--r-pill)")
    },
  },
]
