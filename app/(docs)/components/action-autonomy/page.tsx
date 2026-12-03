import type { Metadata } from "next"
import { ActionAutonomyDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Action autonomy" }

export default function Page() {
  return (
    <>
      <PageHeader title="Action autonomy" lead="Which of AiMY's actions it may take without asking, tool by tool, set by the person." />
      <Section title="Four actions, one with a limit and one locked">
        <ThemePair>
          <ActionAutonomyDemo />
        </ThemePair>
      </Section>
      <Install name="action-autonomy" exports="ActionAutonomy" />
      <Section title="Use it">
        <CodeBlock>{"<ActionAutonomy rules={rules} onChange={save} />\n// LangChain: create_agent(…, middleware=[HumanInTheLoopMiddleware(interrupt_on=toInterruptOn(rules, toolNames))])  // toolNames: every tool, so one with no rule asks\n// Or in a JavaScript backend: if (shouldAsk(rules, call.name, call.args)) interrupt(…)"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Lock anything that can't be undone to asking, and say why."} dontText={"Let a setting stop AiMY asking before it deletes or spends past a limit."} />
          <DoDont doText={"Say each change in a toast with Undo."} dontText={"Change how free AiMY is without telling the person."} />
        </div>
      </Section>
      <Source>
        <p>LangChain&apos;s human in the loop: interrupt_on per tool, allowed decisions per tool&apos;s risk, and a when check so calls under a limit run without asking. The rows follow the bridge&apos;s AskPolicy and the Autonomy part: Segmented choices, a lock with the reason, a toast with Undo.</p>
      </Source>
      <A11y items={["Each row's choice is a radio group named by the action.","The limit's field has a visible label."]} />
    </>
  )
}
