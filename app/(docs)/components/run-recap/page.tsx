import type { Metadata } from "next"
import { RunRecapDemo } from "@/components/docs/run-care-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Run recap" }

export default function Page() {
  return (
    <>
      <PageHeader title="Run recap" lead="What a run did while the person was away: what can't be undone first, then what changed, what waits on them and how it was checked." />
      <Section title="Coming back to a finished run">
        <ThemePair>
          <RunRecapDemo />
        </ThemePair>
      </Section>
      <Install name="run-recap" exports="RunRecap" />
      <Section title="Use it">
        <CodeBlock>{"<RunRecap task=\"Kestrel's renewal\" ended=\"finished\" at={finishedAt}\n  irreversible={[\"Sent the renewal email to Dana Whitfield\"]}\n  changes={[{ label: \"Moved Kestrel Logistics to Proposal\", undo: putBack }]}\n  waiting={{ label: \"a discount of £650, over your £500 limit\", onOpen: openReview }}\n  checked={[\"The contract end date, against the CRM\"]} onOpen={openRun} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Put what can't be undone first, then each change with its Undo."} dontText={"Bury a sent email under a list of field edits."} />
          <DoDont doText={"Show it once, when the person comes back; RunBanner says where a run stands."} dontText={"Keep a recap on screen for a run the person watched happen."} />
        </div>
      </Section>
      <Source>
        <p>From the studies of background agents: people who come back to a run need the irreversible actions first, what needs them, and the evidence, before the detail. The list and Undo follow ChangeHistory.</p>
      </Source>
      <A11y items={["A labelled region; each part is a list under its own heading.", "Answer AiMY and each Undo are buttons with the change beside them."]} />
    </>
  )
}
