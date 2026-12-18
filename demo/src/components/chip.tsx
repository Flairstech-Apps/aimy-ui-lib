// From AiMY UI (@aimy/chip). To update: npx shadcn@latest add @aimy/chip --overwrite
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

// Sales' .chip (the filter cuts in bdr.js): a control, so it has an edge.
// 12px, 500, 28px tall, a pill. Selected takes the accent; the words stay
// readable in both states (no faded text for the unselected ones).
// A chip is a toggle: it reports its state with aria-pressed.
type ChipProps = Omit<React.ComponentProps<"button">, "onClick"> & {
  selected?: boolean
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  /** Shows a remove control after the label. */
  onRemove?: () => void
  /** Name used for the remove control, e.g. the filter's label. */
  removeLabel?: string
}

export function Chip({ className, selected = false, onRemove, removeLabel, children, type, ...props }: ChipProps) {
  const chip = (
    <button
      data-slot="chip"
      type={type ?? "button"}
      aria-pressed={selected}
      className={cn(
        "inline-flex min-h-7 max-w-full shrink-0 items-center gap-1.5 rounded-pill border px-3.5 text-2xs leading-4 font-semibold whitespace-nowrap",
        "transition-[background-color,border-color,color,scale] duration-(--t-fast) ease-out",
        "active:scale-(--press-scale) active:duration-(--t-press) motion-reduce:transition-none motion-reduce:active:scale-100",
        "[&_svg]:size-3 [&_svg]:shrink-0",
        // A filter chip stays a capsule (the refresh, REFRESH-LOG 1.21): the card edge on no fill in the secondary ink;
        // selected is the brand's, a 45% brand edge, a 10% brand ground and link-blue words. Never violet, AiMY's.
        selected
          ? "border-[color-mix(in_srgb,var(--brand)_45%,transparent)] bg-brand-dim text-link"
          : "border-edge bg-transparent text-ink-secondary hover:border-edge-hover hover:text-ink",
        // Beside its remove control it may shrink, so the × always stays on screen.
        // Room at the end for the remove control, which sits inside the pill.
        onRemove && "min-w-0 shrink pe-8",
        className
      )}
      title={typeof children === "string" ? children : undefined}
      {...props}
    >
      {typeof children === "string" ? <span className="min-w-0 truncate">{children}</span> : children}
    </button>
  )
  if (!onRemove) return chip
  return (
    // The × sits inside the pill's end: its own button (no button inside a button), placed over the
    // room the chip leaves for it, in the chip's ink.
    <span data-slot="chip-group" className="relative inline-flex max-w-full min-w-0 items-center">
      {chip}
      <button
        type="button"
        data-slot="chip-remove"
        onClick={onRemove}
        aria-label={`Remove ${removeLabel ?? (typeof children === "string" ? children : "filter")}`}
        className={cn(
          "absolute end-1 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-pill transition-[background-color,color] duration-(--t-fast) ease-out hover:bg-w07",
          selected ? "text-link" : "text-ink-secondary hover:text-ink"
        )}
      >
        <X aria-hidden="true" strokeWidth={2} className="size-3" />
      </button>
    </span>
  )
}
