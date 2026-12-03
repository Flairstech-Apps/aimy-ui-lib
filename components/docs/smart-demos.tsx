"use client"

import { useEffect, useMemo, useState } from "react"
import { CodeBlock } from "@/components/docs/page"
import { a2uiCatalog, type A2uiSurfaces } from "@/registry/aimy/lib/a2ui"
import { AG_UI_START, agUiAnswer, agUiReducer, type AgUiState } from "@/registry/aimy/lib/ag-ui"
import { planFromTodos } from "@/registry/aimy/lib/agent-run"
import { fuzzyScore } from "@/registry/aimy/lib/text-match"
import { formatShortcut, ariaKeyshortcuts, useShortcut } from "@/registry/aimy/lib/shortcuts"
import { A2uiSurfaceView, useA2ui } from "@/registry/aimy/ui/a2ui-surface"
import { AgentPlan } from "@/registry/aimy/ui/agent-plan"
import { Button } from "@/registry/aimy/ui/button"
import { ChangeHistory, createChangeHistory } from "@/registry/aimy/ui/change-history"
import { Checkpoint } from "@/registry/aimy/ui/checkpoint"
import { ChoiceSlider } from "@/registry/aimy/ui/choice-slider"
import { CodeDiff } from "@/registry/aimy/ui/code-diff"
import { ContextMeter } from "@/registry/aimy/ui/context-meter"
import { Field } from "@/registry/aimy/ui/field"
import { AIMY_UI } from "@/registry/aimy/ui/generative-ui"
import { Highlight } from "@/registry/aimy/ui/highlight"
import { Input } from "@/registry/aimy/ui/input"
import { Kbd } from "@/registry/aimy/ui/kbd"
import { LinkPreview } from "@/registry/aimy/ui/link-preview"
import { Message } from "@/registry/aimy/ui/message"
import { OptionList } from "@/registry/aimy/ui/option-list"
import { QuestionFlow } from "@/registry/aimy/ui/question-flow"
import { StackTrace } from "@/registry/aimy/ui/stack-trace"
import { StagedBar, StagedNote, StagingProvider, useStaged, useStaging } from "@/registry/aimy/ui/staged-changes"
import { StreamingText } from "@/registry/aimy/ui/streaming-text"
import { TerminalOutput } from "@/registry/aimy/ui/terminal-output"
import { TestResults } from "@/registry/aimy/ui/test-results"
import { toast } from "@/registry/aimy/ui/toast"
import { ToolResults } from "@/registry/aimy/ui/tool-results"

/* ---------- A2UI ---------- */

const A2UI_MESSAGES: unknown[] = [
  { version: "1.0", createSurface: { surfaceId: "renewals", catalogId: "https://aimy-ui-lib.aimy.flairstech.com/a2ui/catalog.json", sendDataModel: true } },
  {
    version: "1.0",
    updateDataModel: { surfaceId: "renewals", value: { due: 3, value: 184000, people: "Dana, Youssef, Priya" } },
  },
  {
    version: "1.0",
    updateComponents: {
      surfaceId: "renewals",
      components: [
        { id: "root", component: "Widget", title: "Renewals due this month", icon: "calendar", meta: "December", children: ["tiles", "acts"] },
        {
          id: "tiles",
          component: "StatTiles",
          items: [
            { label: "Contracts due", value: { "@path": "/due" }, sub: "Three more than November" },
            { label: "Value", value: "£184,000", sub: "A quarter of the year's renewals" },
          ],
        },
        { id: "acts", component: "Actions", buttons: [{ label: "Draft the renewal emails", action: "draft_renewals", primary: true }] },
      ],
    },
  },
]

export function A2uiDemo() {
  const a2ui = useA2ui()
  const [sent, setSent] = useState<unknown>(null)
  const [step, setStep] = useState(0)
  useEffect(() => {
    if (step >= A2UI_MESSAGES.length) return
    const t = window.setTimeout(() => {
      a2ui.apply(A2UI_MESSAGES[step])
      setStep((s) => s + 1)
    }, 500)
    return () => window.clearTimeout(t)
  }, [step, a2ui])
  return (
    <div className="flex flex-col gap-3">
      <Message speaker="aimy">
        <A2uiSurfaceView surfaces={a2ui.surfaces as A2uiSurfaces} surfaceId="renewals" onSend={setSent} />
      </Message>
      {sent ? <CodeBlock what="the action message back to the agent">{JSON.stringify(sent, null, 2)}</CodeBlock> : null}
    </div>
  )
}

export function A2uiCatalogDemo() {
  const catalog = useMemo(() => a2uiCatalog(AIMY_UI), [])
  const first = Object.entries(catalog.components).slice(0, 1)
  return (
    <CodeBlock what="the catalog, first component">
      {JSON.stringify({ catalogId: catalog.catalogId, protocolVersion: catalog.protocolVersion, components: Object.fromEntries(first), instructions: catalog.instructions.split("\n").slice(0, 4).join("\n") + "\n…" }, null, 2)}
    </CodeBlock>
  )
}

/* ---------- AG-UI ---------- */

const AG_EVENTS: Record<string, unknown>[] = [
  { type: "RUN_STARTED", threadId: "t1", runId: "r1" },
  { type: "STATE_SNAPSHOT", snapshot: { todos: [{ content: "Find the accounts", status: "in_progress" }, { content: "Count their tickets", status: "pending" }] } },
  { type: "REASONING_MESSAGE_CONTENT", messageId: "rs1", delta: "Accounts with falling usage and open tickets are most at risk. " },
  { type: "TOOL_CALL_START", toolCallId: "c1", toolCallName: "search_accounts" },
  { type: "TOOL_CALL_ARGS", toolCallId: "c1", delta: '{"usage":"falling"' },
  { type: "TOOL_CALL_ARGS", toolCallId: "c1", delta: "}" },
  { type: "TOOL_CALL_END", toolCallId: "c1" },
  { type: "TOOL_CALL_RESULT", messageId: "m0", toolCallId: "c1", content: '{"found":4}' },
  { type: "STATE_DELTA", delta: [{ op: "replace", path: "/todos/0/status", value: "completed" }, { op: "replace", path: "/todos/1/status", value: "in_progress" }] },
  { type: "TEXT_MESSAGE_START", messageId: "m1", role: "assistant" },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "m1", delta: "Four accounts are at risk. " },
  { type: "TEXT_MESSAGE_CONTENT", messageId: "m1", delta: "Kestrel has two open tickets about invoices, so start there." },
  { type: "TEXT_MESSAGE_END", messageId: "m1" },
  { type: "STATE_DELTA", delta: [{ op: "replace", path: "/todos/1/status", value: "completed" }] },
  { type: "RUN_FINISHED" },
]

export function AgUiDemo() {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (n >= AG_EVENTS.length) return
    const t = window.setTimeout(() => setN((x) => x + 1), 450)
    return () => window.clearTimeout(t)
  }, [n])
  const state: AgUiState = useMemo(() => AG_EVENTS.slice(0, n).reduce(agUiReducer, AG_UI_START), [n])
  const { text } = agUiAnswer(state)
  const running = state.status === "running"
  return (
    <div className="flex flex-col gap-3">
      <Message
        speaker="aimy"
        status={!text ? "thinking" : running ? "streaming" : "done"}
        before={
          <>
            <AgentPlan items={planFromTodos(state.state.todos)} planning={running} />
            <ToolResults calls={state.toolCalls} />
          </>
        }
      >
        <StreamingText text={text} streaming={running} />
      </Message>
      <p className="text-xs text-ink-secondary">
        {n} of {AG_EVENTS.length} events · run {state.status}
      </p>
      <Button size="sm" className="self-start" onClick={() => setN(0)}>
        Play the events again
      </Button>
    </div>
  )
}

/* ---------- Staged changes and history ---------- */

function DealForm() {
  const [stage, setStage] = useState("Proposal")
  const [amount, setAmount] = useState("42,000")
  const [close, setClose] = useState("31 Jan 2027")
  const s = useStaged("stage", { label: "Stage", value: stage, onChange: (v) => setStage(String(v)) })
  const a = useStaged("amount", { label: "Amount", value: amount, onChange: (v) => setAmount(String(v)) })
  const c = useStaged("close", { label: "Close date", value: close, onChange: (v) => setClose(String(v)) })
  const { stage: suggest } = useStaging()
  return (
    <div className="flex flex-col gap-3">
      <StagedBar />
      {[
        [s, "Stage"],
        [a, "Amount (£)"],
        [c, "Close date"],
      ].map(([f, label]) => {
        const field = f as typeof s
        return (
          <div key={field.id} className="flex flex-col gap-1">
            <Field label={label as string}>
              <Input value={String(field.value)} onChange={(e) => field.set(e.target.value)} className={field.staged ? "border-brand" : undefined} />
            </Field>
            <StagedNote field={field} />
          </div>
        )
      })}
      <Button
        size="sm"
        variant="brand"
        className="self-start"
        onClick={() => {
          const n = suggest([
            { id: "stage", value: "Negotiation" },
            { id: "amount", value: "39,500" },
            { id: "close", value: "20 Dec 2026" },
          ])
          if (!n) toast("Nothing to change", { sub: "The form already has AiMY's values" })
        }}
      >
        Let AiMY fill it from Dana&apos;s last email
      </Button>
    </div>
  )
}

export function StagedDemo() {
  return (
    <StagingProvider>
      <DealForm />
    </StagingProvider>
  )
}

export function ChangeHistoryDemo() {
  const [history] = useState(() => {
    const h = createChangeHistory()
    const t = Date.now()
    h.record({ by: "person", label: "Renamed the deal to Kestrel renewal 2027", at: t - 40 * 60000, undo: () => {} })
    h.record({ by: "aimy", label: "Moved Kestrel to Negotiation", at: t - 25 * 60000, undo: () => {} })
    h.record({ by: "aimy", label: "Set the close date to 20 Dec", at: t - 24 * 60000, undo: () => {} })
    h.record({ by: "person", label: "Changed the amount to £39,500", at: t - 10 * 60000, undo: () => {} })
    return h
  })
  return <ChangeHistory history={history} />
}

/* ---------- Conversation parts ---------- */

export function CheckpointDemo() {
  const [saved] = useState(() => Date.now() - 6 * 60000)
  return (
    <div className="flex flex-col gap-3">
      <Message speaker="user" author={{ name: "Engy Hassan" }}>
        Move every deal over £30k to Negotiation.
      </Message>
      <Checkpoint label="Before AiMY changed 3 deals" at={saved} onRestore={() => toast("Went back to before AiMY changed 3 deals", { onUndo: () => {} })} />
      <Message speaker="aimy">Done: Kestrel, Harbour Foods and Atlas Energy are in Negotiation.</Message>
      <Checkpoint label="Now" current />
    </div>
  )
}

export function ContextMeterDemo() {
  return (
    <div className="flex flex-col gap-6">
      <ContextMeter used={41000} limit={200000} />
      <ContextMeter used={168000} limit={200000} onSummarise={() => toast("Summarised the conversation")} onNewChat={() => toast("Started a new chat with a summary")} />
    </div>
  )
}

/* ---------- Asking the person ---------- */

export function OptionListDemo() {
  return (
    <div className="flex flex-col gap-6">
      <OptionList
        question="Which deal should I update?"
        options={[
          { value: "kes", label: "Kestrel Logistics, annual plan", description: "£42,000 · Proposal · Dana Whitfield" },
          { value: "har", label: "Harbour Foods, pilot", description: "£8,500 · Discovery · Youssef Amin" },
        ]}
        onPick={(v) => toast(`Picked ${v.join(", ")}`)}
      />
      <OptionList
        question="Which reports should go in Friday's pack?"
        multiple
        options={[
          { value: "pipe", label: "Pipeline by stage" },
          { value: "won", label: "Won and lost this week" },
          { value: "calls", label: "Calls made by each person" },
        ]}
        onPick={(v) => toast(`Picked ${v.length}`)}
      />
    </div>
  )
}

export function QuestionFlowDemo() {
  return (
    <QuestionFlow
      questions={[
        { id: "who", question: "Who is the email to?", options: [{ value: "dana", label: "Dana Whitfield" }, { value: "team", label: "Kestrel's whole buying team" }] },
        {
          id: "tone",
          question: "How formal should it be?",
          options: [
            { value: "warm", label: "Friendly", description: "As Dana writes to you" },
            { value: "formal", label: "Formal", description: "For people you haven't met" },
          ],
          next: (a) => (a.who === "team" ? "cc" : "note"),
        },
        { id: "cc", question: "Copy anyone in?", kind: "choices", options: [{ value: "am", label: "Your account manager" }, { value: "legal", label: "Legal" }], next: () => "note" },
        { id: "note", question: "Anything to mention?", kind: "text", optional: true },
      ]}
      onSubmit={(a) => toast("Answers sent", { sub: JSON.stringify(a) })}
    />
  )
}

export function ChoiceSliderDemo() {
  return (
    <ChoiceSlider
      label="Discount on the renewal"
      min={0}
      max={30}
      step={5}
      defaultValue={10}
      unit="%"
      means={(v) => (v ? `About £${Math.round(42000 * (v / 100)).toLocaleString("en-GB")} off; over 10% needs your manager's approval.` : "Full price.")}
      onPick={(v) => toast(`Chose ${v}%`)}
    />
  )
}

export function LinkPreviewDemo() {
  return (
    <div className="flex flex-col gap-2">
      <LinkPreview url="https://www.flairstech.com/" title="FlairsTech" description="Customer experience, AI and operations for growing companies." />
      <LinkPreview url="https://aimy-ui-lib.aimy.flairstech.com/components/action-review/" title="Action review" site="AiMY UI" description="AiMY asks before it acts, in the thread." />
    </div>
  )
}

/* ---------- Developer output ---------- */

const BEFORE = `export const config = {
  retries: 2,
  timeout: 30_000,
  region: "eu-west-1",
}`
const AFTER = `export const config = {
  retries: 3,
  timeout: 30_000,
  region: "eu-west-1",
  backoff: "exponential",
}`

export function CodeDiffDemo() {
  return <CodeDiff file="src/agent/config.ts" before={BEFORE} after={AFTER} />
}

export function TerminalDemo() {
  return (
    <div className="flex flex-col gap-3">
      <TerminalOutput command="pnpm test agent" status="failed" exitCode={1} output={"✓ plan.test.ts (4)\n✗ review.test.ts (1 failed)\n  Expected 'Send the email', received 'Approve'\n\nTests  1 failed | 4 passed"} />
      <TerminalOutput command="pnpm build" status="running" output={"Creating an optimized production build…"} />
    </div>
  )
}

export function TestResultsDemo() {
  return (
    <TestResults
      suites={[
        { name: "plan.test.ts", tests: [{ name: "keeps blocked steps open", status: "passed", duration: 12 }, { name: "says how far it is", status: "passed", duration: 8 }] },
        {
          name: "review.test.ts",
          tests: [
            { name: "goes ahead with the action's verb", status: "failed", duration: 31, message: "Expected the button to say 'Send the email', it said 'Approve'." },
            { name: "sends a batch together", status: "passed", duration: 20 },
            { name: "times out after a day", status: "skipped" },
          ],
        },
      ]}
    />
  )
}

export function StackTraceDemo() {
  const err = {
    name: "TypeError",
    message: "Cannot read properties of undefined (reading 'todos')",
    stack: `TypeError: Cannot read properties of undefined (reading 'todos')
    at planFromState (src/agent/plan.ts:14:22)
    at RunView (src/agent/run-view.tsx:41:18)
    at renderWithHooks (node_modules/react-dom/cjs/react-dom.development.js:16305:18)
    at mountIndeterminateComponent (node_modules/react-dom/cjs/react-dom.development.js:20074:13)
    at beginWork (node_modules/react-dom/cjs/react-dom.development.js:21587:16)`,
  }
  return <StackTrace error={err} openFile={(f, l) => toast(`Open ${f}:${l}`)} />
}

/* ---------- Search and shortcuts ---------- */

const PEOPLE = ["Kestrel Logistics", "Harbour Foods", "Atlas Energy", "Kingsley Steel", "Northwind Traders", "Kesteven Council"]

export function HighlightDemo() {
  const [q, setQ] = useState("kstl")
  const hits = PEOPLE.map((p) => ({ p, s: fuzzyScore(q, p) }))
    .filter((h) => h.s > 0)
    .sort((a, b) => b.s - a.s)
  return (
    <div className="flex flex-col gap-3">
      <Field label="Find a company">
        <Input value={q} onChange={(e) => setQ(e.target.value)} />
      </Field>
      <ul className="flex flex-col gap-1 text-meta text-ink">
        {hits.length ? hits.map((h) => <li key={h.p}><Highlight text={h.p} query={q} /></li>) : <li className="text-ink-secondary">No company matches.</li>}
      </ul>
    </div>
  )
}

export function ShortcutsDemo() {
  const [count, setCount] = useState(0)
  useShortcut("mod+j", () => setCount((c) => c + 1))
  return (
    <div className="flex flex-col gap-2 text-meta text-ink">
      <p>
        Press <Kbd keys={formatShortcut("mod+j").split(" ")} /> anywhere on this page. Pressed {count} {count === 1 ? "time" : "times"}.
      </p>
      <p className="text-xs text-ink-secondary">Screen readers hear it as {ariaKeyshortcuts("mod+j")}. On a Mac it reads {formatShortcut("mod+j", true)}; elsewhere {formatShortcut("mod+j", false)}.</p>
    </div>
  )
}
