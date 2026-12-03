import { useState } from "react"
import { AgentPlan } from "@/components/agent-plan"
import { Composer } from "@/components/composer"
import { QueuedMessages, useMessageQueue } from "@/components/message-queue"
import { RunStatus } from "@/components/run-status"
import type { PlanItem } from "@/lib/agent-run"

export default function Screen() {
  const [plan, setPlan] = useState<PlanItem[]>([
    { text: "Read this week's support tickets", status: "completed" },
    { text: "Group them by product", status: "in_progress" },
    { text: "Find the three biggest themes", status: "pending" },
    { text: "Draft a summary for the team", status: "pending" },
    { text: "Suggest fixes for each theme", status: "pending" },
  ])
  const [busy] = useState(true)
  const [asked, setAsked] = useState<string[]>([])
  const ask = (t: string) => setAsked((a) => [...a, t])
  const queue = useMessageQueue(busy, ask)
  return (
    <>
      <AgentPlan items={plan} onChange={setPlan} planning={busy} />
      <RunStatus plan={plan} running={busy} />
      <QueuedMessages queue={queue} />
      <Composer variant="canvas" generating={busy} onSubmit={(t) => (busy ? queue.add(t) : ask(t))} />
      {asked.length ? <p>Asked {asked.length} times.</p> : null}
    </>
  )
}
