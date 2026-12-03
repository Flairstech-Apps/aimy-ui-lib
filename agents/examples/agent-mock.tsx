import { AgentPlan } from "@/components/agent-plan"
import { Button } from "@/components/button"
import { Message } from "@/components/message"
import { streamWords, useMockStream } from "@/lib/agent-mock"
import { planFromTodos } from "@/lib/agent-run"

// A scripted run, shaped like LangChain's useStream: build and demo the screen with no backend, then
// swap this one line for useStream({ apiUrl, assistantId }).
const SCRIPT = [
  { todos: [{ content: "Find Kestrel's contract", status: "in_progress" as const }] },
  { after: 400, todos: [{ content: "Find Kestrel's contract", status: "completed" as const }] },
  ...streamWords("The contract renews on 31 January."),
]

export function RenewalRun() {
  const stream = useMockStream(SCRIPT)
  const answer = stream.messages.at(-1)
  return (
    <>
      <AgentPlan items={planFromTodos(stream.values.todos)} />
      {answer ? <Message speaker="aimy">{answer.content}</Message> : null}
      <Button onClick={() => stream.submit({ messages: [{ type: "human", content: "When does Kestrel renew?" }] })}>Ask AiMY</Button>
    </>
  )
}
