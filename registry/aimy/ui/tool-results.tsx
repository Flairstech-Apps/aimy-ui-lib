"use client"

import { Check, ChevronDown, X } from "lucide-react"
import { useState } from "react"
import { actionWords, type DescribeTool, type ToolCallLike } from "@/lib/agent-run"
import { cn } from "@/lib/utils"

// What each tool call found, drawn as the right part: LangChain's tool-call
// cards, joined to the library's chat widgets. Give a renderer per tool name
// (a candidate search draws CandidateCards, a table tool draws ChatTable);
// it gets the call once it has finished. Any other call, and any call still
// running or failed, gets the plain card: what it does in words, where it is,
// and, folded, exactly what went in and came out. Never a blank card, and
// never raw JSON in the open. Parallel calls resolve on their own; the same
// call changes in place, keyed by its id.
//
//   <ToolResults calls={stream.toolCalls} describe={describe}
//     renderers={{ search_candidates: (c) => <CandidateCards people={c.output as Person[]} /> }} />

type ToolResultsProps = {
  calls: ToolCallLike[]
  /** Draws a finished call's result as a library part. */
  renderers?: Record<string, (call: ToolCallLike) => React.ReactNode>
  /** The call in words, as for AgentSteps. */
  describe?: DescribeTool
  className?: string
}

const asArgs = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
const pretty = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v, null, 2))

export function ToolResults({ calls, renderers = {}, describe, className }: ToolResultsProps) {
  if (!calls.length) return null
  return (
    <div data-slot="tool-results" className={cn("flex flex-col gap-2", className)}>
      {calls.map((c, i) => {
        const status = c.status === "finished" ? "finished" : c.status === "error" ? "error" : "running"
        const draw = renderers[c.name]
        if (status === "finished" && draw) return <div key={c.callId ?? c.id ?? i}>{draw(c)}</div>
        const said = describe?.({ name: c.name, args: asArgs(c.input ?? c.args), output: c.output, status }) ?? { label: actionWords(c.name) }
        return <ToolCard key={c.callId ?? c.id ?? i} call={c} status={status} label={said.label} result={said.result} />
      })}
    </div>
  )
}

function ToolCard({
  call,
  status,
  label,
  result,
}: {
  call: ToolCallLike
  status: "running" | "finished" | "error"
  label: string
  result?: string
}) {
  const [open, setOpen] = useState(false)
  const input = call.input ?? call.args
  const err = typeof call.error === "string" ? call.error : call.error instanceof Error ? call.error.message : undefined
  return (
    <div data-slot="tool-card" data-status={status} className="rounded-lg border border-edge bg-w03 text-xs">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-start transition-[background-color] duration-(--t-fast) ease-out hover:bg-w03"
      >
        <span className="flex h-[1lh] shrink-0 items-center">
          {status === "running" ? (
            <span className="mini-spin" aria-hidden="true" />
          ) : status === "error" ? (
            <X className="size-3.5 text-err-text" strokeWidth={3} aria-hidden="true" />
          ) : (
            <Check className="size-3.5 text-ok-text" strokeWidth={3} aria-hidden="true" />
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn("font-semibold text-ink [overflow-wrap:anywhere]", status === "running" && "aimy-shine")}>
            {label}
            <span className="sr-only">, {status === "running" ? "working" : status === "error" ? "failed" : "done"}</span>
          </span>
          {status === "error" ? (
            <span className="font-medium text-err-text [overflow-wrap:anywhere]">{result ?? err ?? "It didn't work."}</span>
          ) : result ? (
            <span className="text-ink-secondary [overflow-wrap:anywhere]">{result}</span>
          ) : null}
        </span>
        <span className="flex h-[1lh] shrink-0 items-center gap-1 font-semibold text-ink-secondary">
          Details
          <ChevronDown className={cn("size-3.5 transition-[rotate] duration-(--t-base) ease-out", open && "rotate-180")} aria-hidden="true" />
        </span>
      </button>
      {open ? (
        <dl className="flex flex-col gap-2 px-3 pb-3">
          <div>
            <dt className="font-semibold text-ink-secondary">What went in</dt>
            <dd className="mt-0.5 rounded-md bg-w04 p-2 font-mono text-2xs whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">
              {pretty(input ?? {})}
            </dd>
          </div>
          {status === "finished" ? (
            <div>
              <dt className="font-semibold text-ink-secondary">What came back</dt>
              <dd className="mt-0.5 max-h-60 overflow-auto rounded-md bg-w04 p-2 font-mono text-2xs whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">
                {pretty(call.output ?? "Nothing")}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </div>
  )
}
