import type { Metadata } from "next"
import { LinkPreviewDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Link preview" }

export default function Page() {
  return (
    <>
      <PageHeader title="Link preview" lead="A link shown as what it is, with the site it goes to." />
      <Section title="Links in a reply">
        <ThemePair>
          <LinkPreviewDemo />
        </ThemePair>
      </Section>
      <Install name="link-preview" exports="LinkPreview" />
      <Section title="Use it">
        <CodeBlock>{"<LinkPreview url={url} title=\"Kestrel pricing\" description=\"Plans and what they include\" />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Always show the site."} dontText={"Hide where a link goes behind its title."} />
        </div>
      </Section>
      <Source>
        <p>Tool UI&apos;s Link Preview.</p>
      </Source>
      <A11y items={["One link named by its title; it says it opens in a new tab."]} />
    </>
  )
}
