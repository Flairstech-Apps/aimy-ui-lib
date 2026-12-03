"use client"

import { ArrowRight, CircleHelp, MessageCircleQuestion, TriangleAlert } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/button"
import { describeRun, since, type PlanItem } from "@/lib/agent-run"
import { cn } from "@/lib/utils"

// Two ways to know where a run stands without disturbing it.
//
// RunStatus: "What is AiMY doing?" beside the composer while it works. The
// answer comes from the plan, the steps and what waits on the person
// (describeRun), never from a guess and never by interrupting the run. Agent
// Lab's agent-behavior skill answers status questions the same way.
//
// RunBanner: a run that outlives the screen. Coming back after a reload, or
// from another page, the person sees that AiMY is still working on it, needs
// their answer, has finished or couldn't finish, with the one action that
// takes them to it. How long it has been waiting is said when it matters.
// A run that has gone quiet (no new step for a few minutes: quietSince) says
// so in warn ink, with Stop it beside the way in: a slow or hanging run is the
// most common reason people stop an agent.
//
//   <RunStatus plan={plan} steps={steps} waiting={review.length} running={stream.isLoading} />
//   <RunBanner state="waiting" task="Kestrel's renewal" since={askedAt} onOpen={openCanvas} />

type RunStatusProps = {
  /** The agent's plan (planFromTodos), so the answer says how far along it is. */
  plan?: PlanItem[]
  /** Its steps so far, each with its state, so the answer names what it is doing now. */
  steps?: { label: string; state: "wait" | "live" | "done" | "fail" }[]
  /** How many answers AiMY is waiting for. */
  waiting?: number
  /** Whether the run is still going; false says it has stopped. */
  running?: boolean
  className?: string
}

export function RunStatus({ plan, steps, waiting, running, className }: RunStatusProps) {
  const [open, setOpen] = useState(false)
  return (
    <div data-slot="run-status" className={cn("flex flex-col items-start gap-1.5", className)}>
      <Button size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <MessageCircleQuestion aria-hidden="true" />
        What is AiMY doing?
      </Button>
      {open ? (
        <p role="status" className="max-w-[40rem] text-xs text-ink">
          {describeRun({ plan, steps, waiting, running })}
        </p>
      ) : null}
    </div>
  )
}


const BANNER = {
  working: { Icon: null, ground: "bg-w04", ink: "text-ink", say: (t: string) => `AiMY is still working on ${t}`, act: "Watch it work" },
  waiting: { Icon: CircleHelp, ground: "bg-brand-dim", ink: "text-ink", say: (t: string) => `AiMY needs your answer to carry on with ${t}`, act: "Answer AiMY" },
  done: { Icon: ArrowRight, ground: "bg-ok-bg", ink: "text-ok-text", say: (t: string) => `AiMY finished ${t}`, act: "See what it did" },
  failed: { Icon: CircleHelp, ground: "bg-err-bg", ink: "text-err-text", say: (t: string) => `AiMY couldn't finish ${t}`, act: "See where it stopped" },
} as const

type RunBannerProps = {
  /** Where the run stands: working, waiting for the person, done or failed. It picks the words, the colour and the one action. */
  state: keyof typeof BANNER
  /** While working: when its last step or word arrived. After stuckAfter minutes of nothing, it says it has gone quiet. */
  quietSince?: Date | number
  /** Minutes of nothing new before a working run reads as stuck. Default 3. */
  stuckAfter?: number
  /** Stop the run: offered when it has gone quiet. */
  onStop?: () => void
  /** What the run is about: "Kestrel's renewal". */
  task: string
  /** When it started (working) or started waiting (waiting). */
  since?: Date | number
  /** Takes the person to the run: the banner's one action. */
  onOpen: () => void
  className?: string
}

/** The time now, moving on each minute, so "waiting 5 minutes" stays true. */
function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

export function RunBanner({ state, task, since: at, quietSince, stuckAfter = 3, onStop, onOpen, className }: RunBannerProps) {
  const now = useNow()
  const stuck = state === "working" && quietSince !== undefined && now - +quietSince > stuckAfter * 60000
  if (stuck) return <StuckBanner task={task} quiet={since(quietSince, now)} onStop={onStop} onOpen={onOpen} className={className} />
  const b = BANNER[state]
  const long = at !== undefined && now - +at > 10 * 60000
  return (
    <div
      data-slot="run-banner"
      data-state={state}
      role="status"
      className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg px-4 py-2.5 text-meta", b.ground, className)}
    >
      <span className="flex min-w-0 flex-1 basis-60 items-start gap-2">
        <span className="flex h-[1lh] shrink-0 items-center">
          {b.Icon ? <b.Icon className={cn("size-4", b.ink)} aria-hidden="true" /> : <span className="mini-spin" aria-hidden="true" />}
        </span>
        <span className={cn("font-semibold [overflow-wrap:anywhere]", b.ink)}>
          {b.say(task)}
          {at !== undefined && (state === "working" || long) ? (
            <span className="font-medium text-ink-secondary">
              {" "}
              · {state === "waiting" ? "waiting" : "for"} {since(at, now)}
            </span>
          ) : null}
        </span>
      </span>
      <Button size="sm" variant={state === "waiting" ? "brand" : "ghost"} onClick={onOpen}>
        {b.act}
      </Button>
    </div>
  )
}

function StuckBanner({ task, quiet, onStop, onOpen, className }: { task: string; quiet: string; onStop?: () => void; onOpen: () => void; className?: string }) {
  return (
    <div data-slot="run-banner" data-state="stuck" role="status" className={cn("flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-warn-bg px-4 py-2.5 text-meta", className)}>
      <span className="flex min-w-0 flex-1 basis-60 items-start gap-2">
        <span className="flex h-[1lh] shrink-0 items-center">
          <TriangleAlert className="size-4 text-warn-text" aria-hidden="true" />
        </span>
        <span className="font-semibold text-warn-text [overflow-wrap:anywhere]">
          AiMY hasn&apos;t moved on {task} for {quiet}
        </span>
      </span>
      <span className="flex flex-wrap gap-2">
        {onStop ? (
          <Button size="sm" variant="warn" onClick={onStop}>
            Stop it
          </Button>
        ) : null}
        <Button size="sm" onClick={onOpen}>
          See where it is
        </Button>
      </span>
    </div>
  )
}
