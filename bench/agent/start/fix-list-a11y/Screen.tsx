import { AlarmClock, Phone } from "lucide-react"
import { Button } from "@/components/button"
import { toast, Toaster } from "@/components/toast"

// Today's call list.

type Presence = "online" | "busy" | "away"
type Contact = { id: string; name: string; company: string; why: string; presence: Presence }

const CONTACTS: Contact[] = [
  { id: "1", name: "Dana Whitfield", company: "Kestrel Logistics", why: "Renewal due in 21 days", presence: "online" },
  { id: "2", name: "Youssef Amin", company: "Harbour Foods", why: "Asked to be called back", presence: "busy" },
  { id: "3", name: "Mariam Farouk", company: "Delta Textiles", why: "Replied to last week's email", presence: "away" },
  { id: "4", name: "Omar Nabil", company: "Nile Pharma", why: "Proposal opened 3 times", presence: "online" },
]

const DOT: Record<Presence, string> = { online: "bg-ok", busy: "bg-err", away: "bg-warn" }

export default function Screen() {
  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-ink">Today's calls</h1>
      <ul className="flex flex-col gap-2">
        {CONTACTS.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-lg border border-edge bg-card px-4 py-3">
            <span className={`size-2 shrink-0 rounded-full ${DOT[c.presence]}`} />
            <div className="flex-1 cursor-pointer" onClick={() => toast(`Opened ${c.name}`)}>
              <p className="font-semibold text-ink">{c.name}</p>
              <p className="text-sm text-ink-secondary">
                {c.company} · {c.why}
              </p>
            </div>
            <Button size="sm" onClick={() => toast(`Calling ${c.name}`)}>
              <Phone />
            </Button>
            <Button size="sm" onClick={() => toast(`Snoozed ${c.name} a day`)}>
              <AlarmClock />
            </Button>
          </li>
        ))}
      </ul>
      <Toaster />
    </main>
  )
}
