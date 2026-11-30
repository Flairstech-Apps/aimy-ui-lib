import type { Metadata } from "next"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"
import { PetCast, PetPlayground, PetStates } from "@/components/docs/pet-demos"

export const metadata: Metadata = { title: "Pets" }

export default function Page() {
  return (
    <>
      <PageHeader
        title="Pets"
        lead="AiMY's desktop pets: one for each product, in three looks, with twenty-nine states that follow what the product is doing."
      />
      <Section title="One pet for each product">
        <ThemePair>
          <PetCast />
        </ThemePair>
      </Section>
      <Section title="Drive her with the product's own events" lead="Play a request or a recorded meeting, or send one event at a time. An event she can't take now is refused and the log says why.">
        <ThemePair>
          <PetPlayground />
        </ThemePair>
      </Section>
      <Section title="Every state">
        <PetStates />
      </Section>
      <Install name="aimy-pet" exports="AimyPet, PET_FOR_PRODUCT, PET_STATES, PET_CHARACTERS, PET_LOOKS, petDrawing" />
      <Section title="Use it">
        <CodeBlock>
          {
            '@import "@flairstech-aimy/tokens/pet.css";   /* once, in the app\'s CSS */\n\nconst pet = useRef<PetHandle>(null)\n<AimyPet ref={pet} character={PET_FOR_PRODUCT.sales} look="pixel" speech\n  speech={{ onChoose: (event) => track(event) }} onChange={(info) => log(info)} />\n\n// the product moves her\npet.current?.send("typing")     // listening\npet.current?.send("submit")     // thinking\npet.current?.send("reply")      // speaking\npet.current?.send("replyDone")  // completed, then happy, then idle'
          }
        </CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText="Give each product its own pet, and move her with the product's real events." dontText="Force states in product code, or play two pets for one product." />
          <DoDont doText="Let her ask in one click (Record, Upload, Copy link) in her bubble." dontText="Ask for a confirmation the person has to close." />
          <DoDont doText="Check that everyone in a call agreed before she records (consent)." dontText="Start recording straight from the meeting state." />
        </div>
      </Section>
      <Source>
        <p>
          The pets showcase (aimy-pet-states, 27 Nov 2026), ported verbatim: the state machine (aimy-pet-core.js), each
          pet&apos;s drawing code, the cast (who each pet is and what she says), the speech bubble and movement, and their
          CSS, now @flairstech-aimy/tokens/pet.css. The machine refuses any event its state doesn&apos;t list, so two
          animations never clash; interruptions (asking, sharing, consent, needs you) return her to what she was doing.
          Lilac is Sales, Wisp is Knowledge, Indigo is Talent, Pixel is QA (proposed) and Orb is Voice. The engine loads
          the first time a pet is shown; a pet is drawn when she scrolls into view and pauses when she leaves it.
        </p>
      </Source>
      <A11y
        items={[
          "Each pet is an image named by who she is and her product; her state is in her bubble's words.",
          "The bubble's choices are buttons: arrow keys move between them, Enter chooses, Escape closes; it never takes focus from the app.",
          "Under reduced motion her animations hold still.",
        ]}
      />
    </>
  )
}
