import type { Metadata } from "next"
import { ChangeHistoryDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Change history" }

export default function Page() {
  return (
    <>
      <PageHeader title="Change history" lead="What changed and who changed it, with Undo, and a way to take back only AiMY's changes." />
      <Section title="Your changes and AiMY's, each with Undo">
        <ThemePair>
          <ChangeHistoryDemo />
        </ThemePair>
      </Section>
      <Install name="change-history" exports="ChangeHistory, createChangeHistory, useChangeHistory" />
      <Section title="Use it">
        <CodeBlock>{"const history = createChangeHistory()\nhistory.record({ by: \"person\", label: \"Stage set to Negotiation\", undo: () => setStage(was) })\nconst bridge = createAgentBridge({ onActivity: (a) => a.status === \"done\" && a.by === \"aimy\" &&\n  history.record({ by: \"aimy\", label: a.sentence, undo: a.undo }) })\n<ChangeHistory history={history} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Take back AiMY's changes without touching the person's own."} dontText={"Undo everything to undo AiMY."} />
        </div>
      </Section>
      <Source>
        <p>Vercel UI SDK&apos;s history with a source per change and undo per source. Rows follow Activity: who in words (AiMY in the AI ink), what happened, when, and Undo.</p>
      </Source>
      <A11y items={["A section named What changed; Whose changes is a radio group; each row's Undo names nothing extra, the row is read first."]} />
    </>
  )
}
