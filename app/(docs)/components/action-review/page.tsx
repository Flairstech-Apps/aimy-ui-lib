import type { Metadata } from "next"
import { ActionReviewDemo } from "@/components/docs/agent-run-demos"
import { StopAskingDemo } from "@/components/docs/run-care-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Action review" }

export default function Page() {
  return (
    <>
      <PageHeader
        title="Action review"
        lead="AiMY asks before it acts: what it will do, exactly what it will send, and your answer, in the thread."
      />
      <Section title="Go ahead, change it, say no, or answer">
        <ThemePair>
          <ActionReviewDemo />
        </ThemePair>
      </Section>
      <Install name="action-review" exports="ActionReview" />
      <Section title="Use it">
        <CodeBlock>
          {
            'const actions = reviewFromInterrupt(stream.interrupt, (name) => WORDS[name])\n<ActionReview actions={actions}\n  onSubmit={(d) => stream.submit(null, { command: { resume: toResume(d, actions) } })} />'
          }
        </CodeBlock>
      </Section>
      <Section
        title="Do it and stop asking"
        lead="On an action whose values can be changed, the person can go ahead and stop being asked for that kind, with Undo in the toast. After five go-aheads in a row with nothing changed, the card says so."
      >
        <ThemePair>
          <StopAskingDemo />
        </ThemePair>
        <CodeBlock>{"<ActionReview actions={actions} onSubmit={send}\n  approvedInARow={(a) => approvedInARow(answered, a.name)}\n  onStopAsking={(a) => { const was = rules; setRules(stopAsking(rules, a.name)); return () => setRules(was) }} />"}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Ask as a question that names the action, with the action's own verb on the button: Send the email."
            dontText="Ask with a tool name and Approve, or with a plain Are you sure?"
          />
          <DoDont
            doText="Offer only go ahead and don't for a risky action; let people change the values when that is safe."
            dontText="Offer an answer in place of running an action with side effects: AiMY would take the answer as its result."
          />
          <DoDont
            doText="Keep it in the thread, beside the work, and keep the answered card as the record."
            dontText="Ask in a modal or a side sheet."
          />
        </div>
      </Section>
      <Source>
        <p>
          LangChain&apos;s human in the loop (<code>HumanInTheLoopMiddleware</code>, Deep Agents&apos;{" "}
          <code>interrupt_on</code>): an interrupt holds the action requests (<code>name</code>, <code>args</code>,{" "}
          <code>description</code>) and the decisions each allows (<code>approve</code>, <code>edit</code>,{" "}
          <code>reject</code>, <code>respond</code>); the run resumes with one decision per action, in order, all at
          once. A reject carries what to do instead, so the agent doesn&apos;t simply retry; <code>respond</code> is for
          tools that ask the person something. The card is the bridge&apos;s AgentAsks card (brand ground, the AiMY mark
          on the first line, the values named) with the extra answers.
        </p>
      </Source>
      <A11y
        items={[
          "Each card is a group named by its question; the values are a description list.",
          "In a batch, how many are answered is announced; when the last is answered, \"Sent to AiMY\" is announced.",
          "Changed values are checked before they are sent; an error is read out under its field.",
        ]}
      />
    </>
  )
}
