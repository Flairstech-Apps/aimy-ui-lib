"use client"

import { History } from "lucide-react"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"

// A point in the conversation to go back to (AI Elements' Checkpoint): before
// AiMY ran something, or wherever the app saves one. A hairline across the
// thread with the moment named and "Go back to here". Going back removes what
// came after and returns the work to how it was then; the app does it at once
// and offers Undo in a toast, never an "Are you sure?". Pair it with
// AnswerVersions, which keeps the answers that were there.
//
//   <Checkpoint label="Before AiMY changed 3 deals" at={savedAt} onRestore={() => restore(id)} />

type CheckpointProps = {
  /** What the point is: "Before AiMY changed 3 deals". */
  label: string
  /** When it was saved. */
  at?: Date | number
  /** Goes back; not needed for the current point. */
  onRestore?: () => void
  /** The point the conversation is at now: it can't go back to itself. */
  current?: boolean
  className?: string
}

export function Checkpoint({ label, at, onRestore, current, className }: CheckpointProps) {
  const time = at !== undefined ? new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : null
  return (
    <div data-slot="checkpoint" role="group" aria-label={`Saved point: ${label}`} className={cn("flex items-center gap-3 py-1", className)}>
      <span aria-hidden="true" className="h-px flex-1 bg-hairline" />
      <span className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-ink">
        <span className="flex items-center gap-1.5 font-semibold">
          <History className="size-3.5 shrink-0 text-ink-secondary" aria-hidden="true" />
          {label}
        </span>
        {time ? (
          // A clock time differs between the server that rendered it and the reader's time zone.
          <span className="text-ink-secondary tabular-nums" suppressHydrationWarning>
            {time}
          </span>
        ) : null}
        {current ? (
          <span className="font-semibold text-ink-secondary">You are here</span>
        ) : (
          <Button size="sm" variant="text" onClick={onRestore}>
            Go back to here
          </Button>
        )}
      </span>
      <span aria-hidden="true" className="h-px flex-1 bg-hairline" />
    </div>
  )
}
