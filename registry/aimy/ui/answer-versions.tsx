"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { IconButton } from "@/components/icon-button"
import { cn } from "@/lib/utils"
import { useAnnounce } from "@/lib/announce"

// Every answer a question has had: LangChain's branching chat. Retrying, or
// changing the question, adds a version; the earlier ones are kept, so a
// better first answer is never lost. "2 of 3" with the previous and next
// version beside it, under the answer (Message's `after`, beside
// ResponseActions). Each version keeps its own thread after it. Draws nothing
// for a question with one answer.
//
//   <AnswerVersions count={versions.length} index={shown} onIndexChange={setShown} />

type AnswerVersionsProps = {
  count: number
  /** Which version shows, from 0. */
  index: number
  onIndexChange: (index: number) => void
  className?: string
}

export function AnswerVersions({ count, index, onIndexChange, className }: AnswerVersionsProps) {
  useAnnounce(count > 1 ? `Answer ${index + 1} of ${count}` : undefined)
  if (count < 2) return null
  return (
    <div data-slot="answer-versions" role="group" aria-label="Answer versions" className={cn("inline-flex items-center", className)}>
      <IconButton size="sm" variant="toolbar" label="Earlier answer" disabled={index <= 0} onClick={() => onIndexChange(index - 1)}>
        <ChevronLeft className="rtl:-scale-x-100" aria-hidden="true" />
      </IconButton>
      <span className="min-w-[4.5ch] text-center text-2xs font-semibold text-ink-secondary tabular-nums">
        {(index + 1).toLocaleString("en-GB")} of {count.toLocaleString("en-GB")}
      </span>
      <IconButton size="sm" variant="toolbar" label="Later answer" disabled={index >= count - 1} onClick={() => onIndexChange(index + 1)}>
        <ChevronRight className="rtl:-scale-x-100" aria-hidden="true" />
      </IconButton>
    </div>
  )
}
