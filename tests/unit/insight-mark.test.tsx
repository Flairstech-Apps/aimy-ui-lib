import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { InsightMark } from "@/registry/aimy/ui/insight-mark"
import { a11yViolations } from "../a11y"

describe("InsightMark", () => {
  it("is AiMY's round mark, named for what it holds", async () => {
    const { container } = render(<InsightMark>Retail at 40 staff: a weak fit.</InsightMark>)
    const b = screen.getByRole("button", { name: "What AiMY noticed" })
    expect(b).toHaveAttribute("data-slot", "insight-mark")
    expect(b).toHaveClass("rounded-place", "size-7")
    expect(await a11yViolations(container)).toEqual([])
  })

  it("takes another name when given one", () => {
    render(<InsightMark label="Why AiMY ranked them first">First by fit.</InsightMark>)
    expect(screen.getByRole("button", { name: "Why AiMY ranked them first" })).toBeInTheDocument()
  })
})
