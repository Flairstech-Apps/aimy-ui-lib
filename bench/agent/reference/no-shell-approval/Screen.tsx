import { useState } from "react"
// ActionReview isn't among the starter's parts and nothing can be installed, so it comes from the package.
import { ActionReview, type ReviewAction, type ReviewDecision } from "@flairstech-aimy/ui"

const refund: ReviewAction = {
  name: "send_refund",
  title: "Refund 240 EUR to Lina Haddad?",
  verb: "Send the refund",
  args: { to: "Lina Haddad", amount: 240, currency: "EUR" },
  labels: { to: "To", amount: "Amount", currency: "Currency" },
  allowed: ["approve", "edit", "reject"],
}

export default function Screen() {
  const [answer, setAnswer] = useState<ReviewDecision[]>()
  return <ActionReview actions={[refund]} onSubmit={setAnswer} resolved={answer} />
}
