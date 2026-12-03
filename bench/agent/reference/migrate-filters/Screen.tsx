import { useState } from "react"
import { Button } from "@/components/button"
import { Chip } from "@/components/chip"
import { Select, SelectItem } from "@/components/select"
import { Tag } from "@/components/tag"

// The deals page's filter bar, on the component library: the same filters, choices, chips and clearing.

type Deal = { id: string; company: string; owner: string; stage: string; value: number; closesThisMonth: boolean }

const DEALS: Deal[] = [
  { id: "d1", company: "Harbour Foods", owner: "Engy Hassan", stage: "Proposal", value: 12500, closesThisMonth: true },
  { id: "d2", company: "Kestrel Logistics", owner: "Lina Farouk", stage: "Negotiation", value: 48000, closesThisMonth: true },
  { id: "d3", company: "Atlas Energy", owner: "Omar Nabil", stage: "Lead", value: 9000, closesThisMonth: false },
  { id: "d4", company: "Nile Pharma", owner: "Engy Hassan", stage: "Won", value: 31000, closesThisMonth: false },
  { id: "d5", company: "Delta Textiles", owner: "Karim Said", stage: "Proposal", value: 7400, closesThisMonth: true },
  { id: "d6", company: "Orion Telecom", owner: "Lina Farouk", stage: "Lost", value: 22000, closesThisMonth: false },
]
const STAGES = ["Lead", "Proposal", "Negotiation", "Won", "Lost"]
const OWNERS = ["Engy Hassan", "Lina Farouk", "Omar Nabil", "Karim Said"]
const ANY = "any"

const toneOf = (stage: string) => (stage === "Won" ? "ok" : stage === "Lost" ? "err" : "neutral")

export default function Screen() {
  const [stage, setStage] = useState(ANY)
  const [owner, setOwner] = useState(ANY)
  const [closing, setClosing] = useState(false)

  const shown = DEALS.filter((d) => (stage === ANY || d.stage === stage) && (owner === ANY || d.owner === owner) && (!closing || d.closesThisMonth))
  const anyOn = stage !== ANY || owner !== ANY || closing
  const clear = () => {
    setStage(ANY)
    setOwner(ANY)
    setClosing(false)
  }

  return (
    <div className="flex flex-col gap-3 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Select label="Stage" value={stage} onValueChange={setStage}>
          <SelectItem value={ANY}>Any stage</SelectItem>
          {STAGES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </Select>
        <Select label="Owner" value={owner} onValueChange={setOwner}>
          <SelectItem value={ANY}>Anyone</SelectItem>
          {OWNERS.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </Select>
        <Chip selected={closing} onClick={() => setClosing(!closing)}>
          Closing this month
        </Chip>
        <Button variant="text" onClick={clear} disabled={!anyOn}>
          Clear filters
        </Button>
      </div>

      {anyOn ? (
        <div role="group" className="flex flex-wrap gap-2" aria-label="Filters on">
          {stage !== ANY ? (
            <Chip selected onRemove={() => setStage(ANY)} removeLabel={`Remove the ${stage} filter`}>
              {stage}
            </Chip>
          ) : null}
          {owner !== ANY ? (
            <Chip selected onRemove={() => setOwner(ANY)} removeLabel={`Remove the ${owner} filter`}>
              {owner}
            </Chip>
          ) : null}
          {closing ? (
            <Chip selected onRemove={() => setClosing(false)} removeLabel="Remove the closing this month filter">
              Closing this month
            </Chip>
          ) : null}
        </div>
      ) : null}

      <p className="text-sm text-ink" role="status">
        {shown.length} of {DEALS.length} deals
      </p>
      <ul className="flex flex-col">
        {shown.map((d) => (
          <li key={d.id} className="flex items-center gap-3 border-b border-edge py-2">
            <span className="flex-1 text-ink">{d.company}</span>
            <span className="text-ink-secondary">{d.owner}</span>
            <span className="text-ink">£{d.value.toLocaleString("en-GB")}</span>
            <Tag tone={toneOf(d.stage)}>{d.stage}</Tag>
          </li>
        ))}
      </ul>
    </div>
  )
}
