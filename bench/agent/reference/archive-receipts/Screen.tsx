import { Archive } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/button"
import { Tag } from "@/components/tag"
import { toast, Toaster } from "@/components/toast"

type Contact = { id: string; name: string; company: string; openDeal: boolean }

const NAMES = ["Youssef Amin", "Mariam Farouk", "Omar Nabil", "Lina Hassan", "Karim Said", "Salma Fathy", "Hany Mostafa", "Rana Adel", "Tarek Kamal", "Farah Amin", "Ziad Said", "Laila Nabil"]
const PICKED: Contact[] = NAMES.map((name, i) => ({ id: `p${i}`, name, company: ["Harbour Foods", "Atlas Energy", "Nile Pharma"][i % 3]!, openDeal: i === 2 || i === 7 }))
const DANA: Contact = { id: "dana", name: "Dana Whitfield", company: "Kestrel Logistics", openDeal: false }

export default function Screen() {
  const [list, setList] = useState<Contact[]>([DANA, ...PICKED])
  const [shown, setShown] = useState<"all" | "blocked">("all")

  const archiveOne = () => {
    const was = list
    setList(list.filter((c) => c.id !== DANA.id))
    toast("Archived Dana Whitfield", { onUndo: () => setList(was) })
  }
  // Every picked contact can go: the batch is undone in one step.
  const archiveAll = () => {
    const was = list
    const picked = new Set(PICKED.map((c) => c.id))
    setList(list.filter((c) => !picked.has(c.id)))
    toast("Archived 12 contacts", { onUndo: () => setList(was) })
  }
  // A contact with an open deal stays; the rest go, and the toast says which need a look.
  const archiveSomeFail = () => {
    const gone = new Set(PICKED.filter((c) => !c.openDeal).map((c) => c.id))
    setList(list.filter((c) => !gone.has(c.id)))
    toast("Archived 10 of 12 contacts", {
      tone: "warn",
      sub: "2 have an open deal, so they stayed.",
      action: { label: "Show the 2", onClick: () => setShown("blocked") },
    })
  }

  const visible = shown === "blocked" ? list.filter((c) => c.openDeal) : list
  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-ink">Contacts</h1>
      <div className="flex flex-wrap gap-2">
        <Button onClick={archiveOne}>
          <Archive aria-hidden="true" />
          Archive Dana Whitfield
        </Button>
        <Button onClick={archiveAll}>
          <Archive aria-hidden="true" />
          Archive the 12 picked
        </Button>
        <Button onClick={archiveSomeFail}>
          <Archive aria-hidden="true" />
          Archive the 12 picked, 2 with open deals
        </Button>
        {shown === "blocked" ? (
          <Button variant="text" onClick={() => setShown("all")}>
            Show every contact
          </Button>
        ) : null}
      </div>
      <ul className="flex flex-col gap-2">
        {visible.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3 rounded-lg border border-edge bg-card px-4 py-3">
            <span className="text-ink">
              {c.name}, {c.company}
            </span>
            {c.openDeal ? <Tag tone="warn">Open deal</Tag> : null}
          </li>
        ))}
      </ul>
      <Toaster />
    </main>
  )
}
