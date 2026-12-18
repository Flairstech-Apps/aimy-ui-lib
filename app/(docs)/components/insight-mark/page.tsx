import type { Metadata } from "next"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"
import { Button } from "@/registry/aimy/ui/button"
import { Card, CardFoot, CardHead, CardSummary, CardTitle, CardType } from "@/registry/aimy/ui/card"
import { InsightMark } from "@/registry/aimy/ui/insight-mark"
import { Tag } from "@/registry/aimy/ui/tag"

export const metadata: Metadata = { title: "Insight mark" }

function Demo() {
  return (
    <div className="grid max-w-[24rem] gap-3">
      <Card>
        <CardHead>
          <Tag>Not called</Tag>
          <CardType>QA and test automation</CardType>
        </CardHead>
        <div className="flex items-start justify-between gap-3 pe-4 [&>h3]:min-w-0 [&>h3]:flex-1">
          <CardTitle>Mia Bell</CardTitle>
          {/* centred on the title's first line (6px above it, then a 22.5px line): 4px down */}
          <InsightMark className="mt-1">
            Retail at <b>40 staff</b>, and this campaign sells QA and testing to energy and utilities: a weak fit.
          </InsightMark>
        </div>
        <CardSummary>Head of Back Office, Norstone Markets</CardSummary>
        <CardFoot>
          <Button size="sm">Out of hours</Button>
        </CardFoot>
      </Card>
    </div>
  )
}

export default function InsightMarkPage() {
  return (
    <>
      <PageHeader
        title="Insight mark"
        lead="AiMY's line about a record, behind AiMY's mark. The card stays clean; point at the mark, Tab to it or tap it to read what AiMY noticed."
      />
      <Section title="On a card" lead="The mark ends the title's row. The action the line explains stays on the card.">
        <ThemePair>
          <Demo />
        </ThemePair>
      </Section>
      <Install name="insight-mark" exports="InsightMark" />
      <Section title="Use it">
        <CodeBlock>{`<div className="flex items-start justify-between gap-3 pe-4">
  <CardTitle>Mia Bell</CardTitle>
  <InsightMark className="mt-1">Retail at <b>40 staff</b>: a weak fit for this campaign.</InsightMark>
</div>`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Put AiMY's line behind the mark and keep its lever on the card: the figure and the button that acts on it stay side by side."
            dontText="Move the action into the mark's card too, so the card no longer says what to do."
          />
          <DoDont
            doText="One mark per card, at the end of the title's row."
            dontText="Repeat the mark on every row of a list, or print the line and the mark both."
          />
        </div>
      </Section>
      <Source>
        <p>
          The visual-identity refresh (your choice, 17 Dec: &quot;hide aimy insights on the cards behind an aimy icon
          that reveals the insight on hover&quot;, &quot;goal is to make things cleaner&quot;;{" "}
          <code>REFRESH-LOG.md</code> 1.20b). Sales&apos; <code>.b-aimy</code> and Knowledge&apos;s{" "}
          <code>.tc-ins-say</code> lines, no longer printed on the card. The chip is round (round is AiMY&apos;s shape)
          in AiMY&apos;s two colours with a faint ring, stronger on hover and while open. It opens with HoverCard&apos;s
          behaviour.
        </p>
      </Source>
      <A11y
        items={[
          "The mark is a button named What AiMY noticed; the line opens on focus as well as hover, and on a tap.",
          "Escape closes it and focus stays on the mark. A press on the mark never opens the card under it.",
        ]}
      />
    </>
  )
}
