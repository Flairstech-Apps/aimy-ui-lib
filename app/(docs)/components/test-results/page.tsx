import type { Metadata } from "next"
import { TestResultsDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Test results" }

export default function Page() {
  return (
    <>
      <PageHeader title="Test results" lead="What a test run found, failures first." />
      <Section title="One failure among passes">
        <ThemePair>
          <TestResultsDemo />
        </ThemePair>
      </Section>
      <Install name="test-results" exports="TestResults" />
      <Section title="Use it">
        <CodeBlock>{"<TestResults suites={suites} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Lead with the failures and their messages."} dontText={"Bury a failure among passes."} />
        </div>
      </Section>
      <Source>
        <p>AI Elements&apos; Test Results.</p>
      </Source>
      <A11y items={["Each test says passed, failed or skipped in words."]} />
    </>
  )
}
