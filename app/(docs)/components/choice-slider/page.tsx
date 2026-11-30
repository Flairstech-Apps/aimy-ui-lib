import type { Metadata } from "next"
import { ChoiceSliderDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Choice slider" }

export default function Page() {
  return (
    <>
      <PageHeader title="Choice slider" lead="A number AiMY asks the person to choose, with what each value means." />
      <Section title="A discount, with what it means">
        <ThemePair>
          <ChoiceSliderDemo />
        </ThemePair>
      </Section>
      <Install name="choice-slider" exports="ChoiceSlider" />
      <Section title="Use it">
        <CodeBlock>{"<ChoiceSlider label=\"Discount\" min={0} max={30} step={5} defaultValue={10} unit=\"%\"\n  means={(v) => `About £${v * 420} off`} onPick={(v) => answer(v)} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Say what the value means beside it."} dontText={"Show a bare number."} />
        </div>
      </Section>
      <Source>
        <p>Tool UI&apos;s Parameter Slider, on the browser&apos;s own range control.</p>
      </Source>
      <A11y items={["The browser's slider: arrows, Page Up and Down, Home and End; its value is read with what it means."]} />
    </>
  )
}
