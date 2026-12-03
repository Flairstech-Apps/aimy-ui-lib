import { Ticket } from "lucide-react"
import { AgentSteps } from "@/components/agent-steps"
import { Reasoning } from "@/components/reasoning"
import { ToolResults } from "@/components/tool-results"
import { WidgetFrame } from "@/components/widget-frame"
import { reasoningFrom, stepsFromToolCalls, type ToolCallLike } from "@/lib/agent-run"

const WORDS: Record<string, string> = { search_accounts: "Finding accounts", count_tickets: "Counting support tickets", read_usage: "Reading usage" }

// The run as the stream has it, part way through.
const calls: ToolCallLike[] = [
  { name: "search_accounts", callId: "1", input: { quarter: "Q4" }, output: { accounts: 6 }, status: "finished" },
  { name: "count_tickets", callId: "2", input: { accounts: 6 }, output: { open: 41 }, status: "finished" },
  { name: "read_usage", callId: "3", input: { accounts: 6 }, status: "running" },
]
const message = { contentBlocks: [{ type: "reasoning", reasoning: "Accounts at risk are those with falling usage and many open tickets, so I need both." }] }

export default function Screen() {
  return (
    <>
      <Reasoning text={reasoningFrom(message)} streaming />
      <AgentSteps steps={stepsFromToolCalls(calls, ({ name }) => ({ label: WORDS[name] ?? name }))} live title="Looking for accounts at risk" seconds={12} />
      <ToolResults
        calls={calls}
        renderers={{
          count_tickets: (c) => (
            <WidgetFrame icon={<Ticket aria-hidden="true" />} title="Open tickets by account" meta="This quarter">
              <p>{String((c.output as { open: number }).open)} open tickets across the accounts at risk.</p>
            </WidgetFrame>
          ),
        }}
      />
    </>
  )
}
