import { useState } from "react"
import { ActionAutonomy } from "@/components/action-autonomy"
import type { ActionRule } from "@/lib/agent-run"

export default function Screen() {
  const [rules, setRules] = useState<ActionRule[]>([
    { name: "update_deal_stage", label: "Move a deal to another stage", level: "tell" },
    { name: "send_email", label: "Send an email outside the company", level: "ask" },
    { name: "apply_discount", label: "Offer a discount", level: "over", limit: { arg: "amount", over: 500, unit: "£" } },
    { name: "delete_contact", label: "Delete a contact", level: "ask", locked: "can't be undone" },
  ])
  return <ActionAutonomy rules={rules} onChange={setRules} />
}
