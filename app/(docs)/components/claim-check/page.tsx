import type { Metadata } from "next"
import { ClaimDemo } from "@/components/docs/run-care-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Claim check" }

export default function Page() {
  return (
    <>
      <PageHeader title="Claim check" lead="Whether each thing AiMY says was checked, and by what, right after it." />
      <Section title="Checked by a tool, by a person, and AiMY's word">
        <ThemePair>
          <ClaimDemo />
        </ThemePair>
      </Section>
      <Install name="claim-check" exports="Claim" />
      <Section title="Use it">
        <CodeBlock>{"<Claim check=\"tool\" by=\"the CRM\">Kestrel's contract ends on 31 December.</Claim>\n<Claim check=\"person\" by=\"Lina Farouk\">Same-terms renewals need no approval.</Claim>\n<Claim check=\"none\" onCheck={checkUsage}>Their usage grew 18% this quarter.</Claim>"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Mark the claims a decision rests on, and offer the check on one that wasn't checked."} dontText={"Mark every sentence, or explain AiMY's reasoning instead of checking."} />
          <DoDont doText={"Say what checked it: the CRM, the usage report, a named person."} dontText={"Say Verified with nothing behind it."} />
        </div>
      </Section>
      <Source>
        <p>Kim et al. (CHI 2025): sources and visible inconsistencies cut reliance on wrong answers, where explanations alone raise it. A survey of 239 reviewers (2026) found most want more evidence before approving AI-written changes. AnswerPart says where a part came from; Claim says whether it was checked.</p>
      </Source>
      <A11y items={["The check is words after the claim, read in order; its icon is decoration.", "Check it is a button."]} />
    </>
  )
}
