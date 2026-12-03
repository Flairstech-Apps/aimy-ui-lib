"use client"

import { Check, ChevronDown, Users, X } from "lucide-react"
import { useState } from "react"
import { Progress } from "@/components/progress"
import type { Helper } from "@/lib/agent-run"
import { cn } from "@/lib/utils"
import { useAnnounce } from "@/lib/announce"

// Work AiMY hands to helper agents (Deep Agents' subagents), as cards under
// the step that started them. Each card names the helper and what it was
// asked, says where it is in words (Working, Done, Didn't finish), and shows
// its newest words while it works or its result when done. A helper that
// fails says so on its own card; the others carry on. A head says how many
// are done. With five or more, finished cards fold so the working ones stay
// in view; any card opens with one click.
//
//   <HelperAgents helpers={helpersFrom(stream.subagents)}
//     renderSteps={(h) => <AgentSteps … steps={stepsFromToolCalls(useToolCalls(stream, h))} />} />

type HelperAgentsProps = {
  helpers: Helper[]
  /** The helper's own steps, inside its card. */
  renderSteps?: (helper: Helper) => React.ReactNode
  className?: string
}

const WORDS = { running: "Working", done: "Done", failed: "Didn't finish" } as const

export function HelperAgents({ helpers, renderSteps, className }: HelperAgentsProps) {
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  useAnnounce(helpers.length ? `${helpers.filter((h) => h.status === "done").length} of ${helpers.length} done` : undefined)
  if (!helpers.length) return null
  const done = helpers.filter((h) => h.status === "done").length
  const many = helpers.length >= 5
  return (
    <section data-slot="helper-agents" aria-label="Helpers" className={cn("flex flex-col gap-2", className)}>
      <header className="flex flex-col gap-1.5">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs font-semibold text-ink">
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5 shrink-0 self-center" aria-hidden="true" />
            {helpers.length === 1 ? "A helper is on it" : `${helpers.length} helpers are on it`}
          </span>
          <span className="font-medium text-ink-secondary tabular-nums">
            {done} of {helpers.length} done
          </span>
        </p>
        <Progress value={done} max={helpers.length} label={`Helpers: ${done} of ${helpers.length} done`} />
      </header>
      <ul className="flex flex-col gap-1.5">
        {helpers.map((h) => {
          const open = toggled[h.id] ?? !(many && h.status === "done")
          const Icon = h.status === "done" ? Check : h.status === "failed" ? X : null
          return (
            <li key={h.id} className="rounded-lg border border-edge bg-w03">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setToggled((t) => ({ ...t, [h.id]: !open }))}
                className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-start transition-[background-color] duration-(--t-fast) ease-out hover:bg-w03"
              >
                <span className="flex h-[1lh] shrink-0 items-center text-xs">
                  {Icon ? (
                    <Icon
                      className={cn("size-3.5", h.status === "done" ? "text-ok-text" : "text-err-text")}
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  ) : (
                    <span className="mini-spin" aria-hidden="true" />
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col text-xs">
                  <span className="font-semibold text-ink [overflow-wrap:anywhere]">
                    {h.name}
                    <span
                      className={cn(
                        "font-medium",
                        h.status === "failed" ? "text-err-text" : h.status === "done" ? "text-ok-text" : "text-ink-secondary"
                      )}
                    >
                      {" "}
                      · {WORDS[h.status]}
                    </span>
                  </span>
                  {h.task ? <span className="text-ink-secondary [overflow-wrap:anywhere]">{h.task}</span> : null}
                </span>
                <span className="flex h-[1lh] shrink-0 items-center text-xs">
                  <ChevronDown
                    className={cn("size-3.5 text-ink-secondary transition-[rotate] duration-(--t-base) ease-out", open && "rotate-180")}
                    aria-hidden="true"
                  />
                </span>
              </button>
              {open && (h.latest || renderSteps) ? (
                <div className="flex flex-col gap-2 px-3 pb-3 ps-[2.125rem] text-xs">
                  {renderSteps?.(h)}
                  {h.latest ? (
                    <p className={cn("whitespace-pre-line text-ink [overflow-wrap:anywhere]", h.status === "running" && "aimy-shine")}>
                      {h.latest}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
