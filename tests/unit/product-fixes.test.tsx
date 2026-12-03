import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { RECOVERY_COPY } from "@/registry/aimy/lib/recovery-kinds"
import { Card, CardHead, CardTitle, CardType } from "@/registry/aimy/ui/card"
import { SourceList } from "@/registry/aimy/ui/source-list"
import { TrendChart } from "@/registry/aimy/ui/trend-chart"
import { a11yViolations } from "../a11y"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("CardTitle", () => {
  it("is a button over the whole card when it opens something", () => {
    render(
      <Card>
        <CardTitle onClick={() => {}}>Harbour Foods</CardTitle>
      </Card>
    )
    expect(screen.getByRole("button", { name: "Harbour Foods" })).toBeInTheDocument()
  })

  it("is the card's plain heading when it opens nothing", async () => {
    const { container } = render(
      <main>
        <h1>Contacts</h1>
        <Card>
          <CardHead>
            <CardType>Contact</CardType>
          </CardHead>
          <CardTitle level={2}>Harbour Foods</CardTitle>
        </Card>
      </main>
    )
    expect(screen.queryByRole("button")).toBeNull()
    expect(screen.getByRole("heading", { level: 2, name: "Harbour Foods" })).toBeInTheDocument()
    expect(await a11yViolations(container)).toEqual([])
  })
})

describe("TrendChart", () => {
  it("puts its title at the level the page needs", () => {
    render(<TrendChart title="Pipeline" titleLevel={2} ranges={[{ key: "8w", label: "8 weeks", labels: ["W1", "W2"], scores: [10, 12] }]} />)
    expect(screen.getAllByRole("heading", { level: 2, name: "Pipeline" }).length).toBeGreaterThan(0)
  })
})

describe("recovery copy", () => {
  it("doesn't blame the person's connection for a slow server", () => {
    expect(RECOVERY_COPY.timeout.message).not.toMatch(/connection/i)
  })
})

describe("a cited page can be opened", () => {
  it("draws a source with a url as a link when there is no onOpen, and as a button when there is", async () => {
    const sources = [{ id: "s1", title: "Renewals policy", url: "https://x.co/policy" }]
    const { unmount, container } = render(<SourceList sources={sources} />)
    const link = screen.getByRole("link", { name: /Renewals policy.*opens in a new tab/ })
    expect(link).toHaveAttribute("href", "https://x.co/policy")
    expect(link).toHaveAttribute("rel", "noreferrer")
    expect(await a11yViolations(container)).toEqual([])
    unmount()
    render(<SourceList sources={sources} onOpen={() => {}} />)
    expect(screen.getByRole("button", { name: /Renewals policy/ })).toBeInTheDocument()
  })
})
