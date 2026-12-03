import { Phone } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/button"
import { DataTable, type Column } from "@/components/data-table"
import { toast, Toaster } from "@/components/toast"

type Contact = { id: string; name: string; company: string; lastCall: string; daysAgo: number; deal: number }

const FIRST = ["Dana", "Youssef", "Mariam", "Omar", "Lina", "Karim", "Salma", "Hany", "Nour", "Tarek", "Rana", "Ahmed", "Engy", "Ziad", "Farah", "Sherif", "Laila"]
const LAST = ["Whitfield", "Amin", "Farouk", "Nabil", "Hassan", "Said", "Fathy", "Mostafa", "Adel", "Kamal"]
const COMPANIES = ["Harbour Foods", "Kestrel Logistics", "Atlas Energy", "Nile Pharma", "Delta Textiles", "Orion Telecom", "Cedar Retail"]

// 34 contacts, made the same way every time.
const CONTACTS: Contact[] = Array.from({ length: 34 }, (_, i) => {
  const daysAgo = (i * 7) % 45
  return {
    id: `c${i + 1}`,
    name: `${FIRST[i % FIRST.length]} ${LAST[(i * 3) % LAST.length]}`,
    company: COMPANIES[i % COMPANIES.length]!,
    daysAgo,
    lastCall: daysAgo === 0 ? "Today" : daysAgo === 1 ? "Yesterday" : `${daysAgo} days ago`,
    deal: 2500 + ((i * 3719) % 46000),
  }
})

const money = (n: number) => `£${n.toLocaleString("en-GB")}`

const columns: Column<Contact>[] = [
  { key: "name", header: "Name", cell: (c) => c.name, sort: (a, b) => a.name.localeCompare(b.name) },
  { key: "company", header: "Company", cell: (c) => c.company },
  { key: "last", header: "Last call", width: "9rem", cell: (c) => c.lastCall, sort: (a, b) => a.daysAgo - b.daysAgo },
  { key: "deal", header: "Open deal", end: true, width: "8rem", cell: (c) => money(c.deal), sort: (a, b) => a.deal - b.deal },
]

export default function Screen() {
  const [picked, setPicked] = useState<string[]>(["c3", "c8", "c21"])
  const callThem = () => {
    const was = picked
    setPicked([])
    toast(`Calling ${was.length} contacts in turn`, { onUndo: () => setPicked(was) })
  }
  return (
    <main className="flex flex-col gap-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-ink">Contacts</h1>
        <Button variant="brand" disabled={!picked.length} onClick={callThem}>
          <Phone aria-hidden="true" />
          {picked.length ? `Call the ${picked.length} picked` : "Pick contacts to call"}
        </Button>
      </div>
      <DataTable
        label="Contacts"
        rows={CONTACTS}
        rowKey={(c) => c.id}
        rowName={(c) => c.name}
        columns={columns}
        selected={picked}
        onSelectedChange={setPicked}
      />
      <Toaster />
    </main>
  )
}
