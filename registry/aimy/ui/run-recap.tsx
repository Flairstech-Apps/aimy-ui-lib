"use client"

import { Undo2 } from "lucide-react"
import { Button } from "@/components/button"
import { since } from "@/lib/agent-run"
import { cn } from "@/lib/utils"

// What a run did while the person was away, read in the order that matters:
// what can't be undone first, then what changed (each with Undo), then what
// waits on them, then how it was checked. Shown once, when they come back to
// a run that finished, stopped or failed without them; RunBanner says where
// a run stands, the recap says what it did.
//
//   <RunRecap task="Kestrel's renewal" ended="finished" at={finishedAt}
//     irreversible={["Sent the renewal email to Dana Whitfield"]}
//     changes={[{ label: "Moved the deal to Proposal", undo: putBack }]}
//     waiting={{ label: "Approve the discount over £500", onOpen: openReview }}
//     checked={["The contract end date, against the CRM"]} onOpen={openRun} />

type RunRecapProps = {
  /** What the run was about: "Kestrel's renewal". */
  task: string
  ended: "finished" | "stopped" | "failed"
  /** When it ended, said as how long ago. */
  at?: Date | number
  /** What it did that can't be taken back (sent, paid, deleted): said first. */
  irreversible?: string[]
  /** What it changed, each with its undo. */
  changes?: { label: string; undo?: () => void }[]
  /** What waits on the person, with the one action that goes there. */
  waiting?: { label: string; onOpen: () => void }
  /** How its claims were checked: "The end date, against the CRM". */
  checked?: string[]
  /** Open the whole run. */
  onOpen?: () => void
  className?: string
}

const ENDED = { finished: "finished", stopped: "stopped part way through", failed: "couldn't finish" } as const

export function RunRecap({ task, ended, at, irreversible = [], changes = [], waiting, checked = [], onOpen, className }: RunRecapProps) {
  const ago = at !== undefined ? since(at) : undefined
  return (
    <section data-slot="run-recap" aria-label={`What AiMY did: ${task}`} className={cn("flex flex-col gap-3 rounded-lg border border-edge bg-card p-4 text-meta", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="min-w-0 flex-1 basis-60 font-semibold text-ink [overflow-wrap:anywhere]">
          While you were away, AiMY {ENDED[ended]} {task}
          {ago ? (
            <span className="font-medium text-ink-secondary" suppressHydrationWarning>
              {" "}
              · {ago} ago
            </span>
          ) : null}
        </h3>
        {onOpen ? (
          <Button size="sm" onClick={onOpen}>
            See the whole run
          </Button>
        ) : null}
      </div>
      {irreversible.length ? (
        <Part title="Done, and can't be undone" tone="text-warn-text">
          {irreversible.map((x, i) => (
            <li key={i} className="px-3 py-2 text-xs text-ink [overflow-wrap:anywhere]">
              {x}
            </li>
          ))}
        </Part>
      ) : null}
      {changes.length ? (
        <Part title={changes.length === 1 ? "Changed" : `Changed ${changes.length} things`}>
          {changes.map((c, i) => (
            <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 py-2 text-xs text-ink">
              <span className="min-w-0 flex-1 basis-48 [overflow-wrap:anywhere]">{c.label}</span>
              {c.undo ? (
                <Button size="sm" variant="text" onClick={c.undo}>
                  <Undo2 aria-hidden="true" />
                  Undo
                </Button>
              ) : null}
            </li>
          ))}
        </Part>
      ) : null}
      {waiting ? (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-md bg-brand-dim px-3 py-2">
          <span className="min-w-0 flex-1 basis-48 text-xs font-semibold text-ink [overflow-wrap:anywhere]">Needs you: {waiting.label}</span>
          <Button size="sm" variant="brand" onClick={waiting.onOpen}>
            Answer AiMY
          </Button>
        </div>
      ) : null}
      {checked.length ? (
        <Part title="How it was checked">
          {checked.map((x, i) => (
            <li key={i} className="px-3 py-2 text-xs text-ink [overflow-wrap:anywhere]">
              {x}
            </li>
          ))}
        </Part>
      ) : null}
    </section>
  )
}

function Part({ title, tone = "text-ink", children }: { title: string; tone?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <h4 className={cn("text-xs font-semibold", tone)}>{title}</h4>
      <ul className="flex flex-col divide-y divide-hairline rounded-md border border-edge">{children}</ul>
    </div>
  )
}
