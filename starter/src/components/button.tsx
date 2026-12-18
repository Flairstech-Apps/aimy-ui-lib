// From AiMY UI (@aimy/button). To update: npx shadcn@latest add @aimy/button --overwrite
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { Slot } from "radix-ui"
import { cn } from "@/lib/utils"

// AiMY buttons have 8px corners: 8px is what you do, round is a place or AiMY (the visual-identity refresh,
// Nour 14 Dec; aimy-refresh-review/REFRESH-LOG.md 1.10).
// - brand      Sales .s-insight-lnk.primary and Knowledge .btn-brand: the one filled primary per surface. Near-white
//              words, and the AiMY mark turns with them (--aimy-mark: currentColor). First in a row of actions.
// - secondary  The quiet action beside a primary (16 Dec), and the default: an ink tint that shows on any surface,
//              the control edge and the primary ink, at the primary's height.
// - ghost      Sales .b-ghost: the control edge alone, no fill. For an action that must sit back further.
// - accent     Sales .b-ai: an action AiMY will take, in AiMY's violet.
// - ok, warn, err  Knowledge .btn-ok/-warn/-err: a tinted ground, the readable -text ink, a 25% edge of the hue.
// - text       Sales .s-inline-btn, the tertiary action: a verb in the link blue with no box, and a 24px hit
//              area. Never violet: violet is AiMY's.
const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-2 rounded-action border border-transparent",
    "font-sans font-semibold whitespace-nowrap select-none",
    "transition-[background-color,border-color,color,scale] duration-(--t-fast) ease-out",
    "active:not-disabled:scale-(--press-scale) active:not-disabled:duration-(--t-press)",
    "disabled:cursor-not-allowed disabled:opacity-[0.38] aria-disabled:not-aria-busy:cursor-not-allowed aria-disabled:not-aria-busy:opacity-[0.38] aria-busy:cursor-progress aria-busy:opacity-100 aria-disabled:not-aria-busy:pointer-events-none",
    "[&_svg]:size-3.5 [&_svg]:shrink-0",
    "motion-reduce:transition-none motion-reduce:active:scale-100",
  ],
  {
    variants: {
      variant: {
        brand: "bg-brand text-on-brand [--aimy-mark:currentColor] hover:not-disabled:bg-brand-hover",
        secondary:
          "border-control-edge bg-secondary-fill text-ink hover:not-disabled:border-control-edge-hover hover:not-disabled:bg-secondary-fill-hover",
        ghost: "border-control-edge text-ink-secondary hover:not-disabled:border-control-edge-hover hover:not-disabled:text-ink",
        accent:
          "border-[color-mix(in_srgb,var(--accent)_35%,transparent)] text-accent-text hover:not-disabled:border-[color-mix(in_srgb,var(--accent)_50%,transparent)] hover:not-disabled:bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]",
        ok: "border-[color-mix(in_srgb,var(--ok)_25%,transparent)] bg-ok-bg text-ok-text hover:not-disabled:bg-[color-mix(in_srgb,var(--ok)_20%,transparent)]",
        warn: "border-[color-mix(in_srgb,var(--warn)_25%,transparent)] bg-warn-bg text-warn-text hover:not-disabled:bg-[color-mix(in_srgb,var(--warn)_22%,transparent)]",
        err: "border-[color-mix(in_srgb,var(--err)_25%,transparent)] bg-err-bg text-err-text hover:not-disabled:bg-[color-mix(in_srgb,var(--err)_20%,transparent)]",
        text: [
          "rounded-sm border-0 text-link",
          "underline-offset-[3px] hover:not-disabled:underline",
          "after:absolute after:-inset-x-1 after:-inset-y-1.5",
        ],
      },
      size: {
        sm: "min-h-7 px-3 text-xs",
        md: "min-h-8 px-4 text-xs",
        lg: "min-h-10 px-5 text-base",
      },
    },
    compoundVariants: [{ variant: "text", class: "min-h-0 px-0" }],
    defaultVariants: { variant: "secondary", size: "md" },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (a link, say) with button styling. */
    asChild?: boolean
    /** Shows a spinner, keeps the label, and blocks clicks until done. */
    loading?: boolean
  }

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  type,
  onClick,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  // Loading keeps the button focusable (disabling it would drop a keyboard user's focus to the top of
  // the page) and refuses the press instead. A link (asChild) can't be disabled, so it is taken out of
  // the Tab order and refuses the press too.
  const refuse = loading || (asChild && disabled)
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "secondary"}
      type={asChild ? undefined : (type ?? "button")}
      disabled={asChild ? undefined : disabled}
      aria-disabled={refuse || undefined}
      tabIndex={asChild && disabled ? -1 : undefined}
      // A handler only when one is needed, so a Button still renders in a server component. A press it
      // refuses is cancelled, which also stops a form's Enter-to-submit while it works.
      onClick={refuse && (onClick || type === "submit") ? (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault() : onClick}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <LoaderCircle aria-hidden="true" strokeWidth={2} className="animate-spin motion-reduce:animate-none" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { buttonVariants }
