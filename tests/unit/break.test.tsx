// Regression tests from the 2.2.0 stress test (the /lab-break/ page's worst-case data).
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { actionWords } from "@/registry/aimy/lib/agent-run"
import { ActionReview } from "@/registry/aimy/ui/action-review"
import { duration } from "@/registry/aimy/ui/agent-steps"
import { AnswerVersions } from "@/registry/aimy/ui/answer-versions"
import { ChoiceSlider } from "@/registry/aimy/ui/choice-slider"
import { ContextMeter } from "@/registry/aimy/ui/context-meter"
import { LinkPreview } from "@/registry/aimy/ui/link-preview"
import { OptionList } from "@/registry/aimy/ui/option-list"
import { Reasoning } from "@/registry/aimy/ui/reasoning"
import { StackTrace } from "@/registry/aimy/ui/stack-trace"
import { TerminalOutput } from "@/registry/aimy/ui/terminal-output"
import { TestResults } from "@/registry/aimy/ui/test-results"

describe("worst cases that showed wrong information", () => {
  it("TestResults says what really ran", () => {
    const { rerender } = render(<TestResults suites={[]} />)
    expect(screen.getByRole("status").textContent).toBe("No tests ran. Check why nothing ran.")
    rerender(<TestResults suites={[{ name: "a", tests: [{ name: "x", status: "skipped" }] }]} />)
    expect(screen.getByRole("status").textContent).toBe("Nothing ran: 1 skipped. Check why nothing ran.")
    expect(screen.getByText("1 skipped")).toBeTruthy()
    rerender(<TestResults suites={[{ name: "a", tests: [{ name: "x", status: "passed" }, { name: "y", status: "skipped" }] }, { name: "b", tests: [] }]} />)
    expect(screen.getByRole("status").textContent).toBe("1 passed, 1 skipped. Everything that ran passed.")
    expect(screen.getByText("No tests")).toBeTruthy()
  })

  it("TestResults folds a big suite past its failures", () => {
    const tests = [{ name: "broke", status: "failed" as const, message: "boom" }, ...Array.from({ length: 60 }, (_, i) => ({ name: `ok ${i}`, status: "passed" as const }))]
    render(<TestResults suites={[{ name: "big", tests }]} />)
    expect(screen.getByText("boom")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Show 41 more tests" })).toBeTruthy()
  })

  it("ChoiceSlider keeps its start inside the range", () => {
    render(<ChoiceSlider label="Discount" min={5} max={5} defaultValue={10} unit="%" onPick={() => {}} />)
    expect(screen.getByRole("button", { name: "Use 5%" })).toBeTruthy()
  })

  it("ContextMeter says nothing without a known limit", () => {
    const { container } = render(<ContextMeter used={10} limit={0} />)
    expect(container.firstChild).toBeNull()
  })

  it("LinkPreview never links to a javascript: address, and names a link with no title by its site", () => {
    const { container, rerender } = render(<LinkPreview url="javascript:alert(1)" title="Click me" />)
    expect(container.querySelector("a")?.getAttribute("href")).toBeNull()
    rerender(<LinkPreview url="https://kestrel.example/pricing" title="  " />)
    expect(screen.getAllByText("kestrel.example").length).toBe(2)
    expect(container.querySelector("a")?.getAttribute("href")).toBe("https://kestrel.example/pricing")
  })

  it("OptionList with nothing to choose draws nothing; StackTrace says an error came with no message", () => {
    const { container } = render(<OptionList options={[]} onPick={() => {}} />)
    expect(container.firstChild).toBeNull()
    render(<StackTrace error="" />)
    expect(screen.getByText("No message came with this error.")).toBeTruthy()
  })

  it("AnswerVersions groups thousands", () => {
    render(<AnswerVersions count={1284} index={1283} onIndexChange={() => {}} />)
    expect(screen.getByText("1,284 of 1,284")).toBeTruthy()
  })
})

describe("worst cases that read wrongly", () => {
  it("ActionReview shows lists and objects as words, never JSON", () => {
    render(
      <ActionReview
        onSubmit={() => {}}
        actions={[{ name: "send", args: { cc: ["a@b.co", "c@d.co"], meta: { thread: "t1", urgent: true }, none: [] }, allowed: ["approve"] }]}
      />
    )
    expect(screen.getByText(/a@b\.co\s+c@d\.co/)).toBeTruthy()
    expect(screen.getByText(/Thread: t1\s+Urgent: Yes/)).toBeTruthy()
    expect(document.body.textContent).not.toMatch(/[[{]"/)
  })

  it("tool names keep their acronyms; long runs read in minutes", () => {
    expect(actionWords("crm_lookup")).toBe("CRM lookup")
    expect(actionWords("export_csv_to_api")).toBe("Export CSV to API")
    expect(duration(6)).toBe("6.0s")
    expect(duration(1284.5)).toBe("21m 24s")
    expect(duration(7500)).toBe("2h 5m")
  })

  it("the reasoning preview stays short when no sentence ends", () => {
    const { container } = render(<Reasoning text={"word ".repeat(300)} streaming />)
    const preview = container.querySelector("[data-slot=reasoning] > p")?.textContent ?? ""
    expect(preview.startsWith("…")).toBe(true)
    expect(preview.split(/\s+/).length).toBeLessThanOrEqual(26)
  })

  it("TerminalOutput shows the last 200 lines with the rest one press away", () => {
    const output = Array.from({ length: 1000 }, (_, i) => `line ${i}`).join("\n")
    render(<TerminalOutput command="pnpm test" output={output} status="finished" />)
    expect(screen.getByRole("button", { name: "Show the first 800 lines too" })).toBeTruthy()
    expect(screen.queryByText(/line 799\b/)).toBeNull()
  })
})
