import type { Metadata } from "next"
import { ToolResultsDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Tool results" }

export default function Page() {
  return (
    <>
      <PageHeader title="Tool results" lead="What each tool call found, drawn as the right part, or as a plain card that says it in words." />
      <Section title="Finished, running, failed, and one drawn as a widget">
        <ThemePair>
          <ToolResultsDemo />
        </ThemePair>
      </Section>
      <Install name="tool-results" exports="ToolResults" />
      <Section title="Use it">
        <CodeBlock>{"<ToolResults calls={stream.toolCalls} describe={describe}\n  renderers={{ search_candidates: (c) => <CandidateCards people={c.output as Person[]} /> }} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Give the tools people care about a renderer that draws a library part."} dontText={"Show raw JSON in the open, or a blank card while a call runs."} />
          <DoDont doText={"Keep exactly what went in and came out one click away."} dontText={"Hide a failed call; say why it failed."} />
        </div>
      </Section>
      <Source>
        <p>LangChain&apos;s tool-calling pattern: a card per call, chosen by tool name, with a generic fallback; the same call moves from running to finished or error in place, and parallel calls resolve on their own. Finished results use the chat widgets (WidgetFrame and the parts inside it).</p>
      </Source>
      <A11y items={["Each card's head is a button that says whether it is open and whether the call is working, done or failed."]} />
    </>
  )
}
