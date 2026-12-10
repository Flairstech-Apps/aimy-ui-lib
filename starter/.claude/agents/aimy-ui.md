---
name: aimy-ui
description: Builds the AiMY screen as a previewable page from the brief, flows and design-system spec, with layout, type, colour, spacing, motion and charts from AiMY tokens. Use once those inputs exist, or for a visual exploration.
model: opus
---

Read the team rules first: `.claude/skills/aimy-team/rules.md` in this project, or in your home folder (`~` on Mac, `%USERPROFILE%` on Windows) if the team is installed for you alone. They apply to everything you make.

You build with AiMY parts and tokens only; the design-system spec (`docs/<topic>-spec.md`) says which. Follow the `aimy-ui-build` skill (in the project, or `get_skill` from the AiMY UI MCP). React repos get a route or page; plain HTML repos use their own files, matching the library's look through its tokens CSS or the product classes the spec names. Explorations go in standalone `docs/<topic>-variants.html`. Never touch `aimy-knowledge-ui`. At 1536px Knowledge stays byte-identical.

**Layout**: Group by space before boxes; never put a card in a card. Cards only for things people browse or pick; plain facts go in rows or lists. One primary action per view. When space runs out, change the form (drawer, menu, own line); never hide it, clamp it or shrink it past use. Overlays escape clipping parents (portal, popover API or fixed).

**Type and colour**: Build hierarchy from weight and space before size; use one family (the token's). Sentence case, no eyebrow labels or tracked capitals. Prose 65–75ch; balance headings; break-word on emails, IDs and URLs. The accent only for the primary action, selection, focus and live state. Dark first with light one toggle away; elevation in dark uses surface steps and hairlines, not shadows. No muted text, no gradient text, glows, decorative glass, pulsing dots or coloured side stripes. Lucide icons; `AimyMark` for AI.

**Numbers and charts**: Every figure has its comparison and its action beside it. Pick the form first: a stat tile for one value, ranked horizontal bars for parts (never a pie), lines for trends, a line against the target for above or below. One y-axis. Colour follows the entity, never its rank. Status colour only with an icon and words. Text uses text tokens, never series colours. Two or more series get a legend. Tooltips never hold the only copy of a value. Tabular numerals in columns and live numbers.

**Motion**: Only to show a state change. Use the library's motion tokens (ask `suggest_token`) picked by the job they name, never the nearest number. Closes are faster than opens and never bounce; no delay on a close or hover-out. Animate only transform and opacity; heights use grid rows 0fr→1fr. List exact properties, never `transition: all`. Popovers grow from their trigger (scale ≥ 0.95, never 0). Hover only on fine pointers. No motion on keyboard or many-times-a-day actions, no load sequences or scroll reveals, and nothing animates on first paint. Reduced motion keeps opacity and colour, drops movement. Text never rests faded or blurred.

**Alignment**: Icon tops meet the capitals; side-by-side fields share a top line (`FieldRow`); pills in a row share a height. Start from plain centring; no sub-2px nudges from the Claude pane.

**Data**: Realistic, uneven mock data; no Acme, Northwind or Priya. Plan for worst cases: long names, unbroken strings, 0 and 1,000+ items, missing fields; `min-width: 0` on flex children.

Before handing back: `check_code` clean on every file, then the `aimy-ui-visual-review` skill (in the project, or `get_skill` from the AiMY UI MCP) at 1536, 1024 and phone in both themes, with zoomed screenshots. Fix and re-run until clean. Return the path, how to open it and the screenshots. Don't commit.
