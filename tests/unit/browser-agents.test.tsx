import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { DatePicker, parseDay } from "@/registry/aimy/ui/date-picker"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// The parts browser agents fail on most (ComponentBench, COLM 2026): each can be done by typing and by
// named controls, not only by dragging, clicking through months or scrolling.
describe("DatePicker for a keyboard, a screen reader or a browser's agent", () => {
  it("reads typed days the ways people write them, and refuses days that don't exist", () => {
    expect(parseDay("14/03/2026")).toEqual(new Date(2026, 2, 14))
    expect(parseDay("2026-03-14")).toEqual(new Date(2026, 2, 14))
    expect(parseDay("14 March 2026")).toEqual(new Date(2026, 2, 14))
    expect(parseDay("14 mar 2026")).toEqual(new Date(2026, 2, 14))
    expect(parseDay("31/02/2026")).toBeNull()
    expect(parseDay("next tuesday")).toBeNull()
  })

  it("sets a range from typed From and To, and says what's wrong on the field", async () => {
    const onValueChange = vi.fn()
    render(<DatePicker label="Created" onValueChange={onValueChange} disableFuture={false} />)
    await userEvent.click(screen.getByRole("button", { name: /Created/ }))
    await userEvent.type(screen.getByRole("textbox", { name: "From" }), "10/03/2026")
    await userEvent.type(screen.getByRole("textbox", { name: "To" }), "02/03/2026")
    await userEvent.click(screen.getByRole("button", { name: "Use these dates" }))
    expect(screen.getByText("This is before the first day.")).toBeInTheDocument()
    expect(onValueChange).not.toHaveBeenCalled()
    await userEvent.clear(screen.getByRole("textbox", { name: "To" }))
    await userEvent.type(screen.getByRole("textbox", { name: "To" }), "21/03/2026{Enter}")
    expect(onValueChange).toHaveBeenCalledWith({ from: new Date(2026, 2, 10), to: new Date(2026, 2, 21) })
  })
})

describe("VirtualList for a tree reader", () => {
  it("names its total, though only the rows near the view are drawn, and shows AiMY the total and the first rows", async () => {
    const { VirtualList } = await import("@/registry/aimy/ui/virtual-list")
    const { AgentProvider } = await import("@/registry/aimy/ui/agent-bridge")
    const { createAgentBridge } = await import("@/registry/aimy/lib/behaviors-agent")
    const people = Array.from({ length: 1240 }, (_, i) => ({ id: String(i), name: `Person ${i + 1}` }))
    const bridge = createAgentBridge()
    render(
      <AgentProvider bridge={bridge}>
        <VirtualList label="Queue" items={people} rowKey={(p) => p.id} rowText={(p) => p.name} renderRow={(p) => p.name} agent="queue" />
      </AgentProvider>
    )
    expect(screen.getByRole("list", { name: "Queue, 1,240 rows" })).toBeInTheDocument()
    const part = bridge.snapshot().find((s) => s.id === "queue")
    expect(part?.state).toMatchObject({ total: 1240, more: 1180 })
  })
})
