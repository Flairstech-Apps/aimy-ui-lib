import { toolCallEnded, type ToolCall } from "@/lib/ai-types"

// One lifecycle for every tool call, whatever the agent framework: input-streaming, running,
// awaiting-approval, approved, output, error, denied, cancelled.
export function stillRunning(calls: ToolCall[]) {
  return calls.filter((c) => !toolCallEnded(c.state))
}
