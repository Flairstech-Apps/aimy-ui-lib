"use client"

// Demos for the parts and options added from Origin's plan (10 Dec 2026).
import { Activity, BookOpen, FileText, Flag, Gauge, Hammer, ListChecks, Scale } from "lucide-react"
import { useId, useState } from "react"
import { Button } from "@/registry/aimy/ui/button"
import { DataTable } from "@/registry/aimy/ui/data-table"
import { DecisionZone } from "@/registry/aimy/ui/decision-zone"
import { TypeToConfirmInline } from "@/registry/aimy/ui/dialog"
import { Field } from "@/registry/aimy/ui/field"
import { Message } from "@/registry/aimy/ui/message"
import { NotificationCenter, type NotificationItem } from "@/registry/aimy/ui/notification-center"
import { RadioGroup } from "@/registry/aimy/ui/radio-group"
import { SectionHead } from "@/registry/aimy/ui/section-head"
import { Segmented } from "@/registry/aimy/ui/segmented"
import { SideNav, type SideNavPage } from "@/registry/aimy/ui/side-nav"
import { StepList, type ListStep } from "@/registry/aimy/ui/step-list"
import { Suggestion } from "@/registry/aimy/ui/suggestion"
import { Textarea } from "@/registry/aimy/ui/textarea"
import { WorkState } from "@/registry/aimy/ui/work-state"

export function RadioGroupDemo() {
  const [likelihood, setLikelihood] = useState<string>()
  const [tried, setTried] = useState(false)
  return (
    <div className="flex flex-col gap-5">
      <RadioGroup
        label="Likelihood"
        required
        options={[
          { value: "low", label: "Low", hint: "Not expected before the release" },
          { value: "medium", label: "Medium", hint: "Could happen this Sprint" },
          { value: "high", label: "High", hint: "Expected this Sprint unless something changes" },
        ]}
        value={likelihood}
        onValueChange={setLikelihood}
        error={tried && !likelihood ? "Choose how likely it is" : undefined}
      />
      <RadioGroup
        label="Impact"
        orientation="row"
        options={[
          { value: "minor", label: "Minor" },
          { value: "major", label: "Major" },
          { value: "severe", label: "Severe" },
        ]}
        defaultValue="major"
      />
      <div>
        <Button variant="brand" onClick={() => setTried(true)}>
          Raise the risk
        </Button>
      </div>
    </div>
  )
}

export function SectionHeadDemo() {
  // The docs draw each demo twice (dark and light), so the ids come from useId.
  const id = useId()
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby={`${id}-needs`}>
        <SectionHead
          id={`${id}-needs`}
          title="Needs you"
          count={8}
          lead="Oldest wait first"
          action={<Button size="sm">Show all</Button>}
        />
      </section>
      <section aria-labelledby={`${id}-feed`}>
        <SectionHead id={`${id}-feed`} title="Updates from the team" count="at least 8" level={3} />
      </section>
    </div>
  )
}

const BEATS: ListStep[] = [
  { label: "The client asks for a change", state: "done" },
  { label: "AiMY writes the Spec", state: "done" },
  { label: "The team builds it", state: "pending" },
  { label: "The client signs it off", state: "pending" },
]

export function StepListPressableDemo() {
  const [at, setAt] = useState(2)
  return <StepList label="Tour" steps={BEATS} current={at} onSelect={setAt} className="max-w-sm" />
}

export function WorkStateMoreDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <WorkState state="running" />
      <WorkState state="running" label="Building" />
      <WorkState state="expired" />
    </div>
  )
}

export function MessageSideDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Message speaker="user" side="start" author={{ name: "Sofia Marín" }}>
        The client signed the Spec this morning. Can we start the build today?
      </Message>
      <Message speaker="user" author={{ name: "Jordan Hale" }}>
        Yes. I&apos;ll start it after the stand-up.
      </Message>
    </div>
  )
}

export function SuggestionWordsDemo() {
  return (
    <Suggestion
      title="A plan for the late interview slots"
      after="Offer candidates two extra evening slots a week until the backlog is under ten."
      words={{
        applied: "Saved to the plan",
        appliedSub: "You can change it any time",
        appliedLine: "Saved to the risk's plan.",
        rejected: "Left out",
        rejectedSub: "The plan stays as it was",
        rejectedLine: "Left out of the plan.",
        proposedLine: "Proposed for the plan. Not saved.",
      }}
      onAccept={() => {}}
      onReject={() => {}}
    />
  )
}

export function DecisionRedoDemo() {
  return (
    <DecisionZone
      prompt="Make this revision version 3 of the Spec?"
      consequence="The team builds from version 3. Version 2 stays in the history."
      meta={["Drafted by AiMY from the discussion", "2 rules changed"]}
      onAccept={() => {}}
      onRedo={() => {}}
      onReject={() => {}}
      accepted={{ prompt: "Version 3 is now the Spec.", meta: "Made by you · just now" }}
      rejected={{ prompt: "The revision was discarded. Version 2 stays." }}
    />
  )
}

export function TypeToConfirmInlineDemo() {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [done, setDone] = useState(false)
  if (done)
    return (
      <p className="text-body text-ink">
        GitHub is disconnected.{" "}
        <Button variant="text" onClick={() => setDone(false)}>
          Connect it again
        </Button>
      </p>
    )
  if (!open)
    return (
      <div className="flex items-center justify-between gap-4">
        <span className="text-body text-ink">GitHub · 3 repositories</span>
        <Button variant="err" size="sm" onClick={() => setOpen(true)}>
          Disconnect
        </Button>
      </div>
    )
  return (
    <TypeToConfirmInline
      title="Disconnect GitHub?"
      description="Builds stop pulling code from its 3 repositories. Past builds keep their history."
      word="disconnect"
      actionLabel="Disconnect GitHub"
      ready={reason.trim().length > 0}
      onConfirm={() => {
        setDone(true)
        setOpen(false)
      }}
      onCancel={() => setOpen(false)}
    >
      <Field label="Why, for the team's history">
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} />
      </Field>
    </TypeToConfirmInline>
  )
}

const ROWS: NotificationItem[] = [
  {
    id: "a",
    section: "Needs you",
    type: "Sign-off waiting",
    when: "2 h ago",
    at: "2026-12-10T09:12:00Z",
    severity: 1,
    body: "Feedback reminders, version 2, waits on your sign-off.",
    action: { label: "Review and sign", onClick: () => {} },
  },
  {
    id: "b",
    section: "Needs you",
    type: "Question from the build",
    when: "yesterday",
    at: "2026-12-09T16:40:00Z",
    severity: 2,
    body: "Which department owns an offer when two share a pipeline?",
    action: { label: "Answer the question", onClick: () => {} },
  },
  {
    id: "c",
    section: "Updates",
    type: "Preview ready",
    when: "9 Dec",
    at: "2026-12-09T11:05:00Z",
    severity: 3,
    read: true,
    body: "Blocked applications flag is live on its preview.",
  },
]

export function NotificationMoreDemo() {
  const [status, setStatus] = useState<"ready" | "loading" | "failed">("ready")
  return (
    <div className="flex flex-col items-start gap-4">
      <Segmented
        label="Panel"
        options={[
          { value: "ready", label: "Sections" },
          { value: "loading", label: "Loading" },
          { value: "failed", label: "Failed" },
        ]}
        value={status}
        onValueChange={(v) => setStatus(v as typeof status)}
      />
      <NotificationCenter
        items={ROWS}
        status={status}
        onRetry={() => setStatus("ready")}
        onShowAll={() => {}}
        onMarkAllRead={() => {}}
      />
    </div>
  )
}

const PAGES: SideNavPage[] = [
  { id: "briefs", label: "Briefs", href: "#briefs", icon: <FileText />, group: "Delivery" },
  { id: "specs", label: "Specs", href: "#specs", icon: <ListChecks />, group: "Delivery", current: true },
  { id: "builds", label: "Builds", href: "#builds", icon: <Hammer />, group: "Delivery" },
  { id: "decisions", label: "Decisions", href: "#decisions", icon: <Scale />, group: "Delivery" },
  { id: "status", label: "Status", href: "#status", icon: <Activity />, group: "Rhythm" },
  { id: "health", label: "Health", href: "#health", icon: <Gauge />, group: "Rhythm" },
  { id: "risks", label: "Risks", href: "#risks", icon: <Flag />, group: "Rhythm" },
  { id: "wiki", label: "Wiki", href: "#wiki", icon: <BookOpen />, group: "Rhythm" },
]

export function SideNavGroupsDemo() {
  return (
    <div className="h-[34rem] overflow-hidden rounded-lg border border-edge">
      <SideNav variant="qa" order="fixed" title="Origin" pages={PAGES} storageKey="docs-snav-groups" onNavigate={() => {}} />
    </div>
  )
}

type Task = { id: string; title: string; who: string; state: string; detail?: string }
const TASKS: Task[] = [
  {
    id: "t1",
    title: "Department scoping for offers",
    who: "Build agent",
    state: "Needs you",
    detail: "The attempt couldn't tell which department owns an offer when two share a pipeline. Answer the question to let it carry on.",
  },
  { id: "t2", title: "Blocked applications flag", who: "Build agent", state: "Done", detail: "Merged as 28811b3. The preview is live." },
  { id: "t3", title: "Retention and audit", who: "Jordan Hale", state: "Not started" },
]

export function DataTableDetailDemo() {
  return (
    <DataTable
      label="Tasks"
      rows={TASKS}
      rowKey={(t) => t.id}
      rowName={(t) => t.title}
      columns={[
        { key: "title", header: "Task", cell: (t) => t.title },
        { key: "who", header: "Who", width: "9rem", cell: (t) => t.who },
        { key: "state", header: "State", width: "7rem", end: true, cell: (t) => t.state },
      ]}
      detail={(t) => (t.detail ? <p>{t.detail}</p> : null)}
    />
  )
}
