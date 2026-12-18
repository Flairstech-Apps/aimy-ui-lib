import type { Metadata } from "next"
import { A11y, Install, Row, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"
import { Tag } from "@/registry/aimy/ui/tag"

export const metadata: Metadata = { title: "Tag" }

export default function TagPage() {
  return (
    <>
      <PageHeader
        title="Tag"
        lead="The name of a state: a dot and plain words. No capsule, fill or edge, so it never looks like something to press. States that need someone, warn and error, show an icon in their colour instead of the dot. The word is always there; colour only backs it up."
      />
      <Section title="Tones">
        <ThemePair>
          <div className="flex flex-col gap-5">
            <Row label="neutral, ok, warn, err, info">
              <Tag>Not started</Tag>
              <Tag tone="ok">Meeting Set</Tag>
              <Tag tone="warn">Needs reply</Tag>
              <Tag tone="err">Bounced</Tag>
              <Tag tone="info">In review</Tag>
            </Row>
            <Row label="ai, accent">
              <Tag tone="ai">Drafted by AiMY</Tag>
              <Tag tone="accent">Priority</Tag>
            </Row>
          </div>
        </ThemePair>
      </Section>
      <Install name="tag" exports="Tag" />
      <Section title="Use it">
        <CodeBlock>{`<Tag tone="ok">Meeting Set</Tag>
<Tag tone="warn">Needs reply</Tag>`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText="Write the state as a name in sentence case: Meeting Set, Needs reply." dontText="Set tags in capitals, or write a sentence in a tag." />
          <DoDont doText="Pick the tone from the outcome: done is ok, wrong is err." dontText="Use colour to sort categories. Colour marks an outcome, not a kind." />
          <DoDont doText="Give a tag its own icon when the state has one; it takes the tone's colour and replaces the dot." dontText="Put the tag back in a capsule or give it a fill to make it stand out." />
        </div>
      </Section>
      <Source>
        <p>
          The visual-identity refresh (your choice, 15 Dec; <code>REFRESH-LOG.md</code> 1.12): a 7px dot and the words in
          the primary ink, 12px, 22px tall as before, no side padding. Warn and error words take their <code>-text</code>{" "}
          ink at 600 with a 13px Lucide mark (triangle-alert, circle-x) in place of the dot: &quot;Dots and icons&quot;,
          your default. Neutral is a hollow ring; AiMY and accent take the violet. It replaces Knowledge&apos;s filled{" "}
          <code>.tag</code> (28 Oct), which still had a ground behind the words.
        </p>
      </Source>
      <A11y items={["Words carry the state, so it reads with no colour at all.", "Words are in the primary ink, or the warn and error inks, which clear 4.5:1 on cards and the page in both themes."]} />
    </>
  )
}
