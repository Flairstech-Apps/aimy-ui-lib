import type { Metadata } from "next"
import { AgentRunDemo } from "@/components/docs/agent-run-demos"
import { MockStreamDemo } from "@/components/docs/agent-steer-demos"
import { A11y, Install, Source } from "@/components/docs/component"
import { CodeBlock, DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Agent runs" }

const WIRING = `import { useStream } from "@langchain/react"
import { planFromTodos, stepsFromToolCalls, reviewFromInterrupt, toResume,
  reasoningFrom, textFrom, endedAs } from "@/lib/agent-run"

const stream = useStream({ apiUrl, assistantId })
const last = stream.messages.at(-1)
const plan = planFromTodos(stream.values?.todos)          // TodoListMiddleware
const steps = stepsFromToolCalls(stream.toolCalls, describe) // running, finished, error
const review = reviewFromInterrupt(stream.interrupt)       // HumanInTheLoopMiddleware
const ended = endedAs(last?.response_metadata?.normalized_finish_reason)

<Message speaker="aimy" status={stream.isLoading ? "streaming" : ended.status} note={ended.note}
  before={<>
    <AgentPlan items={plan} planning={stream.isLoading} />
    <Reasoning text={reasoningFrom(last)} streaming={stream.isLoading} />
    <AgentSteps steps={steps} live={stream.isLoading} title="Working on it" seconds={elapsed} />
    <ActionReview actions={review}
      onSubmit={(d) => stream.submit(null, { command: { resume: toResume(d, review) } })} />
  </>}>
  <StreamingText text={textFrom(last)} streaming={stream.isLoading} />
</Message>`

const MOCK = `import { useMockStream, streamWords } from "@/lib/agent-mock"

const stream = useMockStream([
  { todos: [{ content: "Find Kestrel's contract", status: "in_progress" }, …] },
  ...streamWords("I'll find the contract first. ", 40, "reasoning"),
  { tool: { id: "t1", name: "search_contracts", status: "running" } },
  { tool: { id: "t1", name: "search_contracts", status: "finished", output: { ends: "2026-12-31" } }, after: 900 },
  { interrupt: { actionRequests: [{ name: "send_email", args }], reviewConfigs: [{ actionName: "send_email", allowedDecisions: ["approve", "edit", "reject"] }] },
    then: (resume) => [...streamWords("Sent."), { end: "stop" }] },
])
// Later, the same screen on the real agent:
// const stream = useStream({ apiUrl, assistantId })`

export default function Page() {
  return (
    <>
      <PageHeader
        title="Agent runs"
        lead="An agent at work, the way a person follows it: its plan, what it is doing, what it is thinking, what it needs you to decide, and how it ended."
      />
      <Section title="Renew a contract, and ask before sending the email">
        <ThemePair>
          <AgentRunDemo />
        </ThemePair>
      </Section>
      <Install name="agent-run" exports="planFromTodos, stepsFromToolCalls, reviewFromInterrupt, toResume, reasoningFrom, textFrom, refusalFrom, endedAs" />
      <Section
        title="Use it with LangChain"
        lead="Map the stream once; every part reads the same shapes. Another backend maps to the same types."
      >
        <CodeBlock>{WIRING}</CodeBlock>
      </Section>
      <Section
        title="Use it with AG-UI or the Vercel AI SDK"
        lead="Every adapter puts tool calls on one lifecycle (input streaming, waiting for approval, running, output, error, denied, cancelled), so the same parts draw any backend."
      >
        <CodeBlock>{"// AG-UI: answer the interrupts a run ended on; the next run's resume answers every open one\nconst run = useAgUiRun({ resume: (resume) => agent.runAgent({ resume }) })\nconst actions = reviewFromAgUi(run.state)\n<ActionReview actions={actions} onSubmit={(d) => run.answer(d, actions)} />\n\n// Vercel AI SDK (useChat): tool parts, reasoning and approvals\nconst last = messages.at(-1)\n<AgentSteps steps={stepsFromToolCalls(aiSdkToolCalls(last))} ... />\nconst asks = reviewFromAiSdk(last)\n<ActionReview actions={asks} onSubmit={(d) => aiSdkApprovals(d, asks).forEach(addToolApprovalResponse)} />"}</CodeBlock>
      </Section>
      <Section
        title="Build it before the backend exists"
        lead="useMockStream plays a scripted run shaped like useStream: the plan, tool calls, a reasoning summary, an interrupt that waits for your answer, and the reply. Swap it for useStream when the agent is ready."
      >
        <ThemePair>
          <MockStreamDemo />
        </ThemePair>
        <CodeBlock>{MOCK}</CodeBlock>
      </Section>
      <Section title="Rules">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="Show the whole run in the canvas, above AiMY's words: plan, reasoning summary, steps, then anything waiting on the person."
            dontText="Put the run in a side sheet or a panel of its own, or hide it behind a spinner."
          />
          <DoDont
            doText="Ask before anything with side effects, in the thread, with the exact values."
            dontText="Ask before reading. Read-only calls run without asking, so people only see what needs a decision."
          />
          <DoDont
            doText="Say a step failed or a source didn't answer, first and plainly, and leave its plan item open."
            dontText="Say AiMY did something without the tool result to show for it, or tick a step that didn't finish."
          />
          <DoDont
            doText="Show the summary the model provider sends."
            dontText="Show raw chain-of-thought, encrypted reasoning or a token count."
          />
        </div>
      </Section>
      <Source>
        <p>
          FlairsTech&apos;s Agent Lab (its Plan panel, its Activity panel with the streamed reasoning summary, and its
          agent-behavior skill) and LangChain&apos;s agent patterns: the to-do list middleware (<code>write_todos</code>,
          statuses <code>pending</code>, <code>in_progress</code>, <code>completed</code>), human in the loop (decisions{" "}
          <code>approve</code>, <code>edit</code>, <code>reject</code>, <code>respond</code>, one per action, sent
          together), tool calls that change in place from running to finished or error, reasoning content blocks, and{" "}
          <code>normalized_finish_reason</code>. Drawn with the library&apos;s own parts: AgentPlan, Reasoning,
          AgentSteps, ActionReview and Message.
        </p>
      </Source>
      <A11y
        items={[
          "The plan says how far it is in words, announced as it changes; each item says done, in progress or waiting.",
          "Steps are announced as they change. Each review card is a group named by its question; answering moves to the next.",
        ]}
      />
    </>
  )
}
