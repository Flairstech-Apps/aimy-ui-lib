import type { Metadata } from "next"
import { OptionListDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Option list" }

export default function Page() {
  return (
    <>
      <PageHeader title="Option list" lead="AiMY offers choices in the thread; the person picks." />
      <Section title="Pick one, or pick several">
        <ThemePair>
          <OptionListDemo />
        </ThemePair>
      </Section>
      <Install name="option-list" exports="OptionList" />
      <Section title="Use it">
        <CodeBlock>{"<OptionList question=\"Which deal should I update?\" options={deals} onPick={(values) => answer(values)} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Send a single choice in one press."} dontText={"Ask the person to choose in a dropdown or a modal."} />
        </div>
      </Section>
      <Source>
        <p>Tool UI&apos;s Option List: choices sent back to the assistant and kept as the record.</p>
      </Source>
      <A11y items={["Several choices are checkboxes in a group named by the question; the picked ones are announced."]} />
    </>
  )
}
