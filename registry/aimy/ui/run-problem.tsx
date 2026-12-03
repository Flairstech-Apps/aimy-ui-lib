"use client"

import { CircleStop, TriangleAlert, Undo2 } from "lucide-react"
import { type ReactNode, useEffect } from "react"
import { Button } from "@/components/button"
import { toast } from "@/components/toast"
import { announce } from "@/lib/announce"
import { cn } from "@/lib/utils"

// When a run goes wrong, the first thing a person needs to know is which kind
// of wrong: AiMY stopped before it finished (nothing it did is wrong; what it
// found is kept), or AiMY did something that needs taking back. People
// forgive an agent that didn't act far more than one that acted wrongly, so
// the second leads with taking it back. Either way the card says what AiMY
// did, keeps what still works, and offers the next move in one click: try
// that step again, try another way, or do this part yourself.
//
//   <RunProblem kind="stopped" task="Kestrel's renewal" reason="The CRM didn't answer."
//     done={[{ label: "Found the contract" }]} onRetry={retry} onTakeOver={openForm} />
//   <RunProblem kind="wrong" task="Kestrel's renewal" reason="It set the stage on the wrong deal."
//     done={[{ label: "Moved Harbour Foods to Won", undo: putBack }]} />

export type RunProblemKind = "stopped" | "wrong"

type RunProblemProps = {
  /** stopped: it stopped before it finished, and nothing it did is wrong. wrong: something it did needs taking back. */
  kind: RunProblemKind
  /** What the run was about: "Kestrel's renewal". */
  task: string
  /** Why, in words a person can act on. */
  reason?: string
  /** What AiMY did before it stopped, newest last, each with its undo when it can be taken back. */
  done?: { label: string; undo?: () => void | Promise<void> }[]
  /** What it found that is still good to use: a partial result, kept. */
  kept?: ReactNode
  /** Try the step that failed again. */
  onRetry?: () => void
  /** Ask AiMY to try another way. */
  onRetryDifferently?: () => void
  /** The person does this part themselves. */
  onTakeOver?: () => void
  /** Take back what AiMY did; without it, the card undoes each change that can be undone, newest first. */
  onRevert?: () => void | Promise<void>
  className?: string
}

export function RunProblem({ kind, task, reason, done = [], kept, onRetry, onRetryDifferently, onTakeOver, onRevert, className }: RunProblemProps) {
  const wrong = kind === "wrong"
  const undoable = done.filter((d) => d.undo)
  const revert =
    onRevert ??
    (undoable.length
      ? async () => {
          for (const d of [...undoable].reverse()) await d.undo?.()
          toast(undoable.length === 1 ? "Took back AiMY's change" : `Took back AiMY's ${undoable.length} changes`)
        }
      : undefined)
  const Icon = wrong ? TriangleAlert : CircleStop
  const title = wrong ? `Something AiMY did on ${task} needs taking back` : `AiMY stopped before it finished ${task}`
  // A run that stopped is the one thing said assertively: the person must know at once, wherever they are.
  useEffect(() => announce(title, "assertive"), [title])
  return (
    <section
      data-slot="run-problem"
      data-kind={kind}
      aria-label={title}
      className={cn("flex flex-col gap-3 rounded-lg border border-edge p-4 text-meta", wrong ? "bg-err-bg" : "bg-warn-bg", className)}
    >
      <div className="flex items-start gap-2">
        <span className="flex h-[1lh] shrink-0 items-center">
          <Icon className={cn("size-4", wrong ? "text-err-text" : "text-warn-text")} aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className={cn("font-semibold [overflow-wrap:anywhere]", wrong ? "text-err-text" : "text-warn-text")}>{title}</h3>
          {reason ? <p className="text-ink [overflow-wrap:anywhere]">{reason}</p> : null}
          {!wrong ? <p className="text-ink">Nothing it did needs taking back.</p> : null}
        </div>
      </div>
      {done.length ? (
        <div className="flex flex-col gap-1">
          <h4 className="text-xs font-semibold text-ink">What AiMY did before it stopped</h4>
          <ul className="flex flex-col divide-y divide-hairline rounded-md border border-edge bg-card">
            {done.map((d, i) => (
              <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 py-2 text-xs text-ink">
                <span className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">{d.label}</span>
                {d.undo ? (
                  <Button size="sm" variant="text" onClick={() => void d.undo?.()}>
                    <Undo2 aria-hidden="true" />
                    Undo
                  </Button>
                ) : (
                  <span className="font-semibold text-ink-secondary">Can&apos;t be undone</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {kept ? (
        <div className="flex flex-col gap-1">
          <h4 className="text-xs font-semibold text-ink">What it found, kept for you</h4>
          <div className="text-ink">{kept}</div>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {wrong && revert ? (
          <Button size="sm" variant="err" onClick={() => void revert()}>
            Take back what AiMY did
          </Button>
        ) : null}
        {onRetry ? (
          <Button size="sm" variant={wrong ? undefined : "brand"} onClick={onRetry}>
            Try that step again
          </Button>
        ) : null}
        {onRetryDifferently ? (
          <Button size="sm" onClick={onRetryDifferently}>
            Try another way
          </Button>
        ) : null}
        {onTakeOver ? (
          <Button size="sm" onClick={onTakeOver}>
            I&apos;ll do this part
          </Button>
        ) : null}
      </div>
    </section>
  )
}
