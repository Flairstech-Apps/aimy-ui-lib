"use client"

import { Check } from "lucide-react"
import { useId, useState } from "react"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"

// AiMY offers choices and the person picks (Tool UI's Option List): in the
// thread, under AiMY's question. One choice: a press picks it and sends it, one
// click. Several: tick them, then send. Each choice can carry a line saying what
// it means. Picked, the list stays as the record with the choice marked, so the
// thread reads back what was chosen. Never a modal or a dropdown.
//
//   <OptionList question="Which deal should I update?" options={deals} onPick={(v) => answer(v)} />

export type Option = { value: string; label: string; description?: string }

type OptionListProps = {
  question?: string
  options: Option[]
  multiple?: boolean
  onPick: (values: string[]) => void
  /** Already picked (from history): shown as the record. */
  picked?: string[]
  className?: string
}

export function OptionList({ question, options, multiple, onPick, picked, className }: OptionListProps) {
  const [chosen, setChosen] = useState<string[]>([])
  const [sent, setSent] = useState<string[] | null>(null)
  const record = picked ?? sent
  const qid = useId()
  const send = (values: string[]) => {
    setSent(values)
    onPick(values)
  }
  if (!options.length) return null
  return (
    <div data-slot="option-list" className={cn("flex flex-col gap-2", className)}>
      {question ? (
        <p id={qid} className="text-meta font-semibold text-ink">
          {question}
        </p>
      ) : null}
      <ul role={multiple ? "group" : "list"} aria-labelledby={question ? qid : undefined} className="flex flex-col gap-1.5">
        {options.map((o) => {
          const on = record ? record.includes(o.value) : chosen.includes(o.value)
          return (
            <li key={o.value}>
              <button
                type="button"
                role={multiple ? "checkbox" : undefined}
                aria-checked={multiple ? on : undefined}
                aria-pressed={!multiple && record ? on : undefined}
                disabled={Boolean(record) && !on}
                onClick={() => {
                  if (record) return
                  if (multiple) setChosen((c) => (c.includes(o.value) ? c.filter((x) => x !== o.value) : [...c, o.value]))
                  else send([o.value])
                }}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-start transition-[background-color,border-color] duration-(--t-fast) ease-out",
                  on ? "border-brand bg-brand-dim" : "border-edge bg-w03 enabled:hover:border-edge-hover enabled:hover:bg-w05",
                  record && !on && "border-dashed"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 grid size-4 shrink-0 place-items-center border transition-[background-color,border-color] duration-(--t-fast) ease-out",
                    multiple ? "rounded-sm" : "rounded-full",
                    on ? "border-brand bg-brand text-on-brand" : "border-edge"
                  )}
                >
                  {on ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-xs font-semibold text-ink [overflow-wrap:anywhere]">{o.label}</span>
                  {o.description ? <span className="text-xs text-ink-secondary [overflow-wrap:anywhere]">{o.description}</span> : null}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {multiple && !record ? (
        <Button size="sm" variant="brand" className="self-start" aria-disabled={!chosen.length || undefined} onClick={() => chosen.length && send(chosen)}>
          {chosen.length ? `Send ${chosen.length === 1 ? "this choice" : `these ${chosen.length}`}` : "Pick at least one"}
        </Button>
      ) : null}
      {record ? (
        <p className="text-xs font-semibold text-ok-text" role="status">
          You picked {options.filter((o) => record.includes(o.value)).map((o) => o.label).join(", ")}
        </p>
      ) : null}
    </div>
  )
}
