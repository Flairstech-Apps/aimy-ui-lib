import type { Metadata } from "next"
import { AnswerOriginDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Answer origin" }

export default function Page() {
  return (
    <>
      <PageHeader title="Answer origin" lead="Where each part of an answer comes from: your sources, a tool, or AiMY's own knowledge." />
      <Section title="An answer from a tool, a policy, background knowledge, and a source that didn't answer">
        <ThemePair>
          <AnswerOriginDemo />
        </ThemePair>
      </Section>
      <Install name="answer-origin" exports="AnswerOrigin, AnswerPart" />
      <Section title="Use it">
        <CodeBlock>{"<AnswerPart origin=\"tool\" detail=\"Salesforce\">Kestrel's plan ends on 31 December.</AnswerPart>\n<AnswerPart origin=\"knowledge\">Annual plans usually renew 30 days ahead.</AnswerPart>\n<AnswerOrigin origin=\"unreachable\" detail=\"the CRM\" />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Label background knowledge as such, and say first when a source couldn't be reached."} dontText={"Pass background knowledge off as if it came from the person's sources."} />
        </div>
      </Section>
      <Source>
        <p>Agent Lab&apos;s agent-behavior skill: when a source fails, say so first and plainly; never present background knowledge as if it came from that source; label it and note it may be out of date. Citations still name the exact source; this says which kind of ground a passage stands on.</p>
      </Source>
      <A11y items={["The label is text before the passage, so it is read first."]} />
    </>
  )
}
