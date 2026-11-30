"use client"

import { Brain } from "lucide-react"
import { Button } from "@/components/button"
import { Progress } from "@/components/progress"
import { cn } from "@/lib/utils"

// How much of the conversation AiMY can still keep in mind (AI Elements'
// Context), said for what it means, not as a token count: below 80% it is
// quiet ("Plenty of room"); from 80% it says AiMY may soon lose track of the
// start, and offers the levers: summarise and carry on, or start a new chat
// with a summary. From 95% the bar turns error and the words say early details
// are already being dropped. The token figures sit behind the words for
// people who want them.
//
//   <ContextMeter used={usage.input_tokens} limit={model.contextWindow}
//     onSummarise={compact} onNewChat={startFresh} />

type ContextMeterProps = {
  /** Tokens in the conversation now. */
  used: number
  /** The model's context window. */
  limit: number
  onSummarise?: () => void
  onNewChat?: () => void
  className?: string
}

export function ContextMeter({ used, limit, onSummarise, onNewChat, className }: ContextMeterProps) {
  // Without a known limit (or a count) there is nothing true to say.
  if (!(limit > 0) || !Number.isFinite(used)) return null
  const r = Math.min(1, Math.max(0, used) / limit)
  const pct = Math.round(r * 100)
  const level = r >= 0.95 ? "full" : r >= 0.8 ? "near" : "fine"
  const words =
    level === "fine"
      ? "Plenty of room: AiMY keeps the whole conversation in mind."
      : level === "near"
        ? "AiMY will soon start losing track of the start of this conversation."
        : "AiMY is already dropping the earliest details of this conversation."
  return (
    <section data-slot="context-meter" data-level={level} aria-label="How much AiMY can keep in mind" className={cn("flex flex-col gap-2 text-xs", className)}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="flex items-center gap-1.5 font-semibold text-ink">
          <Brain className="size-3.5 shrink-0 self-center text-ink-secondary" aria-hidden="true" />
          {pct}% of what AiMY can keep in mind
        </span>
        <span className="text-ink-secondary tabular-nums">
          {used.toLocaleString("en-GB")} of {limit.toLocaleString("en-GB")} tokens
        </span>
      </p>
      <Progress value={used} max={limit} size="meter" limit label="Conversation room used" />
      <p className={cn(level === "full" ? "font-semibold text-err-text" : level === "near" ? "font-semibold text-warn-text" : "text-ink")}>{words}</p>
      {level !== "fine" && (onSummarise || onNewChat) ? (
        <div className="flex flex-wrap gap-2">
          {onSummarise ? (
            <Button size="sm" variant="brand" onClick={onSummarise}>
              Summarise and carry on
            </Button>
          ) : null}
          {onNewChat ? (
            <Button size="sm" onClick={onNewChat}>
              Start a new chat with a summary
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
