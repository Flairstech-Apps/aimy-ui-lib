import { act, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Field, FieldRow } from "@/registry/aimy/ui/field"
import { Formula, Formulas, formulaProblems, formulaSigns } from "@/registry/aimy/ui/formula"
import { Input } from "@/registry/aimy/ui/input"
import { Select, SelectItem } from "@/registry/aimy/ui/select"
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

describe("stress test fixes (1 Dec)", () => {
  afterEach(() => vi.restoreAllMocks())

  it("formulaProblems names doubled signs, stray and unclosed brackets, and an empty right side", () => {
    const q = { label: "Gross", value: "1" }
    expect(formulaProblems([q, "-", q])).toEqual([])
    expect(formulaProblems(["(", "(", q, "+", q, ")", "*", q, ")"])).toEqual([])
    expect(formulaProblems([])).toEqual(["It has nothing after the equals sign; give it the quantities it adds up."])
    expect(formulaProblems(["−", ")", q, "×", "×", q, "("])).toEqual([
      "A sign at part 1 has no quantity before it.",
      "A bracket closes at part 2 with no quantity before it.",
      "A bracket closes at part 2 that never opened.",
      "Two quantities meet at part 3 with no sign between them.",
      "A sign at part 5 has no quantity before it.",
      "A bracket opens at part 7 straight after a quantity, with no sign between.",
      "It ends on a sign or an opening bracket.",
      "1 bracket opens and never closes.",
    ])
  })

  it("draws nothing for a formula with nothing after =, and reports it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { container } = render(<Formula result={{ label: "Take-home", value: "" }} parts={[]} />)
    expect(container).toBeEmptyDOMElement()
    expect(warn).toHaveBeenCalledOnce()
  })

  it("keeps a figure left to right and whole, so a minus stays in front on a right-to-left page", () => {
    const { container } = render(
      <div dir="rtl">
        <Formula result={{ label: "Net", value: "1.00" }} parts={[{ label: "Insurance", value: "−1,837.00" }]} />
      </div>
    )
    const figure = screen.getByText("−1,837.00")
    expect(figure).toHaveAttribute("dir", "ltr")
    expect(figure).toHaveClass("whitespace-nowrap")
    expect(container.querySelector("[data-slot=formula-term] > span")).toHaveClass("[overflow-wrap:anywhere]")
  })

  it("an empty FieldRow takes no room, and a field's words wrap anywhere", () => {
    const { container } = render(
      <>
        <FieldRow>{[]}</FieldRow>
        <Field label="Benachrichtigungseinstellungen">
          <Input />
        </Field>
      </>
    )
    expect(container.querySelector("[data-slot=field-row]")).toHaveClass("empty:hidden")
    expect(container.querySelector("[data-slot=field]")).toHaveClass("min-w-0", "[overflow-wrap:anywhere]")
  })

  it("a toast reports an empty title and a long action, and caps the action's width", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<Toaster />)
    act(() => {
      toast(" ", { tone: "warn" })
    })
    expect(warn).toHaveBeenCalledWith("AiMY toast: the title is empty; say what happened in a few words.")
    act(() => {
      toast("Sent to 48 of 50", { tone: "warn", action: { label: "Show the 2 contacts with no email address", onClick: () => {} } })
    })
    expect(warn).toHaveBeenLastCalledWith(expect.stringContaining('the action "Show the 2 contacts with no email address" is 41 characters'))
    expect(screen.getByRole("button", { name: "Show the 2 contacts with no email address" })).toHaveClass("max-w-[40%]")
    act(() => toast.dismiss())
  })
})

describe("formulaSigns: negatives written as maths writes them", () => {
  const t = (value: string) => ({ label: "x", value })
  it("minus a negative is plus, plus a negative is minus, times a negative is bracketed", () => {
    expect(formulaSigns([t("30,000.00"), "−", t("−1,837.00")])).toEqual([t("30,000.00"), "+", t("1,837.00")])
    expect(formulaSigns([t("30"), "-", t("-5")])).toEqual([t("30"), "+", t("5")])
    expect(formulaSigns([t("30"), "+", t("−5")])).toEqual([t("30"), "−", t("5")])
    expect(formulaSigns([t("30"), "×", t("-3")])).toEqual([t("30"), "×", t("(−3)")])
    expect(formulaSigns([t("30"), "/", t("−3")])).toEqual([t("30"), "/", t("(−3)")])
  })
  it("a negative first, or first inside a bracket, keeps its sign as the real minus", () => {
    expect(formulaSigns([t("-5"), "+", t("2")])).toEqual([t("−5"), "+", t("2")])
    expect(formulaSigns([t("2"), "×", "(", t("-5"), "+", t("1"), ")"])).toEqual([t("2"), "×", "(", t("−5"), "+", t("1"), ")"])
  })
  it("leaves positives, figures that aren't text, and labels alone", () => {
    const node = { label: "Gross", value: <b>−5</b> }
    const parts = [t("5"), "−", node, "−", { label: "Rate" }] as const
    expect(formulaSigns([...parts])).toEqual([...parts])
  })
  it("draws it and reads it out that way", () => {
    const { container } = render(<Formula result={{ label: "Net", value: "-10.00" }} parts={[t("30.00"), "−", t("−1,837.00")]} />)
    expect(container.textContent).toContain("−10.00")
    expect(container.textContent).toContain("+plus")
    expect(container.textContent).not.toContain("minus")
  })
})

describe("Select beside text fields", () => {
  it("takes the inputs' border, padding and line inside a Field, and stays the 32px pill outside one", () => {
    render(
      <>
        <Field label="Pay period">
          <Select defaultValue="monthly">
            <SelectItem value="monthly">Monthly</SelectItem>
          </Select>
        </Field>
        <Select defaultValue="monthly" label="Owner">
          <SelectItem value="monthly">Monthly</SelectItem>
        </Select>
      </>
    )
    const inField = screen.getByRole("combobox", { name: "Pay period" })
    const alone = screen.getByRole("combobox", { name: "Owner" })
    expect(inField).toHaveClass("border", "border-field-edge", "py-1.5", "leading-6", "min-h-0", "rounded-action")
    expect(inField).not.toHaveClass("min-h-8")
    expect(alone).toHaveClass("min-h-8", "py-1")
    expect(alone).not.toHaveClass("border")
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
