import type { Metadata } from "next"
import { RadioGroupDemo } from "@/components/docs/origin-gaps-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Radio group" }

export default function Page() {
  return (
    <>
      <PageHeader title="Radio group" lead="One required choice in a form, among a few options, with nothing chosen until the person chooses." />
      <Section title="A column with hints, a row, and the error">
        <ThemePair>
          <RadioGroupDemo />
        </ThemePair>
      </Section>
      <Install name="radio-group" exports="RadioGroup" />
      <Section title="Use it">
        <CodeBlock>{`<RadioGroup label="Likelihood" required value={v} onValueChange={setV}
  options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]}
  error={tried && !v ? "Choose how likely it is" : undefined} />`}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText="Use a radio group for a form's choice that has no safe default." dontText="Use Segmented for it: Segmented switches a view or a filter." />
          <DoDont doText="Say what each option means in a hint when the words alone don't." dontText="Pre-choose an option to save a click when the choice matters." />
        </div>
      </Section>
      <Source>
        <p>
          Origin&apos;s plan (10 Dec 2026) needed a required choice for a risk&apos;s likelihood and impact and for skipping a
          task&apos;s dependents. The ring follows the Checkbox: 17px, a 1px edge, the brand fill with a white dot, a
          28px hit area, and the words take the whole row as the target.
        </p>
      </Source>
      <A11y
        items={[
          "A radiogroup named by its label; arrow keys move and choose.",
          "The error is tied to the group and read out as it appears.",
        ]}
      />
    </>
  )
}
