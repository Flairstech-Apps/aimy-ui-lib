import { ActionReview } from "@/components/action-review"
import { AgentPlan } from "@/components/agent-plan"
import { Message } from "@/components/message"
import { planFromTodos, reviewFromInterrupt, toResume } from "@/lib/agent-run"

export function Reply({ stream }: { stream: { values?: { todos?: unknown }; interrupt?: unknown; submit: (a: null, b: object) => void } }) {
  const actions = reviewFromInterrupt(stream.interrupt, () => ({ title: "Send the renewal email to Dana Whitfield?", verb: "Send the email" }))
  return (
    <Message
      speaker="aimy"
      before={
        <>
          <AgentPlan items={planFromTodos(stream.values?.todos)} />
          <ActionReview actions={actions} onSubmit={(d) => stream.submit(null, { command: { resume: toResume(d, actions) } })} />
        </>
      }
    >
      The email is ready. Send it when you are happy with it.
    </Message>
  )
}
