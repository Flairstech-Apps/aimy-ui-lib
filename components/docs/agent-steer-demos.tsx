"use client"

import { Ticket } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { describe, EMAIL } from "@/components/docs/agent-run-demos"
import { CodeBlock } from "@/components/docs/page"
import { streamWords, useMockStream, type MockEvent } from "@/registry/aimy/lib/agent-mock"
import {
  endedAs,
  planFromTodos,
  planToTodos,
  reasoningFrom,
  reviewFromInterrupt,
  shouldAsk,
  stepsFromToolCalls,
  textFrom,
  toInterruptOn,
  toResume,
  type ActionRule,
  type PlanItem,
  type ReviewAction,
} from "@/registry/aimy/lib/agent-run"
import { ActionAutonomy } from "@/registry/aimy/ui/action-autonomy"
import { ActionReview } from "@/registry/aimy/ui/action-review"
import { AgentPlan } from "@/registry/aimy/ui/agent-plan"
import { AnswerOrigin, AnswerPart } from "@/registry/aimy/ui/answer-origin"
import { AnswerVersions } from "@/registry/aimy/ui/answer-versions"
import { Button } from "@/registry/aimy/ui/button"
import { HelperAgents } from "@/registry/aimy/ui/helper-agents"
import { Input } from "@/registry/aimy/ui/input"
import { Message } from "@/registry/aimy/ui/message"
import { QueuedMessages, useMessageQueue } from "@/registry/aimy/ui/message-queue"
import { Reasoning } from "@/registry/aimy/ui/reasoning"
import { RunBanner, RunStatus } from "@/registry/aimy/ui/run-status"
import { StreamingText } from "@/registry/aimy/ui/streaming-text"
import { toast } from "@/registry/aimy/ui/toast"
import { ToolResults } from "@/registry/aimy/ui/tool-results"
import { WidgetFrame } from "@/registry/aimy/ui/widget-frame"

/* ---------- Steering: the plan, the queue, where it stands ---------- */

export function PlanSteerDemo() {
  const [items, setItems] = useState<PlanItem[]>([
    { text: "Read the 14 open tickets", status: "completed" },
    { text: "Group them by cause", status: "in_progress" },
    { text: "Draft a reply for each group", status: "pending" },
    { text: "Flag the ones that need a refund", status: "pending" },
  ])
  return (
    <div className="flex flex-col gap-3">
      <AgentPlan items={items} onChange={setItems} />
      <CodeBlock what="what goes back to AiMY">{JSON.stringify({ todos: planToTodos(items) }, null, 2)}</CodeBlock>
    </div>
  )
}

export function QueueDemo() {
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<string[]>([])
  const [text, setText] = useState("")
  const timer = useRef<number | undefined>(undefined)
  const run = (t: string) => {
    setSent((s) => [...s, t])
    setBusy(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setBusy(false), 5000)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const queue = useMessageQueue(busy, run)
  return (
    <div className="flex flex-col gap-3">
      {sent.length ? (
        <ol className="flex flex-col gap-1 text-xs text-ink">
          {sent.map((s, i) => (
            <li key={i}>
              Sent: {s}
              {busy && i === sent.length - 1 ? <span className="text-ink-secondary"> · AiMY is working on it</span> : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs text-ink-secondary">Send one, then send more while AiMY works on it.</p>
      )}
      <QueuedMessages
        queue={queue}
        onSendNow={(id) => {
          window.clearTimeout(timer.current)
          queue.sendNow(id)
          setBusy(false)
        }}
      />
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          if (busy) queue.add(text)
          else run(text.trim())
          setText("")
        }}
      >
        <Input aria-label="Ask AiMY" value={text} onChange={(e) => setText(e.target.value)} />
        <Button type="submit" variant="brand">
          {busy ? "Queue it" : "Send"}
        </Button>
      </form>
    </div>
  )
}

const HALF_PLAN: PlanItem[] = [
  { text: "Find Kestrel's contract", status: "completed" },
  { text: "Draft the renewal email", status: "in_progress" },
  { text: "Send it to Dana", status: "pending" },
]

export function RunStatusDemo() {
  const minute = 60000
  const [t0] = useState(() => Date.now())
  return (
    <div className="flex flex-col gap-4">
      <RunStatus running plan={HALF_PLAN} steps={[{ label: "Drafting the email to Dana", state: "live" }]} />
      <RunBanner state="working" task="Kestrel's renewal" since={t0 - 3 * minute} onOpen={() => toast("Opened the canvas")} />
      <RunBanner
        state="working"
        task="the ticket summary"
        since={t0 - 20 * minute}
        quietSince={t0 - 7 * minute}
        onStop={() => toast("Stopped the run")}
        onOpen={() => toast("Opened where it is")}
      />
      <RunBanner state="waiting" task="Kestrel's renewal" since={t0 - 130 * minute} onOpen={() => toast("Opened the review")} />
      <RunBanner state="done" task="Kestrel's renewal" onOpen={() => toast("Opened the answer")} />
      <RunBanner state="failed" task="the ticket summary" onOpen={() => toast("Opened where it stopped")} />
    </div>
  )
}

/* ---------- Long runs: helpers, versions ---------- */

export function HelperAgentsDemo() {
  return (
    <div className="flex flex-col gap-6">
      <HelperAgents
        helpers={[
          {
            id: "h1",
            name: "Researcher",
            task: "Find Kestrel's last three support tickets",
            status: "done",
            latest: "Three tickets, all about late invoices; the last was closed on 2 November.",
          },
          { id: "h2", name: "Writer", task: "Draft the renewal email in Dana's style", status: "running", latest: "Keeping it to three lines, naming the end date." },
          {
            id: "h3",
            name: "Pricing",
            task: "Check the renewal price",
            status: "failed",
            latest: "The pricing service didn't answer. AiMY will use last year's price and say so.",
          },
        ]}
      />
      <HelperAgents
        helpers={["Calls", "Emails", "Tickets", "Invoices", "Meetings"].map((n, i) => ({
          id: `m${i}`,
          name: n,
          task: `Read Kestrel's ${n.toLowerCase()} from this quarter`,
          status: i < 3 ? "done" : "running",
          latest: i < 3 ? `${4 + i * 3} found and summarised.` : "Reading them now.",
        }))}
      />
    </div>
  )
}

const VERSIONS = [
  "Three contacts are due today: Dana Whitfield, Youssef Amin and Priya Natarajan.",
  "Three contacts are due today. Dana wants pricing on the annual plan (a reply is drafted), Youssef asked for a call after 3pm, and Priya hasn't answered two emails, so call her next.",
]

export function AnswerVersionsDemo() {
  const [shown, setShown] = useState(1)
  return (
    <Message speaker="aimy" after={<AnswerVersions count={VERSIONS.length} index={shown} onIndexChange={setShown} />}>
      {VERSIONS[shown]}
    </Message>
  )
}

/* ---------- Trust: where it comes from, what AiMY may do ---------- */

export function AnswerOriginDemo() {
  return (
    <Message speaker="aimy">
      <div className="flex flex-col gap-3">
        <AnswerPart origin="tool" detail="Salesforce">
          Kestrel&apos;s annual plan ends on 31 December, and Dana Whitfield owns the account.
        </AnswerPart>
        <AnswerPart origin="sources" detail="the Renewals policy">
          Renewals on the same terms need no approval; a discount over 10% does.
        </AnswerPart>
        <AnswerPart origin="knowledge">Companies usually start renewal talks about 30 days before the end date.</AnswerPart>
        <AnswerOrigin origin="unreachable" detail="the pricing service" />
      </div>
    </Message>
  )
}

export function ActionAutonomyDemo() {
  const [rules, setRules] = useState<ActionRule[]>([
    { name: "update_deal_stage", label: "Move a deal to another stage", level: "tell" },
    { name: "send_email", label: "Send an email outside the company", level: "ask" },
    { name: "apply_discount", label: "Offer a discount", level: "over", limit: { arg: "amount", over: 500, unit: "£" } },
    { name: "delete_contact", label: "Delete a contact", level: "ask", locked: "can't be undone" },
  ])
  const ask = (amount: number) => (shouldAsk(rules, "apply_discount", { amount }) ? "asks first" : "goes ahead")
  return (
    <div className="flex flex-col gap-3">
      <ActionAutonomy rules={rules} onChange={setRules} />
      <p className="text-xs text-ink">
        Now a £750 discount {ask(750)}, and a £200 one {ask(200)}.
      </p>
      <CodeBlock what="interrupt_on for the agent">{JSON.stringify(toInterruptOn(rules), null, 2)}</CodeBlock>
    </div>
  )
}

/* ---------- Devs: tool results, the mock stream ---------- */

export function ToolResultsDemo() {
  return (
    <ToolResults
      describe={describe}
      calls={[
        { name: "search_contracts", callId: "r1", status: "finished", input: { company: "Kestrel Logistics" }, output: { plan: "Annual", ends: "2026-12-31" } },
        { name: "draft_email", callId: "r2", status: "running", input: { to: "Dana Whitfield" } },
        { name: "crm_lookup", callId: "r3", status: "error", input: { id: "KES-114" }, error: "The CRM didn't answer in 30 seconds." },
        { name: "count_tickets", callId: "r4", status: "finished", input: { company: "Kestrel Logistics" }, output: { open: 2, closed: 14 } },
      ]}
      renderers={{
        count_tickets: (c) => {
          const o = c.output as { open: number; closed: number }
          return (
            <WidgetFrame icon={<Ticket aria-hidden="true" />} title="Kestrel's support tickets" meta="This quarter">
              <p className="text-xs text-ink">
                {o.open} open, {o.closed} closed. Both open ones are about invoices, so mention billing in the renewal.
              </p>
            </WidgetFrame>
          )
        },
      }}
    />
  )
}

type Todo = { content: string; status: "pending" | "in_progress" | "completed" }
const todos = (a: Todo["status"], b: Todo["status"], c: Todo["status"]): MockEvent => ({
  todos: [
    { content: "Find Kestrel's contract", status: a },
    { content: "Draft the email", status: b },
    { content: "Send it to Dana", status: c },
  ],
})

const MOCK: MockEvent[] = [
  { ...todos("in_progress", "pending", "pending"), after: 500 },
  ...streamWords("I'll find the contract first, so the email names the right end date. ", 40, "reasoning"),
  { tool: { id: "t1", name: "search_contracts", args: { company: "Kestrel Logistics" }, status: "running" } },
  { tool: { id: "t1", name: "search_contracts", args: { company: "Kestrel Logistics" }, status: "finished", output: { ends: "2026-12-31" } }, after: 900 },
  todos("completed", "in_progress", "pending"),
  { tool: { id: "t2", name: "draft_email", args: { to: "Dana Whitfield" }, status: "running" } },
  { tool: { id: "t2", name: "draft_email", args: { to: "Dana Whitfield" }, status: "finished" }, after: 900 },
  todos("completed", "completed", "in_progress"),
  {
    interrupt: {
      actionRequests: [{ name: "send_email", args: EMAIL.args }],
      reviewConfigs: [{ actionName: "send_email", allowedDecisions: ["approve", "edit", "reject"] }],
    },
    then: (resume) => {
      const d = (resume as { decisions: { type: string }[] }).decisions[0]?.type
      const sent = d === "approve" || d === "edit"
      return [
        ...(sent ? [{ tool: { id: "t3", name: "send_email", args: EMAIL.args, status: "finished" as const } }] : []),
        todos("completed", "completed", sent ? "completed" : "pending"),
        ...streamWords(
          sent
            ? "Sent. Dana has the renewal email, and I've set a follow-up for Friday."
            : "I didn't send it. The draft is in Kestrel's notes, ready when you are."
        ),
        { end: "stop" },
      ]
    },
  },
]

const WORDS: Record<string, Partial<ReviewAction>> = {
  send_email: { title: EMAIL.title, verb: EMAIL.verb, labels: EMAIL.labels },
}

/** The whole run built on useMockStream, exactly as it would sit on useStream. */
export function MockStreamDemo() {
  const stream = useMockStream(MOCK)
  const [run, setRun] = useState(0)
  const last = stream.messages.findLast((m) => m.type === "ai")
  const review = reviewFromInterrupt(stream.interrupt, (n) => WORDS[n] ?? {})
  const steps = stepsFromToolCalls(stream.toolCalls, describe)
  const plan = planFromTodos(stream.values.todos)
  const ended = endedAs(last?.response_metadata?.normalized_finish_reason)
  const started = stream.messages.length > 0
  const text = textFrom(last)
  return (
    <div className="flex flex-col gap-4">
      {started ? (
        <div key={run} className="flex flex-col gap-4">
          <Message speaker="user" author={{ name: "Engy Hassan" }}>
            Renew Kestrel&apos;s contract and tell Dana.
          </Message>
          <Message
            speaker="aimy"
            status={!text ? "thinking" : stream.isLoading ? "streaming" : ended.status}
            note={ended.note}
            thinkingLabel={review.length ? "Waiting for you" : "Working on it"}
            before={
              <>
                <AgentPlan items={plan} planning={stream.isLoading} />
                <Reasoning text={reasoningFrom(last)} streaming={stream.isLoading && !text} />
                <ToolResults calls={stream.toolCalls} describe={describe} />
                <ActionReview actions={review} onSubmit={(d) => stream.submit(null, { command: { resume: toResume(d, review) } })} />
              </>
            }
          >
            <StreamingText text={text} streaming={stream.isLoading} />
          </Message>
          <RunStatus plan={plan} steps={steps} waiting={review.length} running={stream.isLoading} />
        </div>
      ) : null}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="brand"
          onClick={() => {
            stream.reset()
            setRun((r) => r + 1)
            stream.submit({ messages: [{ type: "human", content: "Renew Kestrel's contract and tell Dana." }] })
          }}
        >
          {started ? "Run it again" : "Start the run"}
        </Button>
        {stream.isLoading ? (
          <Button size="sm" onClick={stream.stop}>
            Stop
          </Button>
        ) : null}
      </div>
    </div>
  )
}
