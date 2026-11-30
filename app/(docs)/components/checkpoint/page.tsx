import type { Metadata } from "next"
import { CheckpointDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Checkpoint" }

export default function Page() {
  return (
    <>
      <PageHeader title="Checkpoint" lead="A point in the conversation to go back to." />
      <Section title="Go back to before AiMY changed three deals">
        <ThemePair>
          <CheckpointDemo />
        </ThemePair>
      </Section>
      <Install name="checkpoint" exports="Checkpoint" />
      <Section title="Use it">
        <CodeBlock>{"<Checkpoint label=\"Before AiMY changed 3 deals\" at={savedAt} onRestore={() => restore(id)} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Go back at once and offer Undo."} dontText={"Ask \"Are you sure?\" before going back."} />
        </div>
      </Section>
      <Source>
        <p>AI Elements&apos; Checkpoint, and LangChain&apos;s time travel: a saved point in the thread. The line is the hairline; the action is a text button.</p>
      </Source>
      <A11y items={["A group named by the point; the time and the action follow it."]} />
    </>
  )
}
