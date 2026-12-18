// From AiMY UI (@aimy/tag). To update: npx shadcn@latest add @aimy/tag --overwrite
import { cva, type VariantProps } from "class-variance-authority"
import { CircleX, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

// A status (the visual-identity refresh, Nour 15 Dec; aimy-refresh-review/REFRESH-LOG.md 1.12): a 7px dot and
// plain words in the primary ink. No capsule, no fill, no edge, no side padding; the height is the old tag's,
// 22px. Warn and error words keep their own ink, at 600, and those states, which need someone, show a 13px
// Lucide mark in their colour instead of the dot ("Dots and icons", Nour's default). A tag that brings its own
// icon keeps it, coloured, and gets no dot. Neutral is a hollow ring. The name of a state, in sentence case.
const tagVariants = cva(
  "inline-flex min-h-[1.375rem] max-w-full items-center gap-1.5 py-0.5 align-middle text-2xs leading-4 font-semibold whitespace-nowrap text-ink [&_svg]:size-[0.8125rem] [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        neutral: "[&_svg]:text-ink-secondary",
        ok: "[&_svg]:text-ok",
        warn: "font-bold text-warn-text [&_svg]:text-warn",
        err: "font-bold text-err-text [&_svg]:text-err",
        info: "[&_svg]:text-info",
        ai: "[&_svg]:text-accent",
        accent: "[&_svg]:text-accent",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
)

type Tone = NonNullable<VariantProps<typeof tagVariants>["tone"]>

const dot: Record<Exclude<Tone, "warn" | "err">, string> = {
  neutral: "shadow-[inset_0_0_0_1.5px_var(--ink-secondary)]",
  ok: "bg-ok",
  info: "bg-info",
  ai: "bg-accent",
  accent: "bg-accent",
}

// The tag's own mark goes when the words come with an icon of their own.
const ownIcon =
  "[&:has(>svg:not([data-slot=tag-mark]))>[data-slot=tag-mark]]:hidden [&:has(>svg:not([data-slot=tag-mark]))>[data-slot=tag-dot]]:hidden"

type TagProps = React.ComponentProps<"span"> & VariantProps<typeof tagVariants>

export function Tag({ className, tone, children, ...props }: TagProps) {
  const t: Tone = tone ?? "neutral"
  // Words that don't fit the room end in an ellipsis, with the whole label on hover.
  const text = typeof children === "string" ? children : undefined
  const mark =
    t === "warn" ? (
      <TriangleAlert data-slot="tag-mark" aria-hidden="true" strokeWidth={2} />
    ) : t === "err" ? (
      <CircleX data-slot="tag-mark" aria-hidden="true" strokeWidth={2} />
    ) : (
      <span data-slot="tag-dot" aria-hidden="true" className={cn("size-[0.4375rem] shrink-0 rounded-pill", dot[t])} />
    )
  return (
    <span data-slot="tag" data-tone={t} title={text} className={cn(tagVariants({ tone }), ownIcon, className)} {...props}>
      {mark}
      {text !== undefined ? <span className="min-w-0 truncate">{text}</span> : children}
    </span>
  )
}

export { tagVariants }
