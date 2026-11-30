import type { Metadata } from "next"
import { StagedDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Staged changes" }

export default function Page() {
  return (
    <>
      <PageHeader title="Staged changes" lead="AiMY's suggested values tried on the real fields, each one yours to keep or put back." />
      <Section title="AiMY fills a deal from an email; you keep or put back">
        <ThemePair>
          <StagedDemo />
        </ThemePair>
      </Section>
      <Install name="staged-changes" exports="StagingProvider, useStaged, useStaging, StagedNote, StagedBar" />
      <Section title="Use it">
        <CodeBlock>{"<StagingProvider>\n  <StagedBar />\n  <Input value={stage.value} onChange={(e) => stage.set(e.target.value)} />\n  <StagedNote field={stage} />\n</StagingProvider>\nconst stage = useStaged(\"stage\", { label: \"Stage\", value, onChange: setValue })\nuseStaging().stage([{ id: \"stage\", value: \"Negotiation\" }])"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Show AiMY's values on the fields they change, saying what each was before."} dontText={"Save AiMY's values before the person keeps them."} />
          <DoDont doText={"Let the person edit a staged field: their edit keeps it."} dontText={"Lock a field while AiMY's value is on it."} />
        </div>
      </Section>
      <Source>
        <p>Vercel UI SDK&apos;s staged changes (try suggested values on real controls, then revert), in AiMY&apos;s words and parts. The bar is the brand&apos;s dim ground with the AiMY mark, as the bridge&apos;s asks are.</p>
      </Source>
      <A11y items={["The bar is a status region: how many fields AiMY filled is read out.","Each note sits under its field and says what it was before."]} />
    </>
  )
}
