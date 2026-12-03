// From AiMY UI (@aimy/reasoning). To update: npx shadcn@latest add @aimy/reasoning --overwrite
"use client"

import { Clock } from "lucide-react"
import { useState } from "react"
import { Disclosure } from "@/components/disclosure"
import type { ReasoningStep } from "@/lib/ai-types"
import { cn } from "@/lib/utils"

// How AiMY got to an answer, folded under it. Knowledge appends this to every
// answer as "How this was answered" (.act-log, knowledge.js:14860): each step
// says what AiMY did and why. Sales does the same for an email draft, "Why
// AiMY wrote it this way" (.b-draft-why). The design system's "Thought for 8s"
// disclosure is used by neither, so this follows the products: steps a
// person can check, not a timer. Opens with the accordion (21).
//
//   <Reasoning steps={[{ what: "Searched 214 documents", why: "Your question named refunds" }]} />
//
// A reasoning summary, streamed (Agent Lab's Activity, LangChain's reasoning
// blocks): pass `text` instead of steps. It goes above the answer, folded.
// While it streams the fold says "Thinking it through" and the newest
// sentence shows under it in full, so the person sees the thinking move
// without opening anything; open, it is the whole summary as paragraphs.
// Only the summary the model provider sends belongs here (reasoningFrom in
// agent-run): never raw chain-of-thought, encrypted reasoning or a token
// count. Several model calls in one run are one Reasoning each.
//
//   <Reasoning text={reasoningFrom(message)} streaming={status === "streaming"} />

type ReasoningProps = {
  steps?: ReasoningStep[]
  /** A reasoning summary from the model provider, in place of steps. */
  text?: string
  /** True while the summary is still arriving. */
  streaming?: boolean
  /** The fold's label. Sales' drafts use "Why AiMY wrote it this way". */
  summary?: string
  defaultOpen?: boolean
  className?: string
}

/** The newest whole sentence of a growing text, or its last words: never more than about 25 words. */
function newest(text: string) {
  const s = latestSentence(text)
  const words = s.split(/\s+/)
  return words.length > 25 ? `… ${words.slice(-25).join(" ")}` : s
}

function latestSentence(text: string) {
  const t = text.trim()
  const ends = [...t.matchAll(/[.!?](?=\s|$)/g)].map((m) => m.index)
  const last = ends.at(-1)
  if (last === undefined) return t
  const tail = t.slice(last + 1).trim()
  if (tail) return tail
  const before = ends.at(-2)
  return t.slice(before === undefined ? 0 : before + 1, last + 1).trim()
}

export function Reasoning({ steps, text, streaming, summary, defaultOpen, className }: ReasoningProps) {
  const [open, setOpen] = useState(defaultOpen ?? false)
  if (text !== undefined || (streaming && !steps)) {
    const body = (text ?? "").trim()
    if (!body && !streaming) return null
    const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
    const label = streaming ? "Thinking it through" : (summary ?? "How AiMY thought it through")
    return (
      <div data-slot="reasoning" data-streaming={streaming || undefined} className={cn("flex flex-col", className)}>
        <Disclosure
          title={
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3" aria-hidden="true" />
              <span className={cn(streaming && "aimy-shine")}>{label}</span>
            </span>
          }
          open={open}
          onOpenChange={setOpen}
          className="text-2xs"
        >
          <div className="ms-1.5 flex flex-col gap-2 border-s border-hairline ps-3 text-xs text-ink-secondary">
            {paragraphs.map((p, i) => (
              <p key={i} className="whitespace-pre-line [overflow-wrap:anywhere]">
                {p}
              </p>
            ))}
          </div>
        </Disclosure>
        {streaming && !open && body ? (
          <p className="ms-1.5 border-s border-hairline ps-3 text-xs text-ink-secondary [overflow-wrap:anywhere]">{newest(body)}</p>
        ) : null}
      </div>
    )
  }
  if (!steps?.length) return null
  return (
    <Disclosure
      title={
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3" aria-hidden="true" />
          {summary ?? "How this was answered"}
        </span>
      }
      defaultOpen={defaultOpen}
      className={cn("text-2xs", className)}
    >
      <ol className="ms-1.5 flex flex-col gap-2 border-s border-hairline ps-3">
        {steps.map((s, i) => (
          <li key={i} className="flex flex-col gap-0.5 text-2xs">
            <span className="font-semibold text-ink">{s.what}</span>
            {s.why ? <span className="text-ink-secondary">{s.why}</span> : null}
          </li>
        ))}
      </ol>
    </Disclosure>
  )
}
