import type { Metadata } from "next"
import Link from "next/link"
import { BandFitStatesDemo, BandFitTableDemo, BandFitToneDemo } from "@/components/docs/band-fit-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Band fit" }

export default function Page() {
  return (
    <>
      <PageHeader
        title="Band fit"
        lead="Where a value sits against a band someone set: the state in words and colour, which way it is off, and how far. How it is worked out opens on hover, focus or tap."
      />
      <Section
        title="In a table"
        lead="Hover, focus or tap a pill to see the band and the sum. Out of band, the planned column offers the one thing to do about it."
      >
        <ThemePair stack>
          <BandFitTableDemo />
        </ThemePair>
      </Section>
      <Section title="Every state" lead="In band, below, above, a miss that would round to nothing, and no band set.">
        <ThemePair>
          <BandFitStatesDemo />
        </ThemePair>
      </Section>
      <Section
        title="When the other side is the problem"
        lead="Below is amber and above is red by default. Pass tones where that is the wrong way round, and a noun when it isn't a band."
      >
        <ThemePair>
          <BandFitToneDemo />
        </ThemePair>
      </Section>
      <Install name="band-fit" exports="BandFit, bandFit" />
      <Section title="Use it">
        <CodeBlock>{`<BandFit
  value={63000}
  min={40000}
  max={60000}
  label="Planned salary"
  format={(n) => \`€\${n.toLocaleString("en")}\`}
  action={{ label: "Review the offer", onClick: openReview }}
/>

// Sort or count by it without drawing it:
const { state, share } = bandFit(63000, 40000, 60000) // "above", 0.05`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Say how far and which way: ↑ 5% above band. The arrow and the words agree, and the colour says whether that side is a problem."
            dontText="Show only the state (Above band), only a colour, or a bare +5% that doesn't say against what."
          />
          <DoDont
            doText="Measure against a band someone actually set: the role's salary band, an agreed range. With none, it says No band set."
            dontText="Invent a band from the average, or show 0% when there is no band to measure against."
          />
          <DoDont
            doText="Let the explanation show the band and the sum as equations with the person's own figures, and put the one action that fixes it inside."
            dontText="Explain it in a Tooltip that a touch screen can't open, or in a sentence of subtract-then-divide."
          />
        </div>
      </Section>
      <Source>
        <p>
          New in the library, from a teammate&apos;s request on a salary screen whose Planned band fit and Current band
          fit columns showed only In band, Below band and Above band (3 Dec 2026): &quot;can we show 5% (symbol for
          above/below) then over hover explain&quot;. Nour chose the form with the arrow, figure and words in one pill,
          in the <Link href="/components/tag/">Tag</Link>&apos;s shape, over a separate figure or a band strip. The
          explanation is a <Link href="/components/hover-card/">HoverCard</Link> holding a{" "}
          <Link href="/components/formula/">Formula</Link>. It is the first pattern in{" "}
          <Link href="/foundations/data/">Data</Link>.
        </p>
      </Source>
      <A11y
        items={[
          "Each pill is a button named by its words (5% above band), so the state never rests on colour or the arrow, which is hidden from screen readers.",
          "The explanation opens on keyboard focus as well as hover and tap, and is linked to the pill while open, so it is read after the name. Tab moves into its action; Escape closes it.",
          "The equations are read as sentences: Over the top, €3,000, equals Planned salary, €63,000, minus Band top, €60,000.",
        ]}
      />
    </>
  )
}
