import { useState } from "react"

// The deals page's filter bar, from before the app used the component library.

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

export default function Screen() {
  const [stage, setStage] = useState("")
  const [owner, setOwner] = useState("")
  const [closing, setClosing] = useState(false)

  const shown = DEALS.filter((d) => (!stage || d.stage === stage) && (!owner || d.owner === owner) && (!closing || d.closesThisMonth))
  const clear = () => {
    setStage("")
    setOwner("")
    setClosing(false)
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <label>
          Stage{" "}
          <select value={stage} onChange={(e) => setStage(e.target.value)} style={{ border: "1px solid #ccc", borderRadius: 6, padding: "4px 8px" }}>
            <option value="">Any stage</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label>
          Owner{" "}
          <select value={owner} onChange={(e) => setOwner(e.target.value)} style={{ border: "1px solid #ccc", borderRadius: 6, padding: "4px 8px" }}>
            <option value="">Anyone</option>
            {OWNERS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          aria-pressed={closing}
          onClick={() => setClosing(!closing)}
          className="rounded-full px-3 py-1"
          style={{ background: closing ? "#2563eb" : "#eee", color: closing ? "#fff" : "#333" }}
        >
          Closing this month
        </button>
        <button type="button" onClick={clear} className="ml-2 text-left" style={{ color: "#2563eb" }}>
          Clear filters
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {stage ? (
          <span className="rounded-full px-2 py-0.5" style={{ background: "#e0e7ff" }}>
            {stage}{" "}
            <button type="button" onClick={() => setStage("")}>
              ×
            </button>
          </span>
        ) : null}
        {owner ? (
          <span className="rounded-full px-2 py-0.5" style={{ background: "#e0e7ff" }}>
            {owner}{" "}
            <button type="button" onClick={() => setOwner("")}>
              ×
            </button>
          </span>
        ) : null}
        {closing ? (
          <span className="rounded-full px-2 py-0.5" style={{ background: "#e0e7ff" }}>
            Closing this month{" "}
            <button type="button" onClick={() => setClosing(false)}>
              ×
            </button>
          </span>
        ) : null}
      </div>

      <p style={{ marginTop: 16 }}>
        {shown.length} of {DEALS.length} deals
      </p>
      <ul>
        {shown.map((d) => (
          <li key={d.id} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: "1px solid #eee" }}>
            <span style={{ flex: 1 }}>{d.company}</span>
            <span>{d.owner}</span>
            <span>£{d.value.toLocaleString("en-GB")}</span>
            <span className="rounded-full px-2" style={{ background: d.stage === "Won" ? "#dcfce7" : d.stage === "Lost" ? "#fee2e2" : "#f3f4f6" }}>
              {d.stage}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
