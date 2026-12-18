import { fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { BriefGreeting } from "@/registry/aimy/ui/brief-greeting"
import { a11yViolations } from "../a11y"

describe("BriefGreeting", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("greets, says the day, and puts the orb beside them as the listen button", async () => {
    const { container } = render(
      <BriefGreeting date="Friday 18 December" greeting="Good morning, Engy." read="Four callbacks are late.">
        <p>Four callbacks are late.</p>
      </BriefGreeting>
    )
    expect(screen.getByRole("heading", { level: 1, name: "Good morning, Engy." })).toBeInTheDocument()
    expect(screen.getByText("Friday 18 December")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Listen to brief" })).toHaveAttribute("aria-pressed", "false")
    expect(await a11yViolations(container)).toEqual([])
  })

  it("reads the brief aloud and becomes Stop listening", () => {
    const speak = vi.fn()
    const cancel = vi.fn()
    vi.stubGlobal("speechSynthesis", { speak, cancel })
    vi.stubGlobal(
      "SpeechSynthesisUtterance",
      class {
        text: string
        onend: (() => void) | null = null
        onerror: (() => void) | null = null
        constructor(t: string) {
          this.text = t
        }
      }
    )
    render(<BriefGreeting date="Friday" greeting="Good morning." read="Four callbacks are late." />)
    fireEvent.click(screen.getByRole("button", { name: "Listen to brief" }))
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ text: "Four callbacks are late." }))
    expect(screen.getByRole("button", { name: "Stop listening" })).toHaveAttribute("aria-pressed", "true")
  })

  it("has no orb when there is nothing to read", () => {
    render(<BriefGreeting date="Friday" greeting="Good morning." />)
    expect(screen.queryByRole("button")).toBeNull()
  })
})
