import { ChatTable } from "@/components/chat-table"

type Deal = { id: string; company: string; value: number }
const rows: Deal[] = [
  { id: "1", company: "Kestrel Logistics", value: 48000 },
  { id: "2", company: "Atlas Energy", value: 31000 },
]

// A table inside AiMY's reply: it sorts, and in a narrow reply it turns into rows instead of scrolling.
export function DealsInReply() {
  return (
    <ChatTable<Deal>
      label="Deals due this month"
      rows={rows}
      rowKey={(r) => r.id}
      columns={[
        { key: "company", header: "Company", cell: (r) => r.company, sort: (a, b) => a.company.localeCompare(b.company) },
        { key: "value", header: "Value", cell: (r) => `£${r.value.toLocaleString("en-GB")}`, sort: (a, b) => a.value - b.value },
      ]}
    />
  )
}
