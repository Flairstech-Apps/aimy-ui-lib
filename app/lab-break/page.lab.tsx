"use client"

// Dev-only: every part new in 2.2.0 with demo data or its worst case, behind a toggle at the bottom.
// http://localhost:5170/lab-break/?data=worst&width=320&dir=rtl
import "@flairstech-aimy/tokens/pet.css"
import { useEffect, useMemo, useState } from "react"
import { fixtures, type DataSet } from "./fixtures"
import { ActionAutonomy } from "@/registry/aimy/ui/action-autonomy"
import { ActionReview } from "@/registry/aimy/ui/action-review"
import { AgentPlan } from "@/registry/aimy/ui/agent-plan"
import { AgentSteps } from "@/registry/aimy/ui/agent-steps"
import { AimyPet } from "@/registry/aimy/ui/aimy-pet"
import { AnswerOrigin, AnswerPart } from "@/registry/aimy/ui/answer-origin"
import { AnswerVersions } from "@/registry/aimy/ui/answer-versions"
import { ChangeHistory, createChangeHistory } from "@/registry/aimy/ui/change-history"
import { Checkpoint } from "@/registry/aimy/ui/checkpoint"
import { ChoiceSlider } from "@/registry/aimy/ui/choice-slider"
import { CodeDiff } from "@/registry/aimy/ui/code-diff"
import { ContextMeter } from "@/registry/aimy/ui/context-meter"
import { HelperAgents } from "@/registry/aimy/ui/helper-agents"
import { Highlight } from "@/registry/aimy/ui/highlight"
import { LinkPreview } from "@/registry/aimy/ui/link-preview"
import { Message } from "@/registry/aimy/ui/message"
import { OptionList } from "@/registry/aimy/ui/option-list"
import { QuestionFlow } from "@/registry/aimy/ui/question-flow"
import { QueuedMessages } from "@/registry/aimy/ui/message-queue"
import { Reasoning } from "@/registry/aimy/ui/reasoning"
import { RunBanner, RunStatus } from "@/registry/aimy/ui/run-status"
import { StackTrace } from "@/registry/aimy/ui/stack-trace"
import { StagedBar, StagedNote, StagingProvider, useStaged, useStaging } from "@/registry/aimy/ui/staged-changes"
import { TerminalOutput } from "@/registry/aimy/ui/terminal-output"
import { TestResults } from "@/registry/aimy/ui/test-results"
import { ToolResults } from "@/registry/aimy/ui/tool-results"
import { stepsFromToolCalls } from "@/registry/aimy/lib/agent-run"
import { fuzzyScore } from "@/registry/aimy/lib/text-match"
import { Field, FieldRow } from "@/registry/aimy/ui/field"
import { Formula, Formulas } from "@/registry/aimy/ui/formula"
import { Input } from "@/registry/aimy/ui/input"
import { Select, SelectItem } from "@/registry/aimy/ui/select"
import { Textarea } from "@/registry/aimy/ui/textarea"
import { toast } from "@/registry/aimy/ui/toast"

const SETS: DataSet[] = ["demo", "worst", "empty", "one", "huge"]
const SET_NAMES: Record<DataSet, string> = { demo: "Demo data", worst: "Worst case", empty: "Empty", one: "One", huge: "1,000 rows" }
const WIDTHS = { real: "Real width", "320": "320px", wide: "Widest" } as const

function param(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback
  return new URLSearchParams(location.search).get(name) ?? fallback
}

/** The width a part really has: a thread bubble, a side panel, a page column. */
function Frame({ title, real, width, children }: { title: string; real: string; width: keyof typeof WIDTHS; children: React.ReactNode }) {
  const w = width === "320" ? "320px" : width === "wide" ? "min(100%, 90rem)" : real
  return (
    <section data-break={title} className="flex flex-col gap-2">
      <h2 className="text-xs font-semibold text-ink">
        {title} <span className="font-medium text-ink-secondary">· {width === "real" ? real : WIDTHS[width]}</span>
      </h2>
      <div className="rounded-lg border border-dashed border-edge p-3" style={{ width: w, maxWidth: "100%" }}>
        {children}
      </div>
    </section>
  )
}

function StagedForm({ value }: { value: string }) {
  const [v, setV] = useState("Proposal")
  const f = useStaged("stage", { label: "Stage", value: v, onChange: (x) => setV(String(x)) })
  const { stage } = useStaging()
  useEffect(() => {
    if (value) stage([{ id: "stage", value }])
  }, [value, stage])
  return (
    <div className="flex flex-col gap-2">
      <StagedBar />
      <input className="rounded border border-edge bg-card px-2 py-1 text-xs text-ink" value={String(f.value)} onChange={(e) => f.set(e.target.value)} aria-label="Stage" />
      <StagedNote field={f} />
    </div>
  )
}

export default function BreakLab() {
  const [data, setData] = useState<DataSet>("demo")
  const [width, setWidth] = useState<keyof typeof WIDTHS>("real")
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr")
  // From the URL, so a reload keeps the choice (read after mount: the server render has no URL).
  useEffect(() => {
    const t = window.setTimeout(() => {
      setData(param("data", "demo") as DataSet)
      setWidth(param("width", "real") as keyof typeof WIDTHS)
      setDir(param("dir", "ltr") as "ltr" | "rtl")
    })
    return () => window.clearTimeout(t)
  }, [])
  const set = (k: string, v: string) => {
    const u = new URL(location.href)
    u.searchParams.set(k, v)
    history.replaceState(null, "", u)
  }
  const f = fixtures(data)
  // A fresh history per dataset, so switching never piles one on another.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- a new store each time the dataset changes
  const hist = useMemo(() => createChangeHistory(), [data])
  useEffect(() => {
    for (let i = 0; i < f.history; i++) hist.record({ by: i % 2 ? "aimy" : "person", label: i === 0 && data === "worst" ? `Changed the owner of ${f.LONG_URL} to ${f.LONG_EMAIL}` : `Change ${i + 1}`, at: Date.UTC(2026, 10, 30, 9, i % 60), undo: () => {} })
  }, [f.history, data, hist, f.LONG_URL, f.LONG_EMAIL])
  const q = data === "worst" || data === "huge" ? "kstl (.*" : "kes"

  return (
    <div dir={dir} className="mx-auto flex max-w-[90rem] flex-col gap-8 px-4 py-6 pb-28" key={`${data}-${dir}`}>
      <h1 className="text-xl font-semibold text-ink">Break lab: parts new in 2.2.0 and 2.2.1 · {SET_NAMES[data]}</h1>

      <Frame title="FieldRow (2.2.1)" real="64rem" width={width}>
        <FieldRow>
          {f.fields.map((x, i) => (
            <Field key={i} label={x.label} help={x.help} error={x.error} optional={x.optional}>
              {x.kind === "textarea" ? (
                <Textarea defaultValue={x.value} rows={2} />
              ) : x.kind === "select" ? (
                <Select defaultValue={x.value}>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="weekly">{data === "worst" ? `Every other week, on the last working day (${f.GERMAN})` : "Weekly"}</SelectItem>
                </Select>
              ) : (
                <Input defaultValue={x.value} />
              )}
            </Field>
          ))}
        </FieldRow>
        <p className="mt-4 text-xs text-ink">Content after the row.</p>
      </Frame>

      <Frame title="Formula (2.2.1)" real="40rem" width={width}>
        <Formulas>
          <Formula result={f.formula.result} parts={f.formula.parts} rule={f.formula.rule} />
          <Formula result={{ label: "Employee insurance" }} parts={data === "worst" ? ["−", ")", { label: "Insured wage" }, "×", "×", { label: `${f.GERMAN} rate` }, "("] : [{ label: "Insured wage" }, "×", { label: "Rate" }]} />
        </Formulas>
      </Frame>

      <Frame title="Toast tones (2.2.1): press each" real="40rem" width={width}>
        <div className="flex flex-wrap gap-2">
          {f.toasts.map((t, i) => (
            <button
              key={i}
              type="button"
              className="rounded border border-edge px-2 py-1 text-xs text-ink"
              onClick={() => toast(t.title, { tone: t.tone, sub: t.sub, action: t.action ? { label: t.action, onClick: () => {} } : undefined, onUndo: t.undo ? () => {} : undefined })}
            >
              Toast {i + 1} ({t.tone})
            </button>
          ))}
          <button type="button" className="rounded border border-edge px-2 py-1 text-xs text-ink" onClick={() => (toast("We couldn't send it", { tone: "err" }), window.setTimeout(() => toast("Sent to 48 of 50 contacts", { tone: "warn" }), 300))}>
            Err then warn, 300ms apart
          </button>
        </div>
      </Frame>

      <Frame title="Message: cut and refused, with the run above" real="53rem" width={width}>
        <Message speaker="aimy" status="cut" note={data === "worst" ? `AiMY ran out of room before it finished. ${f.LONG_URL}` : undefined} before={<AgentPlan items={f.plan} planning={data === "empty"} />}>
          {f.reasoning || " "}
        </Message>
        <Message speaker="aimy" status="refused" />
      </Frame>

      <Frame title="AgentPlan (steerable)" real="34rem" width={width}>
        <AgentPlan items={f.plan} earlier={data === "worst"} onChange={() => {}} />
      </Frame>

      <Frame title="Reasoning (streaming summary)" real="34rem" width={width}>
        <Reasoning text={f.reasoning} streaming />
      </Frame>

      <Frame title="AgentSteps from tool calls, and ToolResults" real="34rem" width={width}>
        <div className="flex flex-col gap-3">
          <AgentSteps steps={stepsFromToolCalls(f.calls)} live title={data === "worst" ? `Working on ${f.LONG_URL}` : "Working on it"} seconds={1284.5} />
          <ToolResults calls={f.calls} />
        </div>
      </Frame>

      <Frame title="ActionReview" real="34rem" width={width}>
        <ActionReview actions={f.review} onSubmit={() => {}} askedAt={Date.UTC(2026, 10, 27)} />
      </Frame>

      <Frame title="QueuedMessages, RunStatus, RunBanner" real="34rem" width={width}>
        <div className="flex flex-col gap-3">
          <QueuedMessages queue={{ items: f.queue.map((t, i) => ({ id: String(i), text: t })), add() {}, edit() {}, remove() {}, restore() {}, sendNow() {} }} onSendNow={() => {}} />
          <RunStatus plan={f.plan} steps={stepsFromToolCalls(f.calls)} running />
          <RunBanner state="waiting" task={data === "worst" ? `${f.GERMAN} for ${f.LONG_EMAIL}` : "Kestrel's renewal"} since={Date.UTC(2026, 10, 27)} onOpen={() => {}} />
        </div>
      </Frame>

      <Frame title="HelperAgents" real="34rem" width={width}>
        <HelperAgents helpers={f.helpers} />
      </Frame>

      <Frame title="AnswerVersions, AnswerOrigin, Checkpoint" real="34rem" width={width}>
        <div className="flex flex-col gap-3">
          <AnswerVersions count={data === "huge" ? 1284 : data === "one" ? 1 : 3} index={data === "huge" ? 1283 : 0} onIndexChange={() => {}} />
          <AnswerPart origin="sources" detail={data === "worst" ? `the Customer Success Renewals & Expansion Policy (EMEA, 2026 revision) at ${f.LONG_URL}` : "the Renewals policy"}>
            Renewals on the same terms need no approval.
          </AnswerPart>
          <AnswerOrigin origin="unreachable" detail={data === "worst" ? f.GERMAN : undefined} />
          <Checkpoint label={data === "worst" ? `Before AiMY changed 1,284 deals owned by ${f.LONG_EMAIL}` : "Before AiMY changed 3 deals"} at={Date.UTC(2026, 10, 30, 9, 6)} onRestore={() => {}} />
        </div>
      </Frame>

      <Frame title="ActionAutonomy" real="40rem" width={width}>
        <ActionAutonomy rules={f.rules} onChange={() => {}} />
      </Frame>

      <Frame title="StagedNote and StagedBar" real="24rem" width={width}>
        <StagingProvider>
          <StagedForm value={data === "worst" ? `${f.LONG_URL} ${f.GERMAN}` : data === "empty" ? "" : "Negotiation"} />
        </StagingProvider>
      </Frame>

      <Frame title="ChangeHistory" real="40rem" width={width}>
        <ChangeHistory history={hist} />
      </Frame>

      <Frame title="ContextMeter" real="24rem" width={width}>
        <ContextMeter used={data === "worst" ? 284000 : data === "empty" ? 0 : data === "one" ? 1 : 41000} limit={data === "empty" ? 0 : 200000} onSummarise={() => {}} onNewChat={() => {}} />
      </Frame>

      <Frame title="OptionList and QuestionFlow" real="34rem" width={width}>
        <div className="flex flex-col gap-4">
          <OptionList question={f.questions[0]!.question} options={f.options} onPick={() => {}} />
          <OptionList multiple options={f.options} onPick={() => {}} />
          <QuestionFlow questions={f.questions} onSubmit={() => {}} />
        </div>
      </Frame>

      <Frame title="ChoiceSlider" real="24rem" width={width}>
        <ChoiceSlider
          label={data === "worst" ? f.GERMAN : "Discount"}
          min={data === "one" ? 5 : 0}
          max={data === "one" ? 5 : data === "worst" ? 12345678 : 30}
          step={data === "worst" ? 1 : 5}
          defaultValue={data === "worst" ? 9876543 : 10}
          format={data === "worst" ? (v) => `EGP ${v.toLocaleString("en-GB")}.00` : undefined}
          unit="%"
          means={(v) => (data === "worst" ? `About EGP ${(v * 3).toLocaleString("en-GB")} off ${f.LONG_EMAIL}'s renewal` : `£${v * 420} off`)}
          onPick={() => {}}
        />
      </Frame>

      <Frame title="LinkPreview" real="34rem" width={width}>
        <LinkPreview {...f.link} />
      </Frame>

      <Frame title="CodeDiff" real="40rem" width={width}>
        <CodeDiff file={data === "worst" ? "src/features/renewals/very/deeply/nested/folder/structure/plan-from-state.config.generated.ts" : "src/config.ts"} before={f.diffBefore} after={f.diffAfter} />
      </Frame>

      <Frame title="TerminalOutput" real="40rem" width={width}>
        <TerminalOutput command={data === "worst" ? `pnpm --filter @northwind/renewals-service-enterprise test -- --run ${f.LONG_URL}` : "pnpm test"} output={f.terminal} status={data === "empty" ? "running" : "failed"} exitCode={1} />
      </Frame>

      <Frame title="TestResults" real="40rem" width={width}>
        <TestResults suites={f.suites} />
      </Frame>

      <Frame title="StackTrace" real="40rem" width={width}>
        <StackTrace error={f.stack} openFile={() => {}} />
      </Frame>

      <Frame title="Highlight (search results)" real="24rem" width={width}>
        <ul className="flex max-h-60 flex-col gap-1 overflow-auto text-meta text-ink">
          {f.people
            .map((p) => ({ p, s: fuzzyScore(q, p) }))
            .filter((h) => h.s > 0 || data !== "demo")
            .slice(0, 50)
            .map((h, i) => (
              <li key={i}>
                <Highlight text={h.p} query={q} />
              </li>
            ))}
        </ul>
      </Frame>

      <Frame title="AimyPet (small and in a narrow box)" real="10rem" width={width}>
        <div className="flex flex-wrap gap-2">
          <AimyPet character="lilac" size={data === "worst" ? "2.5rem" : "8rem"} speech state={data === "worst" ? "sharing" : "idle"} sleepAfterMs={0} />
          <AimyPet character="orb" look="glossy" size="6rem" state="needsYou" speech sleepAfterMs={0} />
        </div>
      </Frame>

      {/* The toggle: dev chrome, not part of the design under test. */}
      <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-wrap items-center gap-2 rounded-full bg-[#e5e7eb] p-1 font-[system-ui] text-[12px] text-[#111] shadow">
        {SETS.map((s) => (
          <button key={s} type="button" onClick={() => (setData(s), set("data", s))} className={data === s ? "rounded-full bg-white px-3 py-1 font-semibold" : "rounded-full px-3 py-1"}>
            {SET_NAMES[s]}
          </button>
        ))}
        <span className="px-1">|</span>
        {(Object.keys(WIDTHS) as (keyof typeof WIDTHS)[]).map((w) => (
          <button key={w} type="button" onClick={() => (setWidth(w), set("width", w))} className={width === w ? "rounded-full bg-white px-3 py-1 font-semibold" : "rounded-full px-3 py-1"}>
            {WIDTHS[w]}
          </button>
        ))}
        <button type="button" onClick={() => { const d = dir === "ltr" ? "rtl" : "ltr"; setDir(d); set("dir", d) }} className="rounded-full px-3 py-1">
          {dir.toUpperCase()}
        </button>
      </div>
    </div>
  )
}
