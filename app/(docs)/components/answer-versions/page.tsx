import type { Metadata } from "next"
import { AnswerVersionsDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Answer versions" }

export default function Page() {
  return (
    <>
      <PageHeader title="Answer versions" lead="Every answer a question has had, kept: retrying never loses a better first answer." />
      <Section title="The second of two answers">
        <ThemePair>
          <AnswerVersionsDemo />
        </ThemePair>
      </Section>
      <Install name="answer-versions" exports="AnswerVersions" />
      <Section title="Use it">
        <CodeBlock>{"<Message speaker=\"aimy\" after={<AnswerVersions count={versions.length} index={shown} onIndexChange={setShown} />}>…</Message>"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Keep each version with the thread that followed it."} dontText={"Replace an answer when the person retries."} />
        </div>
      </Section>
      <Source>
        <p>LangChain&apos;s branching chat: editing a question or regenerating an answer forks from the checkpoint before it, and earlier branches stay reachable. Retry runs the tools again, so ResponseActions says so (retryRepeats).</p>
      </Source>
      <A11y items={["A group named Answer versions; \"2 of 3\" is announced as it changes.","The buttons say Earlier answer and Later answer."]} />
    </>
  )
}
