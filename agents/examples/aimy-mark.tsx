import { AimyMark } from "@/components/aimy-mark"

// The AiMY mark says "AI" anywhere on a screen, except on AiMY's own turn in a conversation.
export function AiLabel() {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
      <AimyMark title="" className="h-3.5 w-3" />
      Suggested by AiMY
    </span>
  )
}
