import { act, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Field, FieldRow } from "@/registry/aimy/ui/field"
import { Formula, Formulas } from "@/registry/aimy/ui/formula"
import { Input } from "@/registry/aimy/ui/input"
import { toast, Toaster, TOAST_LIMITS } from "@/registry/aimy/ui/toast"
import { a11yViolations } from "../a11y"

// Nour's payroll screens (1 Dec 2026): fields side by side out of line, a calculation explained in
// prose, and toasts with too much to read and one tone for every moment.

describe("FieldRow", () => {
  it("puts each Field on the row's shared rows, its parts at the top of theirs", async () => {
    const { container } = render(
      <FieldRow min="12rem">
        <Field label="Monthly base Gross (EGP)">
          <Input />
        </Field>
        <Field label="Paid days" help="Of the 30 in the month.">
          <Input />
        </Field>
      </FieldRow>
    )
    const row = container.querySelector("[data-slot=field-row]") as HTMLElement
    expect(row.style.gridTemplateColumns).toBe("repeat(auto-fill, minmax(min(100%, 12rem), 1fr))")
    expect(row.className).toContain("[&>[data-slot=field]]:grid-rows-subgrid")
    expect(row.className).toContain("[&>[data-slot=field]]:row-span-3")
    expect(row.className).toContain("[&>[data-slot=field]]:gap-y-0")
    expect(screen.getByLabelText("Paid days")).toHaveAccessibleDescription("Of the 30 in the month.")
    expect(await a11yViolations(container)).toEqual([])
  })
})

describe("Formula", () => {
  it("reads as a sentence: the signs are words, each figure follows its name", async () => {
    const { container } = render(
      <Formulas>
        <Formula
          result={{ label: "Take-home", value: "22,576.44" }}
          parts={[{ label: "Gross", value: "30,000.00" }, "-", "(", { label: "Insurance", value: "1,837.00" }, "*", { label: "Months", value: "1" }, ")", "/", { label: "Days", value: "1" }]}
          rule="Rounded to two decimals."
        />
        <Formula result={{ label: "Employee insurance" }} parts={[{ label: "Insured wage" }, "×", { label: "Rate" }]} />
      </Formulas>
    )
    const [worked, ruleOnly] = Array.from(container.querySelectorAll("[data-slot=formula] > p:first-child"))
    expect(worked!.textContent).toBe("Take-home22,576.44,=equalsGross30,000.00,−minus(open bracketInsurance1,837.00,×timesMonths1,)close bracket÷divided byDays1,")
    expect(ruleOnly!.textContent).toBe("Employee insurance=equalsInsured wage×timesRate")
    for (const sign of container.querySelectorAll("[data-slot=formula-op] > [aria-hidden=true]")) expect(["=", "−", "(", "×", ")", "÷"]).toContain(sign.textContent)
    expect(screen.getByText("Rounded to two decimals.")).toBeInTheDocument()
    expect(await a11yViolations(container)).toEqual([])
  })
})

describe("toast tones and length", () => {
  afterEach(() => {
    act(() => toast.dismiss())
    vi.restoreAllMocks()
  })

  it("celebrate draws the party popper and stays polite", () => {
    render(<Toaster />)
    act(() => {
      toast("Week's call target reached", { tone: "celebrate" })
    })
    const polite = screen.getByRole("status")
    expect(polite).toHaveTextContent("Week's call target reached")
    expect(polite.querySelector("svg.lucide-party-popper")).not.toBeNull()
    expect(screen.getByRole("alert")).toBeEmptyDOMElement()
  })

  it("warn draws the warning sign, stays polite and offers the fix", () => {
    render(<Toaster />)
    const fix = vi.fn()
    act(() => {
      toast("Sent to 48 of 50 contacts", { tone: "warn", sub: "2 have no email address.", action: { label: "Show them", onClick: fix } })
    })
    const polite = screen.getByRole("status")
    expect(polite.querySelector("svg.lucide-triangle-alert")).not.toBeNull()
    act(() => screen.getByRole("button", { name: "Show them" }).click())
    expect(fix).toHaveBeenCalledOnce()
  })

  it("reports a title or second line too long to read at a glance", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    toast("x".repeat(TOAST_LIMITS.title))
    expect(warn).not.toHaveBeenCalled()
    toast("x".repeat(TOAST_LIMITS.title + 1), { sub: "y".repeat(TOAST_LIMITS.sub + 1) })
    expect(warn).toHaveBeenCalledTimes(2)
  })
})
