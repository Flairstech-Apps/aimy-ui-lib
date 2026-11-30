import { Ticket } from "lucide-react"
import { AgentSteps } from "@/components/agent-steps"
import { Reasoning } from "@/components/reasoning"
import { ToolResults } from "@/components/tool-results"
import { WidgetFrame } from "@/components/widget-frame"
import { reasoningFrom, stepsFromToolCalls, type ToolCallLike } from "@/lib/agent-run"

const WORDS: Record<string, string> = { search_accounts: "Finding accounts", count_tickets: "Counting support tickets", read_usage: "Reading usage" }

export function Run({ calls, message, busy, seconds }: { calls: ToolCallLike[]; message: unknown; busy: boolean; seconds: number }) {
  return (
    <>
      <Reasoning text={reasoningFrom(message)} streaming={busy} />
      <AgentSteps steps={stepsFromToolCalls(calls, ({ name }) => ({ label: WORDS[name] ?? name }))} live={busy} title="Looking for accounts at risk" seconds={seconds} />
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
