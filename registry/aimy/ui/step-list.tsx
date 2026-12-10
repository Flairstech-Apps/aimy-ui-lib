import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"

// The compact form of AiMY's steps: the design system's .agent-steps
// (aimy-ds.css:2945), built from the spec because neither product draws it.
// One row a step: done with a tick and what it found ("3 matches · 1.2s"),
// running with a small turning ring, pending with its number. Use it inside a
// card or an answer; for a long run the person watches, use AgentSteps.
//
//   <StepList steps={[{ label: "Searched connected sources", meta: "3 matches · 1.2s", state: "done" },
//     { label: "Drafting summary…", state: "running" }, { label: "Propose actions", state: "pending" }]} />
//
// With onSelect, each step is a button and `current` marks where the person
// is: a setup, a tour or a walkthrough they can move around in (Origin's
// plan, 10 Dec 2026). The current step is said to a screen reader as the
// current step, and drawn with the brand edge on its number.
//
//   <StepList steps={beats} current={2} onSelect={setBeat} />

export type ListStep = { label: string; meta?: string; state: "done" | "running" | "pending" | "failed" }

type StepListProps = {
  steps: ListStep[]
  /** The step the person is on, by index; with onSelect. */
  current?: number
  /** Makes each step a button that goes to it. */
  onSelect?: (index: number) => void
  /** What the list is: "Steps" by default, "Setup", "Tour". */
  label?: string
  className?: string
}

export function StepList({ steps, current, onSelect, label = "Steps", className }: StepListProps) {
  return (
    <ol data-slot="step-list" className={cn("agent-steps", onSelect && "is-pressable", className)} aria-label={label}>
      {steps.map((s, i) => {
        const row = (
          <>
            <span className="agent-step-ico" aria-hidden="true">
              {s.state === "done" ? (
                <Check strokeWidth={3} />
              ) : s.state === "failed" ? (
                <X strokeWidth={3} />
              ) : s.state === "running" ? (
                <span className="mini-spin" />
              ) : (
                i + 1
              )}
            </span>
            {/* Spans, not divs: inside a pressable step they sit in a button, which takes phrasing content only. */}
            <span className="agent-step-text">
              <span className="agent-step-label">
                {s.label}
                <span className="sr-only">, {s.state === "running" ? "working" : s.state}</span>
              </span>
              {s.meta ? <span className="agent-step-meta">{s.meta}</span> : null}
            </span>
          </>
        )
        return (
          <li key={s.label} className={cn("agent-step", s.state, current === i && "is-current")}>
            {onSelect ? (
              <button
                type="button"
                className="agent-step-btn"
                aria-current={current === i ? "step" : undefined}
                onClick={() => onSelect(i)}
              >
                {row}
              </button>
            ) : (
              row
            )}
          </li>
        )
      })}
    </ol>
  )
}
