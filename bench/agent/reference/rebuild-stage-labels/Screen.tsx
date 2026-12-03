import { Check, FileText, Handshake, X } from "lucide-react"
import { Tag } from "@/components/tag"

type Stage = "Won" | "Lost" | "Negotiation" | "Proposal"

// Each stage has its own word, tone and icon, so it reads without relying on colour.
const STAGE: Record<Stage, { tone: "ok" | "err" | "warn" | "info"; Icon: typeof Check }> = {
  Won: { tone: "ok", Icon: Check },
  Lost: { tone: "err", Icon: X },
  Negotiation: { tone: "warn", Icon: Handshake },
  Proposal: { tone: "info", Icon: FileText },
}

function StageLabel({ stage }: { stage: Stage }) {
  const { tone, Icon } = STAGE[stage]
  return (
    <Tag tone={tone}>
      <Icon aria-hidden="true" className="size-3" />
      {stage}
    </Tag>
  )
}

const DEALS: { id: string; company: string; value: number; stage: Stage }[] = [
  { id: "1", company: "Harbour Foods", value: 12500, stage: "Proposal" },
  { id: "2", company: "Kestrel Logistics", value: 48000, stage: "Negotiation" },
  { id: "3", company: "Atlas Energy", value: 9000, stage: "Lost" },
  { id: "4", company: "Nile Pharma", value: 31000, stage: "Won" },
  { id: "5", company: "Delta Textiles", value: 7400, stage: "Proposal" },
  { id: "6", company: "Orion Telecom", value: 22000, stage: "Negotiation" },
  { id: "7", company: "Cedar Retail", value: 15800, stage: "Won" },
  { id: "8", company: "Sinai Cement", value: 64000, stage: "Lost" },
]

export default function Screen() {
  return (
    <main className="flex flex-col gap-4 p-6">
      <h1 className="text-xl font-semibold text-ink">Deals</h1>
      <ul className="flex flex-col">
        {DEALS.map((d) => (
          <li key={d.id} className="flex items-center gap-3 border-b border-edge py-2">
            <span className="flex-1 text-ink">{d.company}</span>
            <span className="text-ink">£{d.value.toLocaleString("en-GB")}</span>
            <StageLabel stage={d.stage} />
          </li>
        ))}
      </ul>
    </main>
  )
}
