import type { Metadata } from "next"
import { ContextMeterDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Context meter" }

export default function Page() {
  return (
    <>
      <PageHeader title="Context meter" lead="How much of the conversation AiMY can keep in mind, and what to do when it fills." />
      <Section title="Plenty of room, and nearly full">
        <ThemePair>
          <ContextMeterDemo />
        </ThemePair>
      </Section>
      <Install name="context-meter" exports="ContextMeter" />
      <Section title="Use it">
        <CodeBlock>{"<ContextMeter used={usage.input_tokens} limit={model.contextWindow} onSummarise={compact} onNewChat={startFresh} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Say what a full conversation means and offer the way out."} dontText={"Show a token count on its own."} />
        </div>
      </Section>
      <Source>
        <p>AI Elements&apos; Context. The bar is Progress as a meter, warn from 80% and error from 95%, behind words that say what it means.</p>
      </Source>
      <A11y items={["A meter with a name; what it means is text, not only the bar's colour."]} />
    </>
  )
}
