import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { NavCard, NavCardAccount, NavCardBack, NavCardHead } from "@/registry/aimy/ui/nav-card"
import { a11yViolations } from "../a11y"

const sections = [
  {
    label: "Knowledge",
    items: [
      { id: "review", label: "Review", icon: <svg />, need: { text: "10 waiting" } },
      { id: "archived", label: "Archived", icon: <svg />, note: "2 archived" },
      {
        id: "sources",
        label: "Sources",
        icon: <svg />,
        children: [
          { id: "retention", label: "Retention", need: { text: "2,105 queued to delete", tone: "warn" as const } },
        ],
      },
    ],
  },
]

describe("NavCard", () => {
  it("holds the head, the pages, the foot and the account; says what AiMY noticed", async () => {
    const { container } = render(
      <NavCard
        sections={sections}
        current="archived"
        foldKey="t1"
        head={<NavCardHead product="Console" />}
        back={<NavCardBack icon={<svg />}>Back to chat</NavCardBack>}
        account={<NavCardAccount name="Nour Wael" role="Product Design" avatar="NW" />}
      />
    )
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Archived/ })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("button", { name: /Review.*10 waiting/ })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Console, switch product" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Nour Wael/ })).toBeInTheDocument()
    expect(await a11yViolations(container)).toEqual([])
  })

  it("opens a group from its row, and picks one of its pages", () => {
    const onSelect = vi.fn()
    render(<NavCard sections={sections} onSelect={onSelect} foldKey="t2" />)
    expect(screen.queryByText("Retention")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: /Sources/ }))
    expect(screen.getByRole("button", { name: /Sources/ })).toHaveAttribute("aria-expanded", "true")
    fireEvent.click(screen.getByRole("button", { name: /Retention/ }))
    expect(onSelect).toHaveBeenCalledWith("retention")
  })

  it("folds to a strip and remembers it, the names still read", () => {
    render(<NavCard sections={sections} foldKey="t3" />)
    fireEvent.click(screen.getByRole("button", { name: "Collapse the menu" }))
    expect(screen.getByRole("navigation")).toHaveAttribute("data-mini")
    fireEvent.pointerOver(screen.getByRole("button", { name: /Review/ }))
    expect(screen.getByRole("tooltip")).toHaveTextContent("Review10 waitingOpen Review")
    fireEvent.click(screen.getByRole("button", { name: "Open Review" }))
    expect(screen.queryByRole("tooltip")).toBeNull()
    expect(localStorage.getItem("t3")).toBe("1")
  })
})
