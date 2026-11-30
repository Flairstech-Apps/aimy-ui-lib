import { AgentPlan } from "@/components/agent-plan"
import { Composer } from "@/components/composer"
import { QueuedMessages, useMessageQueue } from "@/components/message-queue"
import { RunStatus } from "@/components/run-status"
import type { PlanItem } from "@/lib/agent-run"

export function Steer({ plan, setPlan, busy, ask }: { plan: PlanItem[]; setPlan: (p: PlanItem[]) => void; busy: boolean; ask: (t: string) => void }) {
  const queue = useMessageQueue(busy, ask)
  return (
    <>
      <AgentPlan items={plan} onChange={setPlan} planning={busy} />
      <RunStatus plan={plan} running={busy} />
      <QueuedMessages queue={queue} />
      <Composer variant="canvas" generating={busy} onSubmit={(t) => (busy ? queue.add(t) : ask(t))} />
    </>
  )
}
