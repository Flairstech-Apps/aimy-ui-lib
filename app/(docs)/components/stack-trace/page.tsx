import type { Metadata } from "next"
import { StackTraceDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Stack trace" }

export default function Page() {
  return (
    <>
      <PageHeader title="Stack trace" lead="An error with where it happened, for developers." />
      <Section title="An error in the project's code">
        <ThemePair>
          <StackTraceDemo />
        </ThemePair>
      </Section>
      <Install name="stack-trace" exports="StackTrace, parseStack" />
      <Section title="Use it">
        <CodeBlock>{"<StackTrace error={err} openFile={(file, line) => openInEditor(file, line)} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Show developers the project's own frames first."} dontText={"Show a stack trace to people who aren't developers: use RecoveryState."} />
        </div>
      </Section>
      <Source>
        <p>AI Elements&apos; Stack Trace.</p>
      </Source>
      <A11y items={["Library frames are behind a button that says how many."]} />
    </>
  )
}
