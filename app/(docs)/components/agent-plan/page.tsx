import type { Metadata } from "next"
import { AgentPlanDemo } from "@/components/docs/agent-run-demos"
import { PlanSteerDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Agent plan" }

export default function Page() {
  return (
    <>
      <PageHeader title="Agent plan" lead="AiMY's own plan for a task of several steps, and how far it has got." />
      <Section title="Working, blocked, being made, and finished">
        <ThemePair>
          <AgentPlanDemo />
        </ThemePair>
      </Section>
      <Section
        title="Steer it"
        lead="Move, take out and add the steps AiMY hasn't started; the new list goes back to AiMY."
      >
        <ThemePair>
          <PlanSteerDemo />
        </ThemePair>
      </Section>
      <Install name="agent-plan" exports="AgentPlan" />
      <Section title="Use it">
        <CodeBlock>{"<AgentPlan items={planFromTodos(stream.values?.todos)} planning={stream.isLoading}\n  onChange={(next) => steer({ todos: planToTodos(next) })} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="One item in progress at a time; a blocked item stays open and says why."
            dontText="Tick a step that didn't finish, or strike through and fade the done ones."
          />
          <DoDont
            doText="Put it above AiMY's words in the canvas, and say when the plan is from an earlier request."
            dontText="Show a plan for a one-step answer, or in a side sheet."
          />
        </div>
      </Section>
      <Source>
        <p>
          Agent Lab&apos;s Plan panel, fed by LangChain&apos;s <code>TodoListMiddleware</code>: the agent calls{" "}
          <code>write_todos</code> with the whole list on every update (<code>content</code> and <code>status</code>:{" "}
          <code>pending</code>, <code>in_progress</code>, <code>completed</code>), so the part draws whatever list it
          is given. LangChain&apos;s pattern strikes done items through and dims them; this keeps their ink, as the
          doctrine asks, and ticks them. The rows are the library&apos;s step list; the bar is Progress, behind the
          words.
        </p>
      </Source>
      <A11y
        items={[
          "A section named Plan; \"2 of 3 done\" is announced as it changes, with the step now in progress.",
          "Each item says done, in progress or waiting after its words.",
        ]}
      />
    </>
  )
}
