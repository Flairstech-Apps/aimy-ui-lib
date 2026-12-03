import { useState } from "react"
import { Button } from "@/components/button"
import { Notice } from "@/components/notice"
import { toast, Toaster } from "@/components/toast"

// The overdue invoices warning on the finance page.

export default function Screen() {
  const [sent, setSent] = useState(false)
  const send = () => {
    setSent(true)
    toast("Sent the 4 reminders", { sub: "We'll tell you when a customer replies." })
  }
  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-ink">Invoices</h1>
      <Notice
        tone="warn"
        title="4 invoices are overdue"
        action={
          <Button size="sm" variant="warn" disabled={sent} onClick={send}>
            {sent ? "Reminders sent" : "Send the 4 reminders"}
          </Button>
        }
      >
        £18,400 in total. The oldest is 32 days late, and Kestrel Logistics owes £9,200 of it.
      </Notice>
      <Toaster />
    </main>
  )
}
