"use client"

import { Lock } from "lucide-react"
import { useId } from "react"
import { Input } from "@/components/input"
import { Segmented } from "@/components/segmented"
import { toast } from "@/components/toast"
import type { ActionLevel, ActionRule } from "@/lib/agent-run"
import { cn } from "@/lib/utils"

// Which of AiMY's actions it may take without asking, tool by tool: the
// agent-side twin of the bridge's AskPolicy. Each row is one kind of action
// with three answers: Always ask; Ask over a limit (an amount the person
// sets, such as over £500); Do it, then tell me (it acts, the toast offers
// Undo). Anything that can't be undone, or touches scoring, compliance or
// permissions, is locked to asking and says why. Every change says so in a
// toast with Undo.
//
// The rules drive the agent: toInterruptOn(rules, toolNames) is LangChain's interrupt_on
// (limits go to the backend's `when` check), shouldAsk(rules, name, args)
// answers the same question in a JavaScript backend, and the same rules drive
// the agent bridge on the page (<AgentProvider rules={rules}>). One setting,
// whichever way AiMY acts.
//
//   <ActionAutonomy rules={rules} onChange={setRules} />

type ActionAutonomyProps = {
  rules: ActionRule[]
  onChange: (rules: ActionRule[]) => void
  /** Which answers each row offers. Default ask, over (where a rule has a limit) and tell; add "log" to offer Do it, keep a log. */
  levels?: ActionLevel[]
  className?: string
}

const OPTIONS: { value: ActionLevel; label: string }[] = [
  { value: "ask", label: "Always ask" },
  { value: "over", label: "Ask over a limit" },
  { value: "tell", label: "Do it, then tell me" },
  { value: "log", label: "Do it, keep a log" },
]

const said = (r: ActionRule) =>
  r.level === "ask"
    ? `AiMY will always ask before: ${r.label.toLowerCase()}`
    : r.level === "tell"
      ? `AiMY will do it, then tell you: ${r.label.toLowerCase()}`
      : r.level === "log"
        ? `AiMY will do it and keep a log: ${r.label.toLowerCase()}`
        : `AiMY will ask over ${r.limit?.unit ?? ""}${r.limit?.over.toLocaleString("en-GB") ?? ""}: ${r.label.toLowerCase()}`

export function ActionAutonomy({ rules, onChange, levels = ["ask", "over", "tell"], className }: ActionAutonomyProps) {
  const set = (i: number, next: ActionRule) => {
    const was = rules
    onChange(rules.map((r, j) => (j === i ? next : r)))
    toast(said(next), { onUndo: () => onChange(was) })
  }
  return (
    <ul
      data-slot="action-autonomy"
      aria-label="What AiMY may do without asking"
      className={cn("flex flex-col divide-y divide-hairline rounded-lg border border-edge bg-card", className)}
    >
      {rules.map((r, i) => (
        <Row key={r.name} rule={r} levels={levels} onSet={(next) => set(i, next)} />
      ))}
    </ul>
  )
}

function Row({ rule: r, levels, onSet }: { rule: ActionRule; levels: ActionLevel[]; onSet: (r: ActionRule) => void }) {
  const limitId = useId()
  return (
    <li className="@container flex flex-col gap-2 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="min-w-0 flex-1 basis-56 text-xs font-semibold text-ink [overflow-wrap:anywhere]">{r.label}</span>
        {r.locked ? (
          <span className="flex min-w-0 flex-1 basis-56 items-start gap-1.5 text-xs font-semibold text-ink-secondary">
            <span className="flex h-[1lh] shrink-0 items-center">
              <Lock className="size-3.5" aria-hidden="true" />
            </span>
            <span className="[overflow-wrap:anywhere]">Always asks · {r.locked}</span>
          </span>
        ) : (
          // Three choices in a row while there is room; one under another on a narrow column (the form changes, it is never squeezed).
          <Segmented
            className="@max-[26rem]:w-full @max-[26rem]:flex-col @max-[26rem]:items-stretch @max-[26rem]:rounded-lg"
            label={r.label}
            options={OPTIONS.filter((o) => (levels.includes(o.value) || o.value === r.level) && (o.value !== "over" || r.limit))}
            value={r.level}
            onValueChange={(v) => onSet({ ...r, level: v as ActionLevel })}
          />
        )}
      </div>
      {!r.locked && r.level === "over" && r.limit ? (
        <form
          className="flex flex-wrap items-center gap-2 text-xs text-ink"
          onSubmit={(e) => {
            e.preventDefault()
            const v = Number(String(new FormData(e.currentTarget).get("over")).replace(/[,\s]/g, ""))
            if (Number.isFinite(v) && v >= 0 && r.limit) onSet({ ...r, limit: { ...r.limit, over: v } })
          }}
        >
          <label htmlFor={limitId}>AiMY asks when it is over</label>
          <span className="inline-flex items-center gap-1">
            {r.limit.unit ? <span aria-hidden="true">{r.limit.unit}</span> : null}
            <Input
              id={limitId}
              name="over"
              inputMode="decimal"
              defaultValue={r.limit.over.toLocaleString("en-GB")}
              onBlur={(e) => e.currentTarget.form?.requestSubmit()}
              // As wide as its number, never cutting a digit off.
              className="w-auto min-w-24 tabular-nums [field-sizing:content]"
            />
          </span>
        </form>
      ) : null}
    </li>
  )
}
