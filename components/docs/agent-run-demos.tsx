"use client"

import { useEffect, useRef, useState } from "react"
import { CodeBlock } from "@/components/docs/page"
import {
  stepsFromToolCalls,
  toResume,
  type DescribeTool,
  type PlanItem,
  type ReviewAction,
  type ReviewDecision,
  type ToolCallLike,
} from "@/registry/aimy/lib/agent-run"
import { ActionReview } from "@/registry/aimy/ui/action-review"
import { AgentPlan } from "@/registry/aimy/ui/agent-plan"
import { AgentSteps } from "@/registry/aimy/ui/agent-steps"
import { Button } from "@/registry/aimy/ui/button"
import { Message } from "@/registry/aimy/ui/message"
import { Reasoning } from "@/registry/aimy/ui/reasoning"
import { StreamingText } from "@/registry/aimy/ui/streaming-text"

/* ---------- A whole run ---------- */

const SUMMARY = [
  "The person wants Kestrel's contract renewed and Dana told. I should find the current contract first, so the email names the right end date.",
  "The contract ends on 31 December and Dana is the owner on record. I'll draft a short email in her own style and ask before sending it, because it goes outside the company.",
]

export const EMAIL: ReviewAction = {
  name: "send_email",
  title: "Send the renewal email to Dana Whitfield?",
  verb: "Send the email",
  args: {
    to: "dana.whitfield@kestrel.example",
    subject: "Renewing your annual plan",
    body: "Hi Dana,\n\nYour plan ends on 31 December. I've set up the renewal on the same terms; reply and I'll send the order form.\n\nBest,\nEngy",
  },
  labels: { to: "To", subject: "Subject", body: "Email" },
  allowed: ["approve", "edit", "reject"],
}

export const describe: DescribeTool = ({ name, status }) => {
  const words: Record<string, [string, string]> = {
    search_contracts: ["Finding Kestrel's contract", "The 2025 annual plan, ending 31 December"],
    draft_email: ["Drafting the email to Dana", "Three lines, in Dana's own style"],
    send_email: ["Sending the email", "Sent to Dana Whitfield"],
  }
  const [label, result] = words[name] ?? [name, ""]
  return { label, result: status === "finished" ? result : undefined }
}

type Phase = 0 | 1 | 2 | 3 | 4 | 5

const PLAN: PlanItem[] = [
  { text: "Find Kestrel's contract", status: "pending" },
  { text: "Draft the renewal email", status: "pending" },
  { text: "Send it to Dana, once you say so", status: "pending" },
]

const statusAt = (p: Phase, i: number): PlanItem["status"] => {
  const at = p <= 1 ? 0 : p === 2 ? 1 : 2
  if (p >= 5 && i === 2) return "completed"
  return i < at ? "completed" : i === at && p >= 1 ? "in_progress" : "pending"
}

/** A run start to finish: the plan, the steps, the reasoning summary, AiMY asking before it sends, then the answer. */
export function AgentRunDemo() {
  const [phase, setPhase] = useState<Phase>(0)
  const [decision, setDecision] = useState<ReviewDecision | null>(null)
  const [seconds, setSeconds] = useState(0)
  const [answer, setAnswer] = useState("")
  const [full, setFull] = useState("")
  const [run, setRun] = useState(0)
  const timers = useRef<number[]>([])
  // The clock runs while AiMY works, and holds while it waits for the person.
  const working = useRef(true)
  useEffect(() => {
    working.current = phase < 4
  }, [phase])

  useEffect(() => {
    const t = timers.current
    const at = (ms: number, f: () => void) => t.push(window.setTimeout(f, ms))
    at(900, () => setPhase(1))
    at(2200, () => setPhase(2))
    at(3600, () => setPhase(3))
    at(4400, () => setPhase(4))
    const clock = window.setInterval(() => setSeconds((s) => (working.current ? s + 0.1 : s)), 100)
    return () => {
      t.forEach(window.clearTimeout)
      t.length = 0
      window.clearInterval(clock)
    }
  }, [run])

  const decide = (d: ReviewDecision[]) => {
    const first = d[0]
    if (!first) return
    setDecision(first)
    setPhase(5)
    const text =
      first.type === "reject"
        ? `I didn't send it.${first.message ? ` You said: “${first.message}”.` : ""} The draft is saved in Kestrel's notes, ready when you are.`
        : "Sent. Dana has the renewal email, and the order form goes out when she replies. I've set a follow-up for Friday in case she doesn't."
    setFull(text)
    const words = text.split(" ")
    let n = 0
    const tick = window.setInterval(() => {
      n += 2
      setAnswer(words.slice(0, n).join(" "))
      if (n >= words.length) window.clearInterval(tick)
    }, 70)
    timers.current.push(tick)
  }

  const replay = () => {
    setPhase(0)
    setDecision(null)
    setSeconds(0)
    setAnswer("")
    setFull("")
    setRun((r) => r + 1)
  }

  const rejected = decision?.type === "reject"
  const plan: PlanItem[] = PLAN.map((it, i) => ({
    ...it,
    status: rejected && i === 2 ? "pending" : statusAt(phase, i),
    ...(rejected && i === 2 ? { note: "You said not to send it yet" } : {}),
  }))
  const calls: ToolCallLike[] = [
    ...(phase >= 1 ? [{ name: "search_contracts", callId: "c1", status: phase >= 2 ? "finished" : "running" }] : []),
    ...(phase >= 2 ? [{ name: "draft_email", callId: "c2", status: phase >= 3 ? "finished" : "running" }] : []),
    ...(phase >= 5 && !rejected ? [{ name: "send_email", callId: "c3", status: "finished" }] : []),
  ]
  const thinking = phase < 4
  const summary = phase === 0 ? "" : phase < 3 ? SUMMARY[0] : SUMMARY.join("\n\n")
  const done = phase === 5 && full !== "" && answer === full

  return (
    <div className="flex flex-col gap-4">
      <Message speaker="user" author={{ name: "Engy Hassan" }}>
        Renew Kestrel&apos;s contract and tell Dana.
      </Message>
      <Message
        speaker="aimy"
        status={phase < 5 || !answer ? "thinking" : done ? "done" : "streaming"}
        thinkingLabel={phase === 4 ? "Waiting for you" : ["Reading the request", "Working on it"]}
        before={
          <>
            <AgentPlan items={phase >= 1 ? plan : []} planning={phase === 0} />
            <Reasoning text={summary} streaming={thinking} />
            {calls.length ? (
              <AgentSteps
                steps={stepsFromToolCalls(calls, describe)}
                live={phase < 4}
                title="Working on Kestrel's renewal"
                doneTitle={phase === 4 ? "Ready for you" : "Done"}
                seconds={seconds}
                note="You can close this. It keeps going, and AiMY will ask before it sends anything."
              />
            ) : null}
            {phase >= 4 ? <ActionReview actions={[EMAIL]} onSubmit={decide} resolvedBy={decision ? "Engy · just now" : undefined} /> : null}
          </>
        }
      >
        <StreamingText text={answer} streaming={!done} />
      </Message>
      <Button size="sm" className="self-start" onClick={replay}>
        Run it again
      </Button>
    </div>
  )
}

/* ---------- The plan alone ---------- */

export function AgentPlanDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <AgentPlan
        items={[
          { text: "Read the 14 open tickets", status: "completed" },
          { text: "Group them by cause", status: "in_progress" },
          { text: "Draft a reply for each group", status: "pending" },
        ]}
      />
      <AgentPlan
        earlier
        items={[
          { text: "Pull last quarter's calls", status: "completed" },
          { text: "Compare with this quarter", status: "pending", note: "The call log didn't answer. AiMY will try again." },
          { text: "Write the summary", status: "pending" },
        ]}
      />
      <AgentPlan items={[]} planning />
      <AgentPlan
        items={[
          { text: "Check the inputs", status: "completed" },
          { text: "Calculate the total", status: "completed" },
          { text: "Verify the result", status: "completed" },
        ]}
      />
    </div>
  )
}

/* ---------- Asking before acting ---------- */

const BATCH: ReviewAction[] = [
  {
    name: "update_deal_stage",
    title: "Move Kestrel Logistics to Negotiation?",
    verb: "Move the deal",
    args: { deal: "Kestrel Logistics, annual plan", stage: "Negotiation" },
    labels: { deal: "Deal", stage: "New stage" },
    allowed: ["approve", "reject"],
  },
  {
    name: "ask_user",
    title: "Which day suits you for the follow-up call with Dana?",
    args: {},
    description: "AiMY needs this to book the call.",
    allowed: ["respond", "reject"],
  },
]

export function ActionReviewDemo() {
  const [key, setKey] = useState(0)
  const [sent, setSent] = useState<{ one?: object; batch?: object }>({})
  return (
    <div key={key} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-ink">One action, with every answer</p>
        <ActionReview actions={[EMAIL]} onSubmit={(d) => setSent((s) => ({ ...s, one: toResume(d, [EMAIL]) }))} />
        {sent.one ? <CodeBlock what="the resume value">{JSON.stringify(sent.one, null, 2)}</CodeBlock> : null}
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-ink">A batch: a risky action (go ahead or not) and a question</p>
        <ActionReview actions={BATCH} onSubmit={(d) => setSent((s) => ({ ...s, batch: toResume(d, BATCH) }))} />
        {sent.batch ? <CodeBlock what="the resume value">{JSON.stringify(sent.batch, null, 2)}</CodeBlock> : null}
      </div>
      <Button
        size="sm"
        className="self-start"
        onClick={() => {
          setSent({})
          setKey((k) => k + 1)
        }}
      >
        Ask again
      </Button>
    </div>
  )
}

/* ---------- A reasoning summary, streamed ---------- */

export function ReasoningStreamDemo() {
  const full = SUMMARY.join("\n\n")
  const [n, setN] = useState(0)
  const [run, setRun] = useState(0)
  useEffect(() => {
    const words = full.split(" ").length
    let i = 0
    const t = window.setInterval(() => {
      i += 1
      setN(i)
      if (i >= words) window.clearInterval(t)
    }, 90)
    return () => window.clearInterval(t)
  }, [run, full])
  const words = full.split(" ")
  const streaming = n < words.length
  return (
    <div className="flex flex-col gap-3">
      <Reasoning text={words.slice(0, n).join(" ")} streaming={streaming} />
      <Button
        size="sm"
        className="self-start"
        onClick={() => {
          setN(0)
          setRun((r) => r + 1)
        }}
      >
        Stream it again
      </Button>
    </div>
  )
}

/* ---------- How a turn ended ---------- */

export function TurnEndingsDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Message speaker="aimy" status="cut">
        Here are the calls that went to voicemail this week, oldest first: Priya Natarajan on Monday at 9:40, Youssef
        Amin on Monday at 11:15, Dana Whitfield on Tuesday at
      </Message>
      <Message speaker="aimy" status="refused" />
    </div>
  )
}
