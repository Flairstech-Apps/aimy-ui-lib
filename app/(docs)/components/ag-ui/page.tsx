import type { Metadata } from "next"
import { AgUiDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "AG-UI" }

export default function Page() {
  return (
    <>
      <PageHeader title="AG-UI" lead="The open agent-to-app protocol, read into the plan, steps, reasoning and answer the AI parts show." />
      <Section title="An AG-UI event stream, folded into the run">
        <ThemePair>
          <AgUiDemo />
        </ThemePair>
      </Section>
      <Install name="ag-ui" exports="useAgUiRun, agUiReducer, agUiAnswer, applyJsonPatch, AG_UI_START" />
      <Section title="Use it">
        <CodeBlock>{"const run = useAgUiRun()\nagent.subscribe({ onEvent: ({ event }) => run.apply(event) })   // @ag-ui/client's AgentSubscriber; CopilotKit, any AG-UI agent\nconst { text, reasoning } = agUiAnswer(run.state)\n<Message speaker=\"aimy\" status={run.state.status === \"running\" ? \"streaming\" : \"done\"}\n  before={<><AgentPlan items={planFromTodos(run.state.state.todos)} /><Reasoning text={reasoning} streaming={run.state.status === \"running\"} /><ToolResults calls={run.state.toolCalls} /></>}>\n  <StreamingText text={text} />\n</Message>"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Read the plan from the agent's shared state, and interrupts from how the run finished."} dontText={"Poll the agent, or parse its text for a plan."} />
        </div>
      </Section>
      <Source>
        <p>AG-UI (CopilotKit, open): RUN_STARTED and RUN_FINISHED (with an interrupt outcome) or RUN_ERROR; TEXT_MESSAGE_* and REASONING_MESSAGE_* deltas; TOOL_CALL_START, ARGS (JSON fragments), END and RESULT; STATE_SNAPSHOT and STATE_DELTA (JSON Patch); ACTIVITY_*; STEP_*; SUBAGENT_*; CUSTOM, which carries A2UI. Names are read in either case; the older THINKING_* events are read as reasoning.</p>
      </Source>
      <A11y items={["The parts it feeds keep their own announcements; the adapter adds none."]} />
    </>
  )
}
