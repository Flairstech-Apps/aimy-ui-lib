"use client"

import { Check, ListChecks } from "lucide-react"
import { Progress } from "@/components/progress"
import { planProgress, type PlanItem } from "@/lib/agent-run"
import { cn } from "@/lib/utils"

// AiMY's own plan for a task of several steps: LangChain's to-do list
// (TodoListMiddleware's write_todos; Deep Agents' stream.values.todos) as
// Agent Lab shows it in its Plan panel. The agent replaces the whole list on
// each update, so this draws whatever list it is given.
//
// A head says how far it is in words ("1 of 3 done") with a thin bar behind
// the words; then the items: done ticks and keeps its ink (never struck
// through or faded), the one in progress turns its ring and its words shine,
// waiting ones show their number. An open item with a note says why it is
// waiting ("The CRM didn't answer"), in warn ink: a blocked step stays open,
// it is never ticked. Before the list exists it says AiMY is making a plan;
// with nothing to show it draws nothing. A plan carried over from an earlier
// request says so, so nobody mistakes it for the answer to the new one.
//
// It sits above AiMY's words in the canvas (Message's `before`), never in a
// side sheet or a panel of its own.
//
//   <AgentPlan items={planFromTodos(stream.values?.todos)} planning={stream.isLoading} />

type AgentPlanProps = {
  items: PlanItem[]
  /** True while AiMY is working; with no items yet, says it is making a plan. */
  planning?: boolean
  /** The plan came from an earlier request. */
  earlier?: boolean
  title?: string
  className?: string
}

export function AgentPlan({ items, planning, earlier, title = "Plan", className }: AgentPlanProps) {
  if (!items.length) {
    if (!planning) return null
    return (
      <p data-slot="agent-plan" className={cn("flex items-center gap-1.5 text-xs font-semibold text-ink", className)}>
        <ListChecks className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="aimy-shine">Making a plan</span>
      </p>
    )
  }
  const { done, total, current } = planProgress(items)
  const finished = done === total
  return (
    <section
      data-slot="agent-plan"
      aria-label={title}
      className={cn("flex flex-col gap-2 rounded-lg border border-edge bg-w03 p-3", className)}
    >
      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <ListChecks className="size-3.5 shrink-0 self-center" aria-hidden="true" />
            {title}
            {earlier ? <span className="font-medium text-warn-text">· From your earlier request</span> : null}
          </h3>
          <p className="text-xs font-medium text-ink-secondary tabular-nums" aria-live="polite">
            {finished ? `All ${total} done` : `${done} of ${total} done`}
            {current && !finished ? <span className="sr-only">. Now: {current.text}</span> : null}
          </p>
        </div>
        <Progress value={done} max={total} label={`${title}: ${done} of ${total} done`} />
      </header>
      <ol className="agent-steps">
        {items.map((it, i) => {
          const state = it.status === "completed" ? "done" : it.status === "in_progress" ? "running" : "pending"
          return (
            <li key={`${i}-${it.text}`} className={cn("agent-step", state)}>
              <span className="agent-step-ico" aria-hidden="true">
                {state === "done" ? <Check strokeWidth={3} /> : state === "running" ? <span className="mini-spin" /> : i + 1}
              </span>
              <div className="min-w-0">
                <div className={cn("agent-step-label [overflow-wrap:anywhere]", state === "running" && "aimy-shine")}>
                  {it.text}
                  <span className="sr-only">
                    , {state === "done" ? "done" : state === "running" ? "in progress" : "waiting"}
                  </span>
                </div>
                {it.note && state !== "done" ? (
                  <div className="agent-step-meta font-medium text-warn-text">{it.note}</div>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
