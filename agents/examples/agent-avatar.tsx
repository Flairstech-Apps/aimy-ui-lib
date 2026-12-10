import { AgentAvatar } from "@/components/agent-avatar"

// Who sent it: the agent's own avatar beside its sender name, glass in light and chrome in dark.
export function SentBy() {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
      <AgentAvatar agent="talent" size="sm" label="" />
      AiMY Talent
    </span>
  )
}
