import { useEffect, useRef, useState } from "react"
import { AgentAsks, AgentProvider, useAgent, useAgentHistory } from "@/components/agent-bridge"
import { ChangeHistory } from "@/components/change-history"
import { Combobox } from "@/components/combobox"
import { Field } from "@/components/field"
import { InlineEdit } from "@/components/inline-edit"
import { Select, SelectItem } from "@/components/select"
import { Toaster } from "@/components/toast"
import type { ActionRule } from "@/lib/agent-run"

// The rep's settings: AiMY sets the company and stage on its own, and asks above £10,000.
const rules: ActionRule[] = [
  { name: "deal-company__choose", label: "Choose the deal's company", level: "tell" },
  { name: "deal-stage__choose", label: "Set the deal's stage", level: "tell" },
  { name: "deal-value__set", label: "Set the deal's value", level: "over", limit: { arg: "value", over: 10000, unit: "£" } },
]

const COMPANIES = [
  { value: "harbour", label: "Harbour Foods", description: "Food distribution, Alexandria" },
  { value: "kestrel", label: "Kestrel Logistics", description: "Freight, 1,200 people" },
  { value: "atlas", label: "Atlas Energy", description: "Solar, Aswan" },
]
const STAGES = [
  { value: "lead", label: "Lead" },
  { value: "proposal", label: "Proposal" },
  { value: "negotiation", label: "Negotiation" },
  { value: "won", label: "Won" },
]

/** What the model asked for after the call, played through the page as tool calls. */
function AimyFillsTheForm({ acting }: { acting: React.RefObject<boolean> }) {
  const bridge = useAgent()
  useEffect(() => {
    if (!bridge) return
    let live = true
    const run = async () => {
      await new Promise((r) => setTimeout(r, 0))
      const calls: [string, Record<string, unknown>][] = [
        ["deal-company__choose", { option: "Harbour Foods" }],
        ["deal-stage__choose", { option: "Proposal" }],
        ["deal-value__set", { value: "12500" }],
      ]
      for (const [tool, input] of calls) {
        if (!live) return
        // While AiMY's call runs, the change is AiMY's; the bridge records it in the history itself.
        acting.current = true
        await bridge.act(tool, input)
        acting.current = false
      }
    }
    void run()
    return () => {
      live = false
    }
  }, [bridge, acting])
  return null
}

function DealForm() {
  const [company, setCompany] = useState<string | null>(null)
  const [stage, setStage] = useState("lead")
  const [value, setValue] = useState("")
  const acting = useRef(false)
  const history = useAgentHistory()
  // The rep's own edits go into the same history as AiMY's, each with its Undo.
  const byPerson = (label: string, undo: () => void) => {
    if (!acting.current) history?.record({ by: "person", label, undo })
  }
  const nameOf = (list: { value: string; label: string }[], v: string | null) => list.find((o) => o.value === v)?.label ?? "nothing"

  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold text-ink">New deal from your call with Harbour Foods</h1>
      <div className="flex max-w-lg flex-col gap-4">
        <Field label="Company">
          <Combobox
            agent="deal-company"
            options={COMPANIES}
            value={company}
            onValueChange={(v) => {
              const was = company
              setCompany(v)
              byPerson(`Company set to ${nameOf(COMPANIES, v)}`, () => setCompany(was))
            }}
          />
        </Field>
        <Field label="Stage">
          <Select
            agent="deal-stage"
            value={stage}
            onValueChange={(v) => {
              const was = stage
              setStage(v)
              byPerson(`Stage set to ${nameOf(STAGES, v)}`, () => setStage(was))
            }}
          >
            {STAGES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </Select>
        </Field>
        <InlineEdit
          agent="deal-value"
          label="Value in £"
          value={value}
          placeholder="Add the value"
          validate={(v) => (/^\d+$/.test(v.trim()) ? null : "Write the value in whole pounds, like 12500.")}
          onSave={(v) => {
            const was = value
            setValue(v)
            byPerson(`Value set to £${v}`, () => setValue(was))
          }}
        />
      </div>
      <section aria-labelledby="asks" className="flex flex-col gap-2">
        <h2 id="asks" className="text-lg font-semibold text-ink">
          Waiting for your answer
        </h2>
        <AgentAsks />
      </section>
      <ChangeHistory />
      <AimyFillsTheForm acting={acting} />
    </main>
  )
}

export default function Screen() {
  return (
    <AgentProvider rules={rules}>
      <DealForm />
      <Toaster />
    </AgentProvider>
  )
}
