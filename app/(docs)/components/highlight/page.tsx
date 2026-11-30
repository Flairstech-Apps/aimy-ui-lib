import type { Metadata } from "next"
import { HighlightDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Search highlighting" }

export default function Page() {
  return (
    <>
      <PageHeader title="Search highlighting" lead="Search that forgives typing, with the letters that matched marked." />
      <Section title="Forgiving search with what matched">
        <ThemePair>
          <HighlightDemo />
        </ThemePair>
      </Section>
      <Install name="highlight" exports="Highlight, fuzzyScore, matchRanges, matchSegments" />
      <Section title="Use it">
        <CodeBlock>{"const hits = items.map((i) => ({ i, s: fuzzyScore(query, i.name) })).filter((h) => h.s > 0).sort((a, b) => b.s - a.s)\n<Highlight text={hit.i.name} query={query} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Mark the match in the text's own ink on a tint."} dontText={"Mark it by fading the rest."} />
        </div>
      </Section>
      <Source>
        <p>Vercel UI SDK&apos;s text-match helpers.</p>
      </Source>
      <A11y items={["The text reads as one; the marks are visual only."]} />
    </>
  )
}
