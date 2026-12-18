"use client"

import { AimyMark } from "@/components/aimy-mark"
import { HoverCard, type HoverCardAction } from "@/components/hover-card"
import { cn } from "@/lib/utils"

// AiMY's line about a record, behind AiMY's mark (the visual-identity refresh, Nour 17 Dec: "hide aimy insights on
// the cards behind an aimy icon that reveals the insight on hover", "goal is to make things cleaner";
// aimy-refresh-review/REFRESH-LOG.md 1.20b). The sentence AiMY writes on a card is no longer printed there: in its
// place is AiMY's mark, a 28px round chip in AiMY's two colours (round is AiMY's shape), named "What AiMY noticed".
// Pointing at it, reaching it with the keyboard or tapping it shows the line; leaving, Escape, a second tap or a tap
// elsewhere puts it away (HoverCard's behaviour). A tap on the mark never opens the card under it.
//
// Keep the action the line explains on the card, beside its figure: the line moves behind the mark, the lever stays.
//
//   <CardHead>… <InsightMark>Retail at 40 staff, and this campaign sells QA and testing.</InsightMark></CardHead>
type InsightMarkProps = {
  /** AiMY's line. Bold is kept. */
  children: React.ReactNode
  /** The mark's name for screen readers and the card's label. */
  label?: string
  /** One action the line leads to, if any; the card's own action stays on the card. */
  action?: HoverCardAction
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  className?: string
}

export function InsightMark({
  children,
  label = "What AiMY noticed",
  action,
  side = "bottom",
  align = "end",
  className,
}: InsightMarkProps) {
  return (
    <HoverCard
      label={label}
      side={side}
      align={align}
      action={action}
      body={
        <div className="text-xs leading-snug text-ink [&_b]:font-semibold [&_strong]:font-semibold">{children}</div>
      }
    >
      <button
        type="button"
        data-slot="insight-mark"
        aria-label={label}
        // A press on the mark is the mark's own: it never reaches a card's stretched title underneath.
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative z-[1] grid size-7 shrink-0 place-items-center rounded-place bg-(image:--aimy-chip) shadow-[inset_0_0_0_1px_var(--aimy-chip-edge)]",
          "transition-[background-image,box-shadow] duration-(--t-fast) ease-open motion-reduce:transition-none",
          "hover:bg-(image:--aimy-chip-hover) hover:shadow-[inset_0_0_0_1px_var(--aimy-chip-edge-hover)]",
          "aria-expanded:bg-(image:--aimy-chip-hover) aria-expanded:shadow-[inset_0_0_0_1px_var(--aimy-chip-edge-hover)]",
          className
        )}
      >
        <AimyMark title="" className="h-4 w-3.5" />
      </button>
    </HoverCard>
  )
}
