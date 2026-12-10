import type { Metadata } from "next"
import { SectionHeadDemo } from "@/components/docs/origin-gaps-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Section head" }

export default function Page() {
  return (
    <>
      <PageHeader title="Section head" lead="A page section's heading, with how many it holds and its one action." />
      <Section title="With a count, a line and an action; a count in words">
        <ThemePair>
          <SectionHeadDemo />
        </ThemePair>
      </Section>
      <Install name="section-head" exports="SectionHead" />
      <Section title="Use it">
        <CodeBlock>{`<section aria-labelledby="needs">
  <SectionHead id="needs" title="Needs you" count={8} action={<Button size="sm">Show all</Button>} />
  …
</section>`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText="Say the count in words when it isn't exact: at least 8." dontText="Show a total the data can't back." />
          <DoDont doText="One action at the end of the heading, for the whole section." dontText="Use a Disclosure for an open-ended list: the list stays open." />
        </div>
      </Section>
      <Source>
        <p>
          Origin&apos;s plan (10 Dec 2026) drew each home section as a heading in the type scale&apos;s title step with
          its count. This is that heading as a part, so every page draws it the same way.
        </p>
      </Source>
      <A11y items={["A real heading at the level you give (2 by default).", "The section is named by it through aria-labelledby."]} />
    </>
  )
}
