// From AiMY UI (@aimy/field). To update: npx shadcn@latest add @aimy/field --overwrite
"use client"

import { createContext, useContext, useEffect, useId, useRef } from "react"
import { cn } from "@/lib/utils"

// Label above, the control, then help or the error below (no placeholder as a
// label, ever). Knowledge's settings form: .set2-field > .set2-lbl, the
// control, .set2-hint / .set2-hint.is-err. The products never set
// aria-invalid or tie the message to the control; this does both.
type FieldContextValue = { id: string; describedBy: string | undefined; invalid: boolean; error: string | undefined; required: boolean }

const FieldContext = createContext<FieldContextValue | null>(null)

/** Inside a Field, gives a control its id, aria-describedby and aria-invalid. */
export function useField() {
  return useContext(FieldContext)
}

/**
 * Shakes the control once each time a new error message appears
 * (transitions.dev 12). Returns a ref for the element that should move.
 */
export function useShake<T extends HTMLElement>(error: string | undefined) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !error) return
    el.classList.remove("is-shaking")
    void el.offsetWidth // reflow, so the animation replays
    el.classList.add("is-shaking")
    const done = () => el.classList.remove("is-shaking")
    el.addEventListener("animationend", done, { once: true })
    return () => el.removeEventListener("animationend", done)
  }, [error])
  return ref
}

type FieldProps = {
  label: string
  /** Shown under the control while there is no error. */
  help?: string
  /** Shown under the control in the error ink; also marks the control invalid. */
  error?: string
  /** Adds "Optional" after the label. Required is the default and needs no mark. */
  optional?: boolean
  /** The control's id, so an ErrorSummary can link to it. Generated when left out. */
  id?: string
  className?: string
  children: React.ReactNode
}

export function Field({ label, help, error, optional, id: given, className, children }: FieldProps) {
  const auto = useId()
  const id = given ?? auto
  const helpId = `${id}-help`
  const errorId = `${id}-error`
  const describedBy = error ? errorId : help ? helpId : undefined
  return (
    <FieldContext.Provider value={{ id, describedBy, invalid: Boolean(error), error, required: !optional }}>
      {/* Words that can't break (a long compound, a URL) wrap anywhere rather than spill out of the field. */}
      <div data-slot="field" className={cn("flex min-w-0 flex-col gap-1.5 [overflow-wrap:anywhere]", className)}>
        <label htmlFor={id} className="text-xs font-semibold text-ink-secondary">
          {label}
          {optional ? <span className="ms-1.5 font-medium text-ink-quiet">Optional</span> : null}
        </label>
        {children}
        {error ? (
          // Read out as it appears, not only when the person comes back to the control.
          <p id={errorId} role="alert" className="text-xs text-err-text">
            {error}
          </p>
        ) : help ? (
          <p id={helpId} className="text-xs text-ink-quiet">
            {help}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  )
}

/**
 * Fields side by side. Each Field's label, control and help sit on rows shared
 * across the line (CSS subgrid), so a label or help that wraps in one field
 * never pushes its control below its neighbours': every control on a line
 * starts at the same height. Lays out as many columns as fit at `min` wide, and
 * wraps to a new line rather than squeezing. Children are Fields.
 *
 *   <FieldRow>
 *     <Field label="Monthly base Gross"><Input /></Field>
 *     <Field label="Paid days" help="Of 30."><Input /></Field>
 *   </FieldRow>
 */
export function FieldRow({ min = "14rem", className, children }: { min?: string; className?: string; children: React.ReactNode }) {
  return (
    <div
      data-slot="field-row"
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${min}), 1fr))` } as React.CSSProperties}
      className={cn(
        // No row gutters: a gutter stays even beside an empty help row (a subgrid's own gap only splits
        // the difference). Inside a field the 6px is the label's and the help's own margin; between
        // lines, 20px is each field's bottom margin, which the row takes back after its last line.
        // With no fields it takes no room: its negative margin would pull what follows up.
        "-mb-5 grid gap-x-4 gap-y-0 empty:hidden",
        "[&>[data-slot=field]]:row-span-3 [&>[data-slot=field]]:mb-5 [&>[data-slot=field]]:grid [&>[data-slot=field]]:grid-rows-subgrid [&>[data-slot=field]]:gap-y-0",
        "[&>[data-slot=field]>label]:mb-1.5 [&>[data-slot=field]>p]:mt-1.5",
        // Each part keeps its own height at the top of its row: a short input beside a textarea isn't stretched.
        "[&>[data-slot=field]>*]:self-start",
        className
      )}
    >
      {children}
    </div>
  )
}

/** Shared look for text controls. box: Knowledge's .set2-fld. line: the underline both products use in forms. */
export const controlStyles = {
  base: [
    "t-input w-full min-w-0 font-sans text-base text-ink placeholder:text-ink-placeholder",
    "disabled:cursor-not-allowed disabled:opacity-[0.38]",
  ],
  box: [
    // The field edge (the refresh, REFRESH-LOG 1.3): soft by default, firmer under prefers-contrast: more.
    "rounded-action border border-field-edge bg-card px-3 py-1.5",
    "hover:not-disabled:border-control-edge-hover",
    "focus-visible:border-transparent focus-visible:outline-offset-[-1px]",
    "aria-invalid:border-err",
  ],
  line: [
    "rounded-none border-0 border-b border-field-edge bg-transparent px-0 py-1.5",
    "focus-visible:border-brand focus-visible:outline-none",
    "aria-invalid:border-err",
  ],
} as const
