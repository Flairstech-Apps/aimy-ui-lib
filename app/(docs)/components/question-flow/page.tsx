import type { Metadata } from "next"
import { QuestionFlowDemo } from "@/components/docs/smart-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Question flow" }

export default function Page() {
  return (
    <>
      <PageHeader title="Question flow" lead="Several questions from AiMY, one at a time, sent together." />
      <Section title="Questions that branch on the answers">
        <ThemePair>
          <QuestionFlowDemo />
        </ThemePair>
      </Section>
      <Install name="question-flow" exports="QuestionFlow" />
      <Section title="Use it">
        <CodeBlock>{"<QuestionFlow questions={questions} onSubmit={(answers) => stream.submit(null, { command: { resume: answers } })} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont doText={"Ask one question at a time and keep every answer when going back."} dontText={"Put every question in one long form."} />
        </div>
      </Section>
      <Source>
        <p>Tool UI&apos;s Question Flow and shadcn&apos;s Questionnaire, for an agent&apos;s ask-user tool. Choices are OptionList; the text answer is the library&apos;s Textarea.</p>
      </Source>
      <A11y items={["A section named by the current question; \"Question 2\" is announced as it moves."]} />
    </>
  )
}
