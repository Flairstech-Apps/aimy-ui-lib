import type { Metadata } from "next"
import { HelperAgentsDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Helper agents" }

export default function Page() {
  return (
    <>
      <PageHeader title="Helper agents" lead="Work AiMY hands to helper agents, each on its own card, under the step that started it." />
      <Section title="Three helpers, and five with the finished ones folded">
        <ThemePair>
          <HelperAgentsDemo />
        </ThemePair>
      </Section>
      <Install name="helper-agents" exports="HelperAgents" />
      <Section title="Use it">
        <CodeBlock>{"<HelperAgents helpers={helpersFrom(stream.subagents)}\n  renderSteps={(h) => <AgentSteps … />} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Name each helper and what it was asked; say a failure on its own card."} dontText={"Let one helper's failure stop the others, or hide it."} />
          <DoDont doText={"Fold finished helpers when there are five or more."} dontText={"Draw a wall of cards that all look alike."} />
        </div>
      </Section>
      <Source>
        <p>Deep Agents&apos; subagent streaming: the main agent delegates to specialists, each with its own status, messages and tool calls, indexed by the tool call that started it. Statuses in words, the step list&apos;s tick and cross, the run&apos;s shine on the working ones.</p>
      </Source>
      <A11y items={["Each card's head is a button that says whether it is open.","\"2 of 5 done\" is announced as it changes."]} />
    </>
  )
}
