"use client"

import { Ban, Check, MessageSquareReply, Pencil } from "lucide-react"
import { useId, useRef, useState } from "react"
import { AimyMark } from "@/components/aimy-mark"
import { Button } from "@/components/button"
import { Checkbox } from "@/components/checkbox"
import { Field } from "@/components/field"
import { Input } from "@/components/input"
import { Textarea } from "@/components/textarea"
import { toast } from "@/components/toast"
import { actionWords, isPersonsAct, since, type ReviewAction, type ReviewDecision } from "@/lib/agent-run"
import { cn } from "@/lib/utils"
import { useAnnounce } from "@/lib/announce"

// AiMY asks before it acts: an agent's human-in-the-loop interrupt (LangChain
// HumanInTheLoopMiddleware, Deep Agents interrupt_on) as cards in the thread,
// one per action, in the order the agent asked. Each card says what AiMY will
// do as a question, exactly what it will send (the arguments, named), and the
// answers that action allows:
//
// - approve: one click, the action's own verb ("Send the email"), brand.
// - edit: "Change it" turns the values into fields in place; "Go ahead with
//   changes" sends them. Keep edits small: a big change can make AiMY re-plan.
// - reject: "Don't do it", with an optional line saying what to do instead,
//   which goes back to AiMY so it doesn't simply try again.
// - respond: for an action that is a question to the person (an ask-user
//   tool), the card is the question and the answer field. Never offer it for
//   an action with side effects: AiMY would read the answer as the result.
//
// Every go-ahead must come from the person's own click or key: a click made by
// script on the page is ignored (isPersonsAct), so an agent can't approve its
// own actions. "Do it and stop asking" (onStopAsking) goes ahead and tells the
// app to stop asking for that kind of action, with Undo; it is offered only
// where the values can be changed, never for what can't be undone. After five
// go-aheads in a row with nothing changed (approvedInARow), the card says so.
//
// A batch is answered card by card; each answer can be changed until the last
// one is given, and then they all go to AiMY together (LangChain takes one
// decision per action, never part of a batch). Answered, a card folds to one
// line saying what was decided, by whom and when, and stays in the thread as
// the record. It is never a modal or a side sheet: the work it is about stays
// in view.
//
//   const actions = reviewFromInterrupt(stream.interrupt, describe)
//   <ActionReview actions={actions}
//     onSubmit={(d) => stream.submit(null, { command: { resume: toResume(d, actions) } })} />

type ActionReviewProps = {
  actions: ReviewAction[]
  /** Called once, with one decision per action in order, when the last one is answered. */
  onSubmit: (decisions: ReviewDecision[]) => void
  /** Already answered (after a reload, or from history): shown as the record, read only. */
  resolved?: ReviewDecision[]
  /** Who answered and when, for the record: "Nour · 14:06". */
  resolvedBy?: string
  /** When AiMY asked. After ten minutes the cards say how long AiMY has been waiting, since a run may sit paused for days. */
  askedAt?: Date | number
  /**
   * Offer "Do it and stop asking" on actions whose values can be changed: go ahead, and set this kind of
   * action to act and tell (stopAsking(rules, action.name)). Return a function that puts the rule back,
   * for the toast's Undo.
   */
  onStopAsking?: (action: ReviewAction) => void | (() => void)
  /** How many times in a row the person said go ahead to this action unchanged (approvedInARow); from 5 the card offers to stop asking. */
  approvedInARow?: (action: ReviewAction) => number
  className?: string
}

/** A value as JSON text, for the edit fields (where it is checked before it is sent). */
const show = (v: unknown) =>
  typeof v === "string" ? v : typeof v === "number" || typeof v === "boolean" ? String(v) : JSON.stringify(v, null, 2)

/** A value as a person reads it: lists one item a line, objects as "label: value" lines, yes and no in words. Never raw JSON. */
function display(v: unknown, depth = 0): string {
  if (typeof v === "string") return v
  if (typeof v === "boolean") return v ? "Yes" : "No"
  if (typeof v === "number") return v.toLocaleString("en-GB")
  if (v === null || v === undefined) return "None"
  if (Array.isArray(v)) return v.length ? v.map((x) => display(x, depth + 1)).join(depth ? ", " : "\n") : "None"
  if (typeof v === "object") {
    const parts = Object.entries(v as Record<string, unknown>).map(([k, x]) => `${actionWords(k)}: ${display(x, depth + 1)}`)
    return parts.length ? parts.join(depth ? "; " : "\n") : "None"
  }
  return String(v)
}

const labelOf = (a: ReviewAction, key: string) => a.labels?.[key] ?? actionWords(key)

const titleOf = (a: ReviewAction) => a.title ?? `${actionWords(a.name)}?`

const isQuestion = (a: ReviewAction) => a.allowed.includes("respond") && !a.allowed.includes("approve")

function said(a: ReviewAction, d: ReviewDecision) {
  const verb = a.verb ? a.verb.charAt(0).toLowerCase() + a.verb.slice(1) : undefined
  switch (d.type) {
    case "approve":
      return { icon: Check, tone: "text-ok-text", text: verb ? `You let AiMY ${verb}` : "You said go ahead" }
    case "edit":
      return { icon: Pencil, tone: "text-ok-text", text: "You changed it, then said go ahead" }
    case "reject":
      return { icon: Ban, tone: "text-ink", text: d.message ? `You said no: “${d.message}”` : "You said no" }
    case "respond":
      return { icon: MessageSquareReply, tone: "text-ink", text: `You answered: “${d.message}”` }
  }
}

export function ActionReview({ actions, onSubmit, resolved, resolvedBy, askedAt, onStopAsking, approvedInARow, className }: ActionReviewProps) {
  const [now] = useState(() => Date.now())
  const waited = askedAt !== undefined && now - +askedAt > 10 * 60000 ? since(askedAt, now) : undefined
  const [answers, setAnswers] = useState<(ReviewDecision | undefined)[]>(() => actions.map(() => undefined))
  const [sent, setSent] = useState(false)
  // A new interrupt is a new review: start again (adjusting state when a prop changes, not in an effect).
  // Compared by content, so a parent that rebuilds the array on every render doesn't wipe the answers.
  const key = JSON.stringify(actions.map((a) => [a.name, a.args]))
  const [asked, setAsked] = useState(key)
  // What was asked, kept: once the answers are sent the agent resumes and its interrupt clears (actions
  // turn empty), but the answered cards stay in the thread as the record.
  const [kept, setKept] = useState(actions)
  if (asked !== key) {
    setAsked(key)
    // Cleared after sending: keep the record. Anything else, even the same question again, is a new review.
    if (!(sent && !actions.length)) {
      setKept(actions)
      setAnswers(actions.map(() => undefined))
      setSent(false)
    }
  }
  const shown = !actions.length && sent ? kept : actions
  const record = resolved ?? (sent ? (answers as ReviewDecision[]) : undefined)
  const given = answers.filter(Boolean).length
  useAnnounce(shown.length > 1 && !record ? `${given} of ${shown.length} answered` : undefined)

  const answer = (i: number, d: ReviewDecision | undefined) => {
    if (record) return
    const next = shown.map((_, j) => (j === i ? d : answers[j]))
    setAnswers(next)
    if (d && next.every(Boolean)) {
      setSent(true)
      onSubmit(next as ReviewDecision[])
    }
  }

  if (!shown.length) return null
  const many = shown.length > 1
  return (
    <section
      data-slot="action-review"
      aria-label={record ? "What you decided" : "AiMY is waiting for your answer"}
      className={cn("flex flex-col gap-2", className)}
    >
      {waited && !record ? (
        <p className="text-xs font-semibold text-warn-text">AiMY has been waiting for your answer for {waited}. Nothing has run.</p>
      ) : null}
      {many && !record ? (
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs font-semibold text-ink">
          <span>AiMY wants to do {shown.length} things. Answer each; they go to AiMY together.</span>
          <span className="font-medium text-ink-secondary tabular-nums">
            {given} of {shown.length} answered
          </span>
        </p>
      ) : null}
      <ol className="flex flex-col gap-2">
        {shown.map((a, i) => (
          <li key={i}>
            <ReviewCard
              action={a}
              decision={record?.[i] ?? answers[i]}
              final={Boolean(record)}
              by={record ? resolvedBy : undefined}
              onDecide={(d) => answer(i, d)}
              onStopAsking={onStopAsking}
              streak={approvedInARow?.(a) ?? 0}
            />
          </li>
        ))}
      </ol>
      {sent && !resolved ? (
        <p className="sr-only" role="status">
          Sent to AiMY.
        </p>
      ) : null}
    </section>
  )
}

function ReviewCard({
  action,
  decision,
  final,
  by,
  onDecide,
  onStopAsking,
  streak,
}: {
  action: ReviewAction
  decision?: ReviewDecision
  final: boolean
  by?: string
  onDecide: (d: ReviewDecision | undefined) => void
  onStopAsking?: ActionReviewProps["onStopAsking"]
  streak: number
}) {
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState("")
  const noteId = useId()
  const question = isQuestion(action)
  // An answer from script on the page is not the person's: it is ignored, and said in development. Every
  // path is guarded, not only the go-ahead: a "no" carries free text the agent reads as an instruction.
  const fromPerson = (e: Act) => {
    if (isPersonsAct(e)) return true
    if (process.env.NODE_ENV !== "production") console.warn("AiMY ActionReview: an answer sent from script was ignored. Only a person's own click or key answers AiMY.")
    return false
  }
  // Stop asking is for actions whose values can be changed; what can't be undone always asks.
  const canStop = Boolean(onStopAsking) && action.allowed.includes("approve") && action.allowed.includes("edit")
  const stop = (e: React.MouseEvent) => {
    if (!fromPerson(e) || !onStopAsking) return
    onDecide({ type: "approve" })
    const putBack = onStopAsking(action)
    toast("AiMY won't ask about these again", {
      sub: actionWords(action.name),
      ...(typeof putBack === "function" ? { onUndo: putBack } : {}),
    })
  }

  if (decision) {
    const s = said(action, decision)
    const Icon = s.icon
    return (
      <div
        role="group"
        aria-label={titleOf(action)}
        className="flex items-start gap-2 rounded-lg border border-edge px-3 py-2 text-xs transition-[background-color] duration-(--t-slow) ease-out starting:bg-brand-dim"
      >
        <span className="flex h-[1lh] shrink-0 items-center">
          <Icon className={cn("size-3.5", s.tone)} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink [overflow-wrap:anywhere]">{titleOf(action).replace(/\?$/, "")}</p>
          <p className={cn("font-medium [overflow-wrap:anywhere]", s.tone)}>
            {s.text}
            {by ? <span className="text-ink-secondary"> · {by}</span> : null}
          </p>
        </div>
        {!final ? (
          <Button size="sm" variant="text" onClick={(e) => fromPerson(e) && onDecide(undefined)}>
            Change your answer
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <div
      role="group"
      aria-label={titleOf(action)}
      className="flex items-start gap-3 rounded-lg border border-edge bg-brand-dim p-3 transition-[opacity,translate] duration-(--t-slow) ease-out starting:translate-y-1 starting:opacity-0"
    >
      <span className="flex h-[1lh] shrink-0 items-center text-meta">
        <AimyMark title="" className="h-3.5 w-3" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div>
          <p className="text-meta font-semibold text-ink [overflow-wrap:anywhere]">{titleOf(action)}</p>
          {action.description ? (
            <p className="mt-0.5 text-xs text-ink-secondary [overflow-wrap:anywhere]">{action.description}</p>
          ) : null}
          {action.expiresAt !== undefined ? <Deadline at={action.expiresAt} /> : null}
        </div>
        {editing ? (
          <EditArgs
            action={action}
            fromPerson={fromPerson}
            onCancel={() => setEditing(false)}
            onSave={(args) => {
              setEditing(false)
              const same = JSON.stringify(args) === JSON.stringify(action.args)
              onDecide(same ? { type: "approve" } : { type: "edit", args })
            }}
          />
        ) : (
          <>
            {question ? null : <Args action={action} />}
            {question ? (
              <form
                className="flex flex-col gap-2"
                // The answer is sent by the button's own click, not the form's submit: a submit started from script
                // (form.requestSubmit()) arrives marked as trusted, a click from script doesn't.
                onSubmit={(e) => e.preventDefault()}
              >
                <Field label="Your answer" id={noteId}>
                  <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="brand"
                    type="submit"
                    aria-disabled={!note.trim() || undefined}
                    onClick={(e) => {
                      if (fromPerson(e) && note.trim()) onDecide({ type: "respond", message: note.trim() })
                    }}
                  >
                    Send your answer
                  </Button>
                  {action.allowed.includes("reject") ? (
                    <Button size="sm" type="button" onClick={(e) => fromPerson(e) && onDecide({ type: "reject" })}>
                      Skip this question
                    </Button>
                  ) : null}
                </div>
              </form>
            ) : (
              <>
                {canStop && streak >= 5 ? (
                  <p className="text-xs text-ink">
                    You said go ahead to the last {streak} of these with nothing changed.
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  {action.allowed.includes("approve") ? (
                    // An agent's verb can be long: the button wraps rather than run past the card.
                    <Button
                      size="sm"
                      variant="brand"
                      className="h-auto max-w-full py-1 text-start whitespace-normal [overflow-wrap:anywhere]"
                      onClick={(e) => fromPerson(e) && onDecide({ type: "approve" })}
                    >
                      {action.verb ?? "Go ahead"}
                    </Button>
                  ) : null}
                  {canStop ? (
                    <Button size="sm" onClick={stop}>
                      {streak >= 5 ? "Stop asking for these" : "Do it and stop asking"}
                    </Button>
                  ) : null}
                  {action.allowed.includes("edit") ? (
                    <Button size="sm" onClick={(e) => fromPerson(e) && setEditing(true)}>
                      Change it
                    </Button>
                  ) : null}
                  {action.allowed.includes("reject") ? (
                    <Button
                      size="sm"
                      onClick={(e) => fromPerson(e) && onDecide({ type: "reject", ...(note.trim() ? { message: note.trim() } : {}) })}
                    >
                      Don&apos;t do it
                    </Button>
                  ) : null}
                </div>
                {action.allowed.includes("reject") ? (
                  <Field label="What should AiMY do instead?" optional id={noteId}>
                    <Input
                      variant="line"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && note.trim()) {
                          e.preventDefault()
                          if (fromPerson(e)) onDecide({ type: "reject", message: note.trim() })
                        }
                      }}
                    />
                  </Field>
                ) : null}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

/** When AiMY stops waiting, in words: by a time today, or by a day. Said once it is drawn, not ticking. */
function Deadline({ at }: { at: string | number | Date }) {
  const [now] = useState(() => Date.now())
  const when = new Date(at)
  if (Number.isNaN(+when)) return null
  const late = +when <= now
  const sameDay = when.toDateString() === new Date(now).toDateString()
  const time = when.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
  const day = when.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
  return (
    <p className="mt-0.5 text-xs font-semibold text-warn-text">
      {late ? "AiMY stopped waiting for this answer; it moved on without it." : `AiMY waits until ${sameDay ? time : `${day}, ${time}`}, then moves on without it.`}
    </p>
  )
}

/** Exactly what AiMY will send, named, so the person says yes to the values and not only to a sentence. */
function Args({ action }: { action: ReviewAction }) {
  const rows = Object.entries(action.args).filter(([, v]) => v !== undefined && v !== null && v !== "")
  if (!rows.length) return null
  return (
    // Side by side while the card has room; each label above its value on a narrow card, so the values keep the width.
    <div className="@container">
      <dl className="grid grid-cols-1 gap-x-3 gap-y-1 text-xs @min-[22rem]:grid-cols-[auto_minmax(0,1fr)]">
        {rows.map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="text-ink-secondary">{labelOf(action, k)}</dt>
            <dd className="mb-1 font-semibold whitespace-pre-wrap text-ink [overflow-wrap:anywhere] @min-[22rem]:mb-0">{display(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** An event, or the part of one that says whether the person made it. */
type Act = Parameters<typeof isPersonsAct>[0]

type Draft = Record<string, string | boolean>

/** The values as fields: words, numbers and yes/no as themselves; anything nested as JSON, checked before it is sent. */
function EditArgs({
  action,
  onSave,
  onCancel,
  fromPerson,
}: {
  action: ReviewAction
  onSave: (args: Record<string, unknown>) => void
  onCancel: () => void
  fromPerson: (e: Act) => boolean
}) {
  const entries = Object.entries(action.args)
  const [draft, setDraft] = useState<Draft>(() =>
    Object.fromEntries(
      entries.map(([k, v]) => [k, typeof v === "boolean" ? v : show(v)])
    )
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  // Whether the person started this submit: their click on the button or Enter in a field. The submit
  // event can't say, because one started from script (form.requestSubmit(), button.click()) arrives
  // marked as trusted in Chrome; only the click or key that started it tells the person from script.
  const byPerson = useRef(false)
  const save = () => {
    const out: Record<string, unknown> = {}
    const bad: Record<string, string> = {}
    for (const [k, v] of entries) {
      const d = draft[k]
      if (typeof v === "boolean") out[k] = d
      else if (typeof v === "number") {
        const n = Number(d)
        if (String(d).trim() === "" || !Number.isFinite(n)) bad[k] = "Enter a number."
        else out[k] = n
      } else if (typeof v === "string") out[k] = d
      else {
        try {
          out[k] = JSON.parse(String(d))
        } catch {
          bad[k] = "This isn't valid JSON. Check the brackets and quotes."
        }
      }
    }
    setErrors(bad)
    if (!Object.keys(bad).length) onSave(out)
  }
  return (
    <form
      className="flex flex-col gap-3"
      // Enter in a field submits during its keydown; the key's release ends the window.
      onKeyDownCapture={(e) => {
        if (e.key === "Enter" && isPersonsAct(e)) byPerson.current = true
      }}
      onKeyUpCapture={() => (byPerson.current = false)}
      onSubmit={(e) => {
        e.preventDefault()
        const ok = byPerson.current
        byPerson.current = false
        if (ok || fromPerson({ isTrusted: false })) save()
      }}
    >
      {entries.map(([k, v]) =>
        typeof v === "boolean" ? (
          <Checkbox
            key={k}
            label={labelOf(action, k)}
            checked={draft[k] === true}
            onCheckedChange={(c) => setDraft((d) => ({ ...d, [k]: c === true }))}
          />
        ) : (
          <Field key={k} label={labelOf(action, k)} error={errors[k]}>
            {typeof v === "string" && v.length <= 60 && !v.includes("\n") ? (
              <Input value={String(draft[k])} onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))} />
            ) : typeof v === "number" ? (
              <Input
                inputMode="decimal"
                value={String(draft[k])}
                onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}
              />
            ) : (
              <Textarea
                value={String(draft[k])}
                rows={Math.min(8, String(draft[k]).split("\n").length + 1)}
                className={typeof v === "string" ? undefined : "font-mono text-xs"}
                onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}
              />
            )}
          </Field>
        )
      )}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="brand" type="submit" onClick={(e) => {
            if (isPersonsAct(e)) byPerson.current = true
          }}
        >
          Go ahead with changes
        </Button>
        <Button size="sm" type="button" onClick={onCancel}>
          Keep it as it was
        </Button>
      </div>
    </form>
  )
}
