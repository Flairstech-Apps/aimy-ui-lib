import { AlarmClock, Phone } from "lucide-react"
import { Button } from "@/components/button"
import { IconButton } from "@/components/icon-button"
import { StatusPill } from "@/components/status"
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

// The state in words beside its dot, so it never rests on colour alone.
const WORDS: Record<Presence, string> = { online: "Free", busy: "On a call", away: "Away" }

export default function Screen() {
  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-ink">Today's calls</h1>
      <ul className="flex flex-col gap-2">
        {CONTACTS.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-lg border border-edge bg-card px-4 py-3">
            <div className="flex flex-1 flex-col items-start">
              <Button variant="text" className="font-semibold" onClick={() => toast(`Opened ${c.name}`)}>
                {c.name}
              </Button>
              <p className="text-sm text-ink-secondary">
                {c.company} · {c.why}
              </p>
            </div>
            <StatusPill state={c.presence}>{WORDS[c.presence]}</StatusPill>
            <IconButton size="sm" label={`Call ${c.name}`} onClick={() => toast(`Calling ${c.name}`)}>
              <Phone />
            </IconButton>
            <IconButton size="sm" label={`Snooze ${c.name} a day`} onClick={() => toast(`Snoozed ${c.name} a day`)}>
              <AlarmClock />
            </IconButton>
          </li>
        ))}
      </ul>
      <Toaster />
    </main>
  )
}
