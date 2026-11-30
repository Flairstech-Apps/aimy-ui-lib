import type { Metadata } from "next"
import { CodeDiffDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Code diff" }

export default function Page() {
  return (
    <>
      <PageHeader title="Code diff" lead="A change to a file, line by line." />
      <Section title="A config change">
        <ThemePair>
          <CodeDiffDemo />
        </ThemePair>
      </Section>
      <Install name="code-diff" exports="CodeDiff, diffLines" />
      <Section title="Use it">
        <CodeBlock>{"<CodeDiff file=\"src/config.ts\" before={old} after={next} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Say added and removed in words and signs, not colour alone."} dontText={"Scroll a diff sideways."} />
        </div>
      </Section>
      <Source>
        <p>AI Elements&apos; and Tool UI&apos;s code diff, on the library&apos;s card. For prose, Suggestion.</p>
      </Source>
      <A11y items={["Each changed line is read as Added or Removed first."]} />
    </>
  )
}
