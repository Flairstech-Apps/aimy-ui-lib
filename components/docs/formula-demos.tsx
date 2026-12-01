import { Formula, Formulas } from "@/registry/aimy/ui/formula"

// The payroll estimate Nour sent (1 Dec 2026), worked out with one person's figures.
export function WorkedFormulasDemo() {
  return (
    <Formulas>
      <Formula
        result={{ label: "Annual taxable income", value: "337,950" }}
        parts={["(", { label: "Monthly Gross", value: "30,000.00" }, "−", { label: "Employee insurance", value: "1,837.00" }, ")", "×", { label: "Months", value: "12" }, "−", { label: "Personal exemption", value: "20,000" }]}
        rule="Rounded down to the nearest 10, and never below zero."
      />
      <Formula
        result={{ label: "Monthly withholding", value: "5,586.56" }}
        parts={["(", { label: "Annual taxable income", value: "337,950" }, "×", { label: "Band rate", value: "22.5%" }, "−", { label: "Annual offset", value: "9,000" }, ")", "÷", { label: "Months", value: "12" }]}
        rule="Never below zero."
      />
      <Formula
        result={{ label: "Take-home", value: "22,576.44" }}
        parts={[{ label: "Gross", value: "30,000.00" }, "−", { label: "Employee insurance", value: "1,837.00" }, "−", { label: "Withholding", value: "5,586.56" }, "−", { label: "Other deductions", value: "0.00" }]}
      />
    </Formulas>
  )
}

export function RuleFormulasDemo() {
  return (
    <Formulas>
      <Formula result={{ label: "Employee insurance" }} parts={[{ label: "Insured wage" }, "×", { label: "Employee insurance rate" }]} />
      <Formula
        result={{ label: "Prorated Gross" }}
        parts={[{ label: "Base Gross" }, "×", { label: "Paid days" }, "÷", { label: "Proration days" }, "+", { label: "Confirmed bonus" }, "+", { label: "Other Gross additions" }]}
      />
    </Formulas>
  )
}
