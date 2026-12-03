import type { ActionRule } from "@/lib/ai-types"
import { createAgentBridge, levelFromRules } from "@/lib/behaviors-agent"

// The page's parts, offered to AiMY as tools. The person's rules set how freely it may act; an action
// no rule covers, and that sets no level of its own, asks first.
const rules: ActionRule[] = [{ name: "deal__stage", label: "Move a deal", level: "tell" }]
export const bridge = createAgentBridge({ levelFor: levelFromRules(rules) })

let stage = "Proposal"
bridge.register({
  id: "deal",
  kind: "form",
  label: "Deal",
  state: () => ({ stage }),
  actions: {
    stage: {
      description: "Move the deal to a stage",
      params: { to: { type: "string", description: "The stage", enum: ["Proposal", "Negotiation", "Won"] } },
      run: (p) => {
        const before = stage
        stage = String(p.to)
        return () => void (stage = before)
      },
    },
  },
})
// A model's tool call: await bridge.act("deal__stage", { to: "Negotiation" })
