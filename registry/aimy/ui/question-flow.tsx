"use client"

import { ArrowLeft } from "lucide-react"
import { useId, useState } from "react"
import { Button } from "@/components/button"
import { Textarea } from "@/components/textarea"
import { OptionList } from "@/components/option-list"
import { cn } from "@/lib/utils"
import { useAnnounce } from "@/lib/announce"

// Several questions from AiMY, one at a time, where an answer can lead to a
// different next question (Tool UI's Question Flow; shadcn's Questionnaire).
// "2 of 4" says where the person is; a choice moves on in one click; Back
// keeps every answer; the last answer sends them all together. Answered, the
// flow stays in the thread as the questions and answers, read back.
//
//   <QuestionFlow questions={[
//     { id: "who", question: "Who is the email to?", options: [{ value: "dana", label: "Dana Whitfield" }, …] },
//     { id: "tone", question: "How formal?", options: […], next: (a) => (a.who === "dana" ? "when" : null) },
//     { id: "when", question: "Anything to mention?", kind: "text", optional: true },
//   ]} onSubmit={(answers) => send(answers)} />

export type Question = {
  id: string
  question: string
  /** "choice" (default with options), "choices" (several), or "text". */
  kind?: "choice" | "choices" | "text"
  options?: { value: string; label: string; description?: string }[]
  optional?: boolean
  /** The next question's id from the answers so far; null ends the flow. Default: the next in the list. */
  next?: (answers: Record<string, string | string[]>) => string | null
}

type QuestionFlowProps = {
  questions: Question[]
  onSubmit: (answers: Record<string, string | string[]>) => void
  /** Already answered (from history): shown as the record. */
  answered?: Record<string, string | string[]>
  className?: string
}

const shown = (q: Question, a: string | string[] | undefined) => {
  if (a === undefined || a === "" || (Array.isArray(a) && !a.length)) return "Skipped"
  const vals = Array.isArray(a) ? a : [a]
  return vals.map((v) => q.options?.find((o) => o.value === v)?.label ?? v).join(", ")
}

export function QuestionFlow({ questions, onSubmit, answered, className }: QuestionFlowProps) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [path, setPath] = useState<string[]>(questions[0] ? [questions[0].id] : [])
  const [sent, setSent] = useState(false)
  const [draft, setDraft] = useState("")
  // Which question is open, said as the flow moves on.
  const open = questions.find((q) => q.id === path.at(-1))
  useAnnounce(open && !sent && !answered ? `Question ${path.length}${questions.some((q) => q.next) ? "" : ` of ${questions.length}`}` : undefined)
  const tid = useId()
  const record = answered ?? (sent ? answers : null)

  if (record) {
    const asked = questions.filter((q) => Object.hasOwn(record, q.id))
    return (
      <dl data-slot="question-flow" className={cn("flex flex-col gap-2 rounded-lg border border-edge bg-w03 p-3 text-xs", className)}>
        {asked.map((q) => (
          <div key={q.id}>
            <dt className="text-ink-secondary">{q.question}</dt>
            <dd className="font-semibold text-ink [overflow-wrap:anywhere]">{shown(q, record[q.id])}</dd>
          </div>
        ))}
      </dl>
    )
  }

  const current = questions.find((q) => q.id === path.at(-1))
  if (!current) return null
  const kind = current.kind ?? (current.options?.length ? "choice" : "text")
  const advance = (value: string | string[]) => {
    const next = { ...answers, [current.id]: value }
    setAnswers(next)
    setDraft("")
    const i = questions.indexOf(current)
    const nextId = current.next ? current.next(next) : (questions[i + 1]?.id ?? null)
    if (nextId && questions.some((q) => q.id === nextId) && !path.includes(nextId)) setPath([...path, nextId])
    else {
      // The answers that belong to this route only: a branch not taken leaves no answer behind.
      const route = Object.fromEntries(Object.entries(next).filter(([k]) => path.includes(k)))
      setSent(true)
      setAnswers(route)
      onSubmit(route)
    }
  }
  const step = path.length
  // The total is a guess when answers branch: say "about" only when it might change.
  const branches = questions.some((q) => q.next)
  return (
    <section data-slot="question-flow" aria-labelledby={tid} className={cn("flex flex-col gap-3 rounded-lg border border-edge bg-w03 p-3", className)}>
      <p className="flex items-center justify-between gap-3 text-2xs font-semibold text-ink-secondary tabular-nums">
        <span>
          Question {step}
          {branches ? "" : ` of ${questions.length}`}
        </span>
        {step > 1 ? (
          <Button
            size="sm"
            variant="text"
            onClick={() => {
              const back = path.slice(0, -1)
              setPath(back)
              const prev = answers[back.at(-1)!]
              setDraft(typeof prev === "string" ? prev : "")
            }}
          >
            <ArrowLeft className="rtl:-scale-x-100" aria-hidden="true" />
            Back
          </Button>
        ) : null}
      </p>
      <p id={tid} className="text-meta font-semibold text-ink">
        {current.question}
      </p>
      {kind === "text" ? (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (draft.trim() || current.optional) advance(draft.trim())
          }}
        >
          <Textarea aria-labelledby={tid} rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="flex gap-2">
            <Button size="sm" variant="brand" type="submit" aria-disabled={(!draft.trim() && !current.optional) || undefined}>
              Next
            </Button>
            {current.optional ? (
              <Button size="sm" type="button" onClick={() => advance("")}>
                Skip this one
              </Button>
            ) : null}
          </div>
        </form>
      ) : (
        <OptionList key={current.id} options={current.options ?? []} multiple={kind === "choices"} onPick={(v) => advance(kind === "choices" ? v : v[0]!)} />
      )}
    </section>
  )
}
