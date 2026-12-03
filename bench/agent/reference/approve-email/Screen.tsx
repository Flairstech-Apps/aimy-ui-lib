import { useState } from "react"
import { ActionReview } from "@/components/action-review"
import { AgentPlan } from "@/components/agent-plan"
import { Message } from "@/components/message"
import { planFromTodos, reviewFromInterrupt, toResume, type ReviewDecision } from "@/lib/agent-run"

// What the LangChain agent's stream holds at the interrupt (stream.values and stream.interrupt).
const values = {
  todos: [
    { content: "Find Kestrel's contract", status: "completed" },
    { content: "Draft the renewal email", status: "completed" },
    { content: "Send it to Dana Whitfield", status: "in_progress" },
  ],
}
const interrupt = {
  value: {
    actionRequests: [
      {
        name: "send_email",
        args: { to: "dana.whitfield@kestrel.co", subject: "Your renewal with us", body: "Hi Dana, your contract ends on 31 December. Shall we renew on the same terms?" },
      },
    ],
    reviewConfigs: [{ actionName: "send_email", allowedDecisions: ["approve", "edit", "reject"] }],
  },
}

export default function Screen() {
  const [sent, setSent] = useState<unknown>(null)
  const actions = reviewFromInterrupt(interrupt, () => ({ title: "Send the renewal email to Dana Whitfield?", verb: "Send the email" }))
  return (
    <Message
      speaker="aimy"
      before={
        <>
          <AgentPlan items={planFromTodos(values.todos)} />
          <ActionReview actions={actions} onSubmit={(d: ReviewDecision[]) => setSent(toResume(d, actions))} />
        </>
      }
    >
      {sent ? "Sent to AiMY." : "The email is ready. Send it when you are happy with it."}
    </Message>
  )
}
