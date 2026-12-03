"use client"

import { BandFit } from "@/registry/aimy/ui/band-fit"
import { DataTable, type Column } from "@/registry/aimy/ui/data-table"
import { toast } from "@/registry/aimy/ui/toast"

const eur = (n: number) => `€${n.toLocaleString("en")}`

type Row = { id: string; name: string; role: string; min: number; max: number; planned: number; current: number }

// The screen from the request (3 Dec 2026): each person's planned and current salary against their role's band.
const ROWS: Row[] = [
  { id: "sa", name: "Sara Ahmed", role: "Senior engineer", min: 40000, max: 60000, planned: 63000, current: 55000 },
  { id: "ok", name: "Omar Khaled", role: "Engineer", min: 30000, max: 45000, planned: 41000, current: 29100 },
  { id: "mf", name: "Mona Fathy", role: "Designer", min: 32000, max: 48000, planned: 28200, current: 56600 },
  { id: "yn", name: "Youssef Nabil", role: "Analyst", min: 28000, max: 40000, planned: 40100, current: 33000 },
]

const review = (name: string) => () => toast(`Review opened for ${name}`)

const columns: Column<Row>[] = [
  {
    key: "name",
    header: "Person",
    cell: (r) => <span className="font-medium text-ink">{r.name}</span>,
  },
  {
    key: "planned",
    header: "Planned band fit",
    cell: (r) => (
      <BandFit
        value={r.planned}
        min={r.min}
        max={r.max}
        label="Planned salary"
        format={eur}
        action={
          r.planned > r.max || r.planned < r.min ? { label: "Review the offer", onClick: review(r.name) } : undefined
        }
      />
    ),
  },
  {
    key: "current",
    header: "Current band fit",
    cell: (r) => <BandFit value={r.current} min={r.min} max={r.max} label="Current salary" format={eur} />,
  },
]

export function BandFitTableDemo() {
  return <DataTable form="table" label="Salary band fit" rows={ROWS} columns={columns} rowKey={(r) => r.id} />
}

export function BandFitStatesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <BandFit value={52000} min={40000} max={60000} label="Planned salary" format={eur} />
      <BandFit value={38800} min={40000} max={60000} label="Planned salary" format={eur} />
      <BandFit value={63000} min={40000} max={60000} label="Planned salary" format={eur} />
      <BandFit value={60200} min={40000} max={60000} label="Planned salary" format={eur} />
      <BandFit value={52000} label="Planned salary" format={eur} />
    </div>
  )
}

export function BandFitToneDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <BandFit
        value={6.4}
        min={4}
        max={6}
        label="Handle time"
        noun="range"
        tones={{ above: "warn" }}
        format={(n) => `${n} min`}
      />
      <BandFit
        value={3.1}
        min={4}
        max={6}
        label="Handle time"
        noun="range"
        tones={{ below: "info" }}
        format={(n) => `${n} min`}
      />
    </div>
  )
}
