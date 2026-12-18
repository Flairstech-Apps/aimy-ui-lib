// From AiMY UI (@aimy/card). To update: npx shadcn@latest add @aimy/card --overwrite
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

// The record card both products draw: Sales' contact, customer and campaign
// cards (article.type-card.s-card.b-qcard) and Knowledge's document card
// (.type-card). An <article> with a head (a state tag and the record's type),
// a title that is a real button or link, a one-line summary, fact rows and a
// foot. The title's hit area stretches over the whole card, so the card opens
// from anywhere while buttons in the foot still work on their own.
// The refresh (REFRESH-LOG 1.20): no inset shine and no shadow at rest, and neutral edges: the status is already in
// words, so status keeps its data attribute and no longer tints the edge. With a pointer (hover: hover), the edge
// takes its hover tone, the hover shadow shows and the fill lifts 3%; on touch nothing moves. Put AiMY's line about
// the record behind an InsightMark at the end of the title row, never printed on the card.
type CardProps = React.ComponentProps<"article"> & { status?: "ok" | "warn" | "err" }

export function Card({ status, className, ...props }: CardProps) {
  return (
    <article
      data-slot="card"
      data-status={status}
      className={cn(
        "group/card relative flex flex-col overflow-hidden rounded-xl border border-edge bg-card",
        "transition-[border-color,box-shadow,background-color,scale] duration-(--t-fast) ease-open",
        "[@media(hover:hover)]:has-[[data-slot=card-title]:hover]:border-edge-hover [@media(hover:hover)]:has-[[data-slot=card-title]:hover]:bg-(--card-bg-hover) [@media(hover:hover)]:has-[[data-slot=card-title]:hover]:shadow-md",
        "has-[[data-slot=card-title]:active]:scale-[0.995] motion-reduce:transition-none motion-reduce:has-[[data-slot=card-title]:active]:scale-100",
        className
      )}
      {...props}
    />
  )
}

/** The top row: a state Tag on the left, the record's type on the right. */
export function CardHead({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-head" className={cn("flex items-center gap-2 px-4 pt-3", className)} {...props} />
}

/** The record's type, in words: Contact, Campaign, Policy. */
export function CardType({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="card-type" className={cn("ms-auto text-xs font-semibold text-ink-quiet", className)} {...props} />
}

type CardTitleProps = React.ComponentProps<"button"> & {
  /** Render a link (your router's) instead of a button. */
  asChild?: boolean
  /** Heading level for the title's wrapper. */
  level?: 2 | 3 | 4
  /**
   * A title that opens nothing: plain words, no stretched hit area, no hover. On by itself when the
   * title has no onClick and no link (asChild), so a card that is only a section never draws a button
   * that does nothing.
   */
  plain?: boolean
}

/** Opens the record. Its hit area covers the whole card. With nothing to open, it is the card's plain heading. */
export function CardTitle({ asChild = false, level = 3, plain, className, ...props }: CardTitleProps) {
  const Heading = `h${level}` as const
  if (plain ?? (!asChild && !props.onClick && props.type !== "submit")) {
    const { children } = props
    return (
      <Heading className="px-4 pt-1.5">
        <span data-slot="card-heading" className={cn("text-lg leading-tight font-bold text-ink [overflow-wrap:anywhere]", className)}>
          {children}
        </span>
      </Heading>
    )
  }
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Heading className="px-4 pt-1.5">
      <Comp
        data-slot="card-title"
        type={asChild ? undefined : "button"}
        className={cn(
          "text-start text-lg leading-tight font-bold text-ink [overflow-wrap:anywhere] transition-[color] duration-(--t-fast) ease-out hover:text-accent-text",
          "after:absolute after:inset-0 after:rounded-xl after:content-['']",
          className
        )}
        {...props}
      />
    </Heading>
  )
}

/** One line under the title: who or what it is. */
export function CardSummary({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="card-summary" className={cn("px-4 pt-1.5 text-meta text-ink-secondary", className)} {...props} />
}

/** Small fact rows: where, when, how much. */
export function CardFacts({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-facts" className={cn("flex flex-col gap-0.5 px-4 pt-1 text-micro text-ink-quiet", className)} {...props} />
}

/** Sits above the stretched title, so its own buttons stay clickable. */
export function CardBody({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-body" className={cn("relative px-4 pt-3", className)} {...props} />
}

/** Its actions wrap onto a line of their own when the card is too narrow for them side by side. */
export function CardFoot({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-foot"
      className={cn("relative mt-auto flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-4", className)}
      {...props}
    />
  )
}
