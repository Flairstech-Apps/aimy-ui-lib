import type { Metadata } from "next"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"
import { BriefActions, BriefLines } from "@/registry/aimy/ui/brief"
import { BriefGreeting } from "@/registry/aimy/ui/brief-greeting"
import { Button } from "@/registry/aimy/ui/button"

export const metadata: Metadata = { title: "Brief greeting" }

const READ = "Four callbacks are past the day they asked for. Two meetings start before noon."

function Demo() {
  return (
    <BriefGreeting date="Friday 18 December · 9:12" greeting="Good morning, Engy." read={READ}>
      <BriefLines
        lines={[
          <>
            <b>4 callbacks</b> are past the day they asked for.
          </>,
          <>
            <b>2 meetings</b> start before noon.
          </>,
        ]}
      />
      <BriefActions>
        <Button variant="brand">Call the first one</Button>
        <Button>See the meetings</Button>
      </BriefActions>
    </BriefGreeting>
  )
}

export default function BriefGreetingPage() {
  return (
    <>
      <PageHeader
        title="Brief greeting"
        lead="The head of a home brief: the day and the greeting, with AiMY's orb beside them. Press the orb to hear the brief."
      />
      <Section
        title="The home brief"
        lead="Point at the orb, or Tab to it, to see what it does. Narrow the frame and the orb goes under the brief."
      >
        <ThemePair>
          <Demo />
        </ThemePair>
      </Section>
      <Section title="With room" lead="On a page wider than 760px the orb sits beside the day and the greeting.">
        <div className="rounded-xl border border-edge bg-card p-6">
          <Demo />
        </div>
      </Section>
      <Install name="brief-greeting" exports="BriefGreeting, ListenOrb" />
      <Section title="Use it">
        <CodeBlock>{`<BriefGreeting date="Friday 18 December · 9:12" greeting="Good morning, Engy." read={briefText}>
  <BriefLines lines={lines} />
  <BriefActions>…</BriefActions>
</BriefGreeting>`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Greet only on the home brief."
            dontText="Greet at the top of a document's side panel; there it is an ordinary AiMY insight."
          />
          <DoDont
            doText="Give the orb the brief's own words to read."
            dontText="Leave the orb as decoration with nothing to say: without read there is no orb."
          />
        </div>
      </Section>
      <Source>
        <p>
          The visual-identity refresh (your choice, 14 to 16 Dec; <code>REFRESH-LOG.md</code> 1.15 and 1.16), shared by
          both products: Astra&apos;s Listen to brief with the library&apos;s own Silk orb, unchanged. The greeting is
          38px, 600, -0.03em, line height 1.12; the date line 13px with a 15px calendar.
        </p>
      </Source>
      <A11y
        items={[
          "The orb is a toggle button named by its label, Listen to brief or Stop listening; the label shows on focus.",
          "It reads with the browser's own voice and stops when pressed again or when the page closes.",
        ]}
      />
    </>
  )
}
