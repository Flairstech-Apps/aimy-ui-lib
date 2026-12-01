import type { Metadata } from "next"
import { RuleFormulasDemo, WorkedFormulasDemo } from "@/components/docs/formula-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Formula" }

export default function Page() {
  return (
    <>
      <PageHeader title="Formula" lead="How a number is worked out, written as an equation a person can check, not a paragraph they have to decode." />
      <Section title="Worked out with the person's own figures">
        <ThemePair>
          <WorkedFormulasDemo />
        </ThemePair>
      </Section>
      <Section title="The rule alone, before there are figures">
        <ThemePair>
          <RuleFormulasDemo />
        </ThemePair>
      </Section>
      <Install name="formula" exports="Formula, Formulas" />
      <Section title="Use it">
        <CodeBlock>{"<Formulas>\n  <Formula\n    result={{ label: \"Take-home\", value: \"22,576.44\" }}\n    parts={[{ label: \"Gross\", value: \"30,000.00\" }, \"−\", { label: \"Employee insurance\", value: \"1,837.00\" }, \"−\", { label: \"Withholding\", value: \"5,586.56\" }]}\n  />\n  <Formula\n    result={{ label: \"Annual taxable income\", value: \"337,950\" }}\n    parts={[\"(\", { label: \"Monthly Gross\", value: \"30,000.00\" }, \"−\", { label: \"Employee insurance\", value: \"1,837.00\" }, \")\", \"×\", { label: \"Months\", value: \"12\" }]}\n    rule=\"Rounded down to the nearest 10, and never below zero.\"\n  />\n</Formulas>"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText="Explain a calculation as an equation, one per result, with the person's own figures under each name, so they can check it against their own numbers." dontText="Write it as prose: Subtract insurance from monthly Gross, multiply by 12, and subtract the personal exemption." />
          <DoDont doText="Put a condition on the result (rounding, a floor, a cap) in rule, in plain words under the equation." dontText="Fold the condition into the equation, or put it in small faint text at the foot of the section." />
          <DoDont doText="Pass figures as they are, negatives included: Formula writes them as maths does (minus a negative is plus, a negative after × or ÷ goes in brackets)." dontText="Flip signs by hand, or leave a minus sign next to a negative figure: − −1,837.00." />
          <DoDont doText="Name each quantity as the screen does (Monthly Gross, Paid days), and show the figure as the screen formats it." dontText="Use symbols or variable names (G, ins, d) a person has to look up." />
        </div>
      </Section>
      <Source>
        <p>New in the library, from a payroll estimate whose &quot;How the estimate is calculated&quot; section explained every step in a sentence (1 Dec 2026). Neither product draws equations yet. Figures use tabular digits so columns of numbers read evenly; operators are the real signs (−, ×, ÷), not a hyphen, x or slash.</p>
      </Source>
      <A11y items={["Read out as a sentence: Take-home, 22,576.44, equals Gross, 30,000.00, minus …","The signs are hidden from screen readers and spoken as words (minus, times, divided by, open bracket)."]} />
    </>
  )
}
