import { useState } from "react"
import { Field, FieldRow } from "@/components/field"
import { Formula, Formulas } from "@/components/formula"
import { Input } from "@/components/input"
import { Select, SelectItem } from "@/components/select"

// Four tax bands; the rate is taken off what is left once insurance is paid.
const BANDS = [
  { value: "b10", label: "10%", rate: 0.1 },
  { value: "b15", label: "15%", rate: 0.15 },
  { value: "b20", label: "20%", rate: 0.2 },
  { value: "b22", label: "22.5%", rate: 0.225 },
]

const egp = (n: number) => n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const num = (s: string) => (Number.isFinite(Number(s)) ? Number(s) : 0)

export default function Screen() {
  const [gross, setGross] = useState("30000")
  const [allowances, setAllowances] = useState("2500")
  const [days, setDays] = useState("28")
  const [insurance, setInsurance] = useState("1837")
  const [band, setBand] = useState("b20")

  const rate = BANDS.find((b) => b.value === band)?.rate ?? 0
  const paid = ((num(gross) + num(allowances)) * num(days)) / 30
  const taxable = Math.max(0, paid - num(insurance))
  const tax = taxable * rate
  const takeHome = paid - num(insurance) - tax

  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold text-ink">Payroll estimate for Omar Nabil, November</h1>
      <FieldRow min="10rem">
        <Field label="Monthly gross" help="In EGP, before anything is taken off.">
          <Input inputMode="decimal" value={gross} onChange={(e) => setGross(e.target.value)} />
        </Field>
        <Field label="Allowances" help="In EGP, per month.">
          <Input inputMode="decimal" value={allowances} onChange={(e) => setAllowances(e.target.value)} />
        </Field>
        <Field label="Paid days" help="Of the 30 in the month.">
          <Input inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} />
        </Field>
        <Field label="Social insurance" help="The employee's share, in EGP.">
          <Input inputMode="decimal" value={insurance} onChange={(e) => setInsurance(e.target.value)} />
        </Field>
        <Field label="Tax band" help="From the employee's annual income.">
          <Select value={band} onValueChange={setBand}>
            {BANDS.map((b) => (
              <SelectItem key={b.value} value={b.value}>
                {b.label}
              </SelectItem>
            ))}
          </Select>
        </Field>
      </FieldRow>
      <section aria-labelledby="take-home" className="flex flex-col gap-3">
        <h2 id="take-home" className="text-lg font-semibold text-ink">
          Take-home this month: EGP {egp(takeHome)}
        </h2>
        <Formulas>
          <Formula
            result={{ label: "Paid this month", value: egp(paid) }}
            parts={["(", { label: "Monthly gross", value: egp(num(gross)) }, "+", { label: "Allowances", value: egp(num(allowances)) }, ")", "×", { label: "Paid days", value: days }, "÷", { label: "Days in the month", value: "30" }]}
          />
          <Formula
            result={{ label: "Income tax", value: egp(tax) }}
            parts={["(", { label: "Paid this month", value: egp(paid) }, "−", { label: "Social insurance", value: egp(num(insurance)) }, ")", "×", { label: "Tax band", value: BANDS.find((b) => b.value === band)?.label ?? "" }]}
            rule="Never below zero."
          />
          <Formula
            result={{ label: "Take-home", value: egp(takeHome) }}
            parts={[{ label: "Paid this month", value: egp(paid) }, "−", { label: "Social insurance", value: egp(num(insurance)) }, "−", { label: "Income tax", value: egp(tax) }]}
          />
        </Formulas>
      </section>
    </main>
  )
}
