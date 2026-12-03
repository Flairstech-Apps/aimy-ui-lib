"use client"

import { ArrowDown, ArrowUp, Check } from "lucide-react"
import { Formula, Formulas } from "@/components/formula"
import { HoverCard, type HoverCardAction } from "@/components/hover-card"
import { tagVariants } from "@/components/tag"
import { cn } from "@/lib/utils"

// Where a value sits against a band someone set (a salary band, an agreed range, a target window):
// the state in words and colour, which way it is off as an arrow, and how far as a share of the edge
// it passed. "↑ 5% above band", "↓ 3% below band", "✓ In band". The pill is the Tag's shape and
// size, so a column of them reads like the state tags around it. How it is worked out opens on
// hover, keyboard focus and tap (a HoverCard, which a touch screen can open and an action can sit
// in): the band, then the sum as two equations with the person's own figures.
//
//   <BandFit value={63000} min={40000} max={60000} label="Planned salary"
//     format={(n) => `€${n.toLocaleString("en")}`} />
//
// The share is the distance past the nearest edge divided by that edge: 63,000 against a top of
// 60,000 is 3,000 over, and 3,000 ÷ 60,000 is 5%. It is rounded to a whole per cent; anything over
// zero that rounds to 0 says "Under 1%". No band (either edge missing) says "No band set", never a
// guess. Below is amber and above is red by default, as the products draw it; pass tones where the
// other side is the problem, or both warn where neither is worse.

export type BandFitState = "in" | "below" | "above" | "none"

export type BandFitResult = {
  state: BandFitState
  /** How far outside, as a share of the edge it passed: 0.05 for 5%. 0 in band; null without a band or when the edge is 0. */
  share: number | null
  /** The edge it passed (the top when above, the bottom when below). */
  edge?: number
  /** How far past that edge, in the value's own unit. */
  gap?: number
}

/** Where a value sits against its band, worked out once so a table can sort or count by it. */
export function bandFit(value: number, min?: number | null, max?: number | null): BandFitResult {
  if (!Number.isFinite(value) || min == null || max == null || !Number.isFinite(min) || !Number.isFinite(max)) {
    return { state: "none", share: null }
  }
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  if (value > hi) return { state: "above", edge: hi, gap: value - hi, share: hi ? (value - hi) / Math.abs(hi) : null }
  if (value < lo) return { state: "below", edge: lo, gap: lo - value, share: lo ? (lo - value) / Math.abs(lo) : null }
  return { state: "in", share: 0 }
}

/** The share as people read it: "5%", or "Under 1%" for a small miss that would round to nothing. */
export function bandFitPercent(share: number): string {
  const pc = Math.round(share * 100)
  return pc === 0 && share > 0 ? "Under 1%" : `${pc}%`
}

type Tone = "ok" | "warn" | "err" | "info" | "neutral"

type BandFitProps = {
  value: number
  /** The band's bottom and top, as someone set them. Leave either out and it says "No band set". */
  min?: number | null
  max?: number | null
  /** Writes a value as the screen does: (n) => `€${n.toLocaleString("en")}`. */
  format?: (n: number) => string
  /** What the value is, as the screen names it: "Planned salary". Names it in the explanation. */
  label?: string
  /** Which side is the problem. Default: below warn, above err. */
  tones?: { below?: Tone; above?: Tone }
  /** What the band is called in the words: "band" ("5% above band"), or "range", "target". */
  noun?: string
  /** One thing to do about it, inside the explanation: { label: "Review the offer", onClick }. */
  action?: HoverCardAction
  className?: string
}

export function BandFit({
  value,
  min,
  max,
  format = (n) => n.toLocaleString("en"),
  label = "Value",
  tones,
  noun = "band",
  action,
  className,
}: BandFitProps) {
  const fit = bandFit(value, min, max)
  const tone: Tone =
    fit.state === "in"
      ? "ok"
      : fit.state === "below"
        ? (tones?.below ?? "warn")
        : fit.state === "above"
          ? (tones?.above ?? "err")
          : "neutral"
  const Icon = fit.state === "in" ? Check : fit.state === "below" ? ArrowDown : fit.state === "above" ? ArrowUp : null
  const side = fit.state === "above" ? "above" : "below"
  const words =
    fit.state === "none"
      ? `No ${noun} set`
      : fit.state === "in"
        ? `In ${noun}`
        : fit.share == null
          ? `${side === "above" ? "Above" : "Below"} ${noun}`
          : `${bandFitPercent(fit.share)} ${side} ${noun}`

  // The button is the 24px target; the pill inside keeps the Tag's 22px, so it matches the tags beside it.
  // The focus ring is drawn round the pill, the shape the eye sees.
  const pill = (
    <button
      type="button"
      data-slot="band-fit"
      data-state={fit.state}
      data-tone={tone}
      className={cn("group/bf inline-flex min-h-6 max-w-full cursor-default items-center align-middle outline-none", className)}
    >
      <span
        className={cn(
          tagVariants({ tone }),
          "tabular-nums group-focus-visible/bf:outline-2 group-focus-visible/bf:outline-offset-2 group-focus-visible/bf:outline-brand"
        )}
      >
        {Icon ? <Icon aria-hidden="true" strokeWidth={2} /> : null}
        <span>{words}</span>
      </span>
    </button>
  )

  if (fit.state === "none") {
    return (
      <HoverCard
        title={`No ${noun} set`}
        lines={[`${label} ${format(value)}`, `Set a ${noun} to see how it fits.`]}
        action={action}
        label={`${label}: no ${noun} set`}
      >
        {pill}
      </HoverCard>
    )
  }

  const lo = Math.min(min!, max!)
  const hi = Math.max(min!, max!)
  const range = `${cap(noun)} ${format(lo)} – ${format(hi)}`
  const edgeName = side === "above" ? `${cap(noun)} top` : `${cap(noun)} bottom`
  const gapName = side === "above" ? "Over the top" : "Under the bottom"

  return (
    <HoverCard
      title={range}
      lines={fit.state === "in" ? [`${label} ${format(value)}, inside the ${noun}`] : undefined}
      body={
        fit.state === "in" ? undefined : (
          <Formulas className="[&>*]:py-3">
            <Formula
              result={{ label: gapName, value: format(fit.gap!) }}
              parts={
                side === "above"
                  ? [{ label, value: format(value) }, "−", { label: edgeName, value: format(fit.edge!) }]
                  : [{ label: edgeName, value: format(fit.edge!) }, "−", { label, value: format(value) }]
              }
            />
            {fit.share != null ? (
              <Formula
                result={{ label: `${cap(side)} ${noun}`, value: bandFitPercent(fit.share) }}
                parts={[
                  { label: gapName, value: format(fit.gap!) },
                  "÷",
                  { label: edgeName, value: format(fit.edge!) },
                ]}
                rule="Rounded to a whole per cent."
              />
            ) : null}
          </Formulas>
        )
      }
      action={action}
      label={`${label}: ${words}`}
      className="max-w-[min(22rem,calc(100vw-1rem))]"
    >
      {pill}
    </HoverCard>
  )
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
