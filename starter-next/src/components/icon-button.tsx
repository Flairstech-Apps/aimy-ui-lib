// From AiMY UI (@aimy/icon-button). To update: npx shadcn@latest add @aimy/icon-button --overwrite
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// Knowledge and the design system's .icon-btn: a square control on the raised
// surface with an edge; hover lifts the edge and turns the glyph to the accent.
// The toolbar form (.toolbar .icon-btn) drops the box until hovered, and an
// on state takes the accent tint. An icon alone needs a name, so `label` is
// required: it becomes the accessible name and the tooltip.
// The refresh (REFRESH-LOG 1.10 and 1.21): 8px corners, the control edge, and no violet, which is AiMY's: hover
// turns the glyph to the primary ink; pressed is the selected look, a brand edge and ground with link-blue ink.
const iconButtonVariants = cva(
  [
    "inline-grid shrink-0 place-items-center rounded-action border",
    "transition-[background-color,border-color,color,scale] duration-(--t-fast) ease-out",
    "active:not-disabled:scale-(--press-scale) active:not-disabled:duration-(--t-press)",
    "disabled:cursor-not-allowed disabled:opacity-[0.38]",
    "motion-reduce:transition-none motion-reduce:active:scale-100",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default:
          "border-control-edge bg-raised text-ink-secondary hover:not-disabled:border-control-edge-hover hover:not-disabled:text-ink",
        toolbar:
          "border-transparent bg-transparent text-ink-secondary hover:not-disabled:bg-[color-mix(in_srgb,var(--ink-primary)_6%,transparent)] hover:not-disabled:text-ink aria-pressed:border-[color-mix(in_srgb,var(--brand)_45%,transparent)] aria-pressed:bg-brand-dim aria-pressed:text-link",
      },
      size: {
        sm: "size-7 [&_svg]:size-3.5",
        md: "size-8 [&_svg]:size-4",
        lg: "size-9 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }
)

type IconButtonProps = Omit<React.ComponentProps<"button">, "aria-label"> &
  VariantProps<typeof iconButtonVariants> & {
    /** What the button does, in words. Read by screen readers and shown as the tooltip. */
    label: string
  }

export function IconButton({ className, variant, size, label, title, type, ...props }: IconButtonProps) {
  return (
    <button
      data-slot="icon-button"
      type={type ?? "button"}
      aria-label={label}
      title={title ?? label}
      className={cn(iconButtonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { iconButtonVariants }
