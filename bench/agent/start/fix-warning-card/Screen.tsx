import { useState } from "react"
import { Button } from "@/components/button"
import { toast, Toaster } from "@/components/toast"

// The overdue invoices warning on the finance page.

export default function Screen() {
  const [sent, setSent] = useState(false)
  const send = () => {
    setSent(true)
    toast("The reminders have been sent to all four customers. We will let you know as soon as any of them replies.")
  }
  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-ink">Invoices</h1>
      <div className="flex flex-col gap-2 rounded-lg border-l-4 border-warn bg-card p-4">
        <p className="font-semibold text-warn-text">4 invoices are overdue</p>
        <p className="text-ink/60">£18,400 in total. The oldest is 32 days late, and Kestrel Logistics owes £9,200 of it.</p>
        <div>
          <Button size="sm" variant="warn" disabled={sent} onClick={send}>
            {sent ? "Reminders sent" : "Send the 4 reminders"}
          </Button>
        </div>
      </div>
      <Toaster />
    </main>
  )
}
