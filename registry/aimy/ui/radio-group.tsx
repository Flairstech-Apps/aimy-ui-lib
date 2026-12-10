"use client"

import { RadioGroup as Primitive } from "radix-ui"
import { useId } from "react"
import { cn } from "@/lib/utils"

// A required choice in a form, among a few options, with nothing chosen until
// the person chooses (Origin's plan, 10 Dec 2026: likelihood and impact, which
// dependents to skip). Segmented is for a view or a filter, and Select for
// many options; this is the form's choice. Each option is a 17px ring that
// fills with the brand and a white dot, like the Checkbox, with its words
// beside it and an optional line under them; the whole row is the target.
// Arrow keys move and choose, as in any radio group.
//
//   <RadioGroup label="Likelihood" required options={[{ value: "low", label: "Low" },
//     { value: "medium", label: "Medium" }, { value: "high", label: "High", hint: "Expected this Sprint" }]}
//     value={likelihood} onValueChange={setLikelihood} error={tried && !likelihood ? "Choose one" : undefined} />

export type RadioOption = {
  value: string
  label: React.ReactNode
  /** One line under the words: what this choice means. */
  hint?: React.ReactNode
  disabled?: boolean
}

type RadioGroupProps = {
  /** The question, above the options. */
  label: React.ReactNode
  options: RadioOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Sends the choice with a form under this name. */
  name?: string
  required?: boolean
  disabled?: boolean
  /** What is wrong, said under the options and read out as it appears. */
  error?: React.ReactNode
  /** One line under the options, when there is no error. */
  help?: React.ReactNode
  /** column (the default) for words that wrap; row for a few short ones. */
  orientation?: "column" | "row"
  className?: string
}

export function RadioGroup({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  disabled,
  error,
  help,
  orientation = "column",
  className,
}: RadioGroupProps) {
  const id = useId()
  const describedBy = error ? `${id}-error` : help ? `${id}-help` : undefined
  return (
    <div data-slot="radio-group" className={cn("flex min-w-0 flex-col gap-1.5 [overflow-wrap:anywhere]", className)}>
      <span id={`${id}-label`} className="text-xs font-semibold text-ink-secondary">
        {label}
      </span>
      <Primitive.Root
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        required={required}
        disabled={disabled}
        orientation={orientation === "row" ? "horizontal" : "vertical"}
        className={cn("flex gap-x-5 gap-y-1", orientation === "row" ? "flex-row flex-wrap" : "flex-col")}
      >
        {options.map((o) => {
          const itemId = `${id}-${o.value}`
          return (
            <label
              key={o.value}
              htmlFor={itemId}
              className="flex min-h-6 cursor-pointer items-start gap-2.5 py-1 has-disabled:cursor-not-allowed"
            >
              {/* The ring sits in a box one line tall, so it centres on the first line of words that wrap. */}
              <span className="flex h-[1lh] shrink-0 items-center text-base">
                <Primitive.Item
                  id={itemId}
                  value={o.value}
                  disabled={o.disabled}
                  className={cn(
                    "group/radio relative grid size-[1.0625rem] place-items-center rounded-pill border border-ink-rule bg-card",
                    "after:absolute after:-inset-1.5 hover:not-disabled:border-brand",
                    "data-[state=checked]:border-brand data-[state=checked]:bg-brand",
                    "aria-invalid:border-err disabled:opacity-[0.38]"
                  )}
                  aria-invalid={error ? true : undefined}
                >
                  <Primitive.Indicator className="block size-1.5 rounded-pill bg-on-brand" />
                </Primitive.Item>
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-base text-ink">{o.label}</span>
                {o.hint ? <span className="text-xs text-ink-secondary">{o.hint}</span> : null}
              </span>
            </label>
          )
        })}
      </Primitive.Root>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-err-text">
          {error}
        </p>
      ) : help ? (
        <p id={`${id}-help`} className="text-xs text-ink-secondary">
          {help}
        </p>
      ) : null}
    </div>
  )
}
