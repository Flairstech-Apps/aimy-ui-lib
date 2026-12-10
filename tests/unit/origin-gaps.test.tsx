import { fireEvent, render, screen, within } from "@testing-library/react"
import { beforeAll, describe, expect, it, vi } from "vitest"
import { DataTable } from "@/registry/aimy/ui/data-table"
import { DecisionZone } from "@/registry/aimy/ui/decision-zone"
import { TypeToConfirmInline } from "@/registry/aimy/ui/dialog"
import { Message } from "@/registry/aimy/ui/message"
import { NotificationCenter, type NotificationItem } from "@/registry/aimy/ui/notification-center"
import { RadioGroup } from "@/registry/aimy/ui/radio-group"
import { SectionHead } from "@/registry/aimy/ui/section-head"
import { SideNav } from "@/registry/aimy/ui/side-nav"
import { StepList } from "@/registry/aimy/ui/step-list"
import { Suggestion } from "@/registry/aimy/ui/suggestion"
import { Topnav } from "@/registry/aimy/ui/topnav"
import { WorkState } from "@/registry/aimy/ui/work-state"
import { a11yViolations } from "../a11y"

// The gaps Origin's plan found that any product would use (10 Dec 2026).

// jsdom has no ResizeObserver; SideNav only needs it to exist.
beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver
})

describe("WorkState", () => {
  it("says Working and Expired", () => {
    render(
      <>
        <WorkState state="running" />
        <WorkState state="expired" />
      </>
    )
    expect(screen.getByText("Working")).toBeTruthy()
    expect(screen.getByText("Expired")).toBeTruthy()
  })
})

describe("StepList", () => {
  it("is a list of buttons with the current step marked when it takes onSelect", () => {
    const onSelect = vi.fn()
    render(
      <StepList
        label="Tour"
        current={1}
        onSelect={onSelect}
        steps={[
          { label: "One", state: "done" },
          { label: "Two", state: "pending" },
        ]}
      />
    )
    const buttons = within(screen.getByRole("list", { name: "Tour" })).getAllByRole("button")
    expect(buttons).toHaveLength(2)
    expect(buttons[1]!.getAttribute("aria-current")).toBe("step")
    fireEvent.click(buttons[0]!)
    expect(onSelect).toHaveBeenCalledWith(0)
  })

  it("stays a plain list without onSelect", () => {
    render(<StepList steps={[{ label: "One", state: "done" }]} />)
    expect(screen.queryByRole("button")).toBeNull()
  })
})

describe("Message side", () => {
  it("puts someone else's turn on the start side with their name", () => {
    const { container } = render(
      <Message speaker="user" side="start" author={{ name: "Sofia Marín" }}>
        Signed.
      </Message>
    )
    expect(container.querySelector("[data-side=start]")).toBeTruthy()
    expect(container.querySelector(".is-other")).toBeTruthy()
    expect(screen.getByText("Sofia Marín")).toBeTruthy()
  })
})

describe("Suggestion words", () => {
  it("says the product's own lines", () => {
    render(
      <Suggestion
        after="Two evening slots"
        words={{ proposedLine: "Proposed for the plan. Not saved.", rejectedLine: "Left out of the plan." }}
        onAccept={() => {}}
        onReject={() => {}}
      />
    )
    expect(screen.getByText("Proposed for the plan. Not saved.")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Reject" }))
    expect(screen.getByText("Left out of the plan.")).toBeTruthy()
  })
})

describe("DecisionZone", () => {
  it("offers Ask again in place of Edit", () => {
    const onRedo = vi.fn()
    render(
      <DecisionZone
        prompt="Make this version 3?"
        onAccept={() => {}}
        onRedo={onRedo}
        onReject={() => {}}
        accepted={{ prompt: "Done" }}
        rejected={{ prompt: "Discarded" }}
      />
    )
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Ask again" }))
    expect(onRedo).toHaveBeenCalled()
  })
})

describe("TypeToConfirmInline", () => {
  it("waits for the word and for ready, and cancels on Escape", () => {
    const onConfirm = vi.fn()
    const onCancel = vi.fn()
    const { rerender } = render(
      <TypeToConfirmInline
        title="Disconnect GitHub?"
        description="Builds stop pulling code."
        word="disconnect"
        actionLabel="Disconnect GitHub"
        ready={false}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    )
    const action = () => screen.getByRole("button", { name: "Disconnect GitHub" }) as HTMLButtonElement
    fireEvent.change(screen.getByLabelText("Type disconnect to confirm"), { target: { value: "Disconnect" } })
    expect(action().disabled).toBe(true)
    rerender(
      <TypeToConfirmInline
        title="Disconnect GitHub?"
        description="Builds stop pulling code."
        word="disconnect"
        actionLabel="Disconnect GitHub"
        ready
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    )
    expect(action().disabled).toBe(false)
    fireEvent.click(action())
    expect(onConfirm).toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole("region", { name: "Disconnect GitHub?" }), { key: "Escape" })
    expect(onCancel).toHaveBeenCalled()
  })
})

const ROWS: NotificationItem[] = [
  { id: "a", section: "Needs you", type: "Sign-off", when: "2 h ago", at: "2026-12-10T09:12:00Z", body: "Sign it." },
  { id: "b", section: "Updates", type: "Preview", when: "9 Dec", body: "Live." },
]

describe("NotificationCenter", () => {
  const openPanel = () => fireEvent.click(screen.getByRole("button", { name: /notifications/i }))

  it("gives each section its heading and a row's full date", () => {
    render(<NotificationCenter items={ROWS} onShowAll={() => {}} />)
    openPanel()
    expect(screen.getByRole("heading", { name: "Needs you" })).toBeTruthy()
    expect(screen.getByRole("heading", { name: "Updates" })).toBeTruthy()
    expect(document.querySelector("time[datetime='2026-12-10T09:12:00Z']")?.getAttribute("title")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Show all" })).toBeTruthy()
  })

  it("says when it failed, with Try again", () => {
    const onRetry = vi.fn()
    render(<NotificationCenter items={[]} status="failed" onRetry={onRetry} />)
    openPanel()
    expect(screen.getByRole("alert").textContent).toMatch(/couldn.t load/)
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(onRetry).toHaveBeenCalled()
  })

  it("is busy while loading and takes its own empty words", () => {
    const { unmount } = render(<NotificationCenter items={[]} status="loading" />)
    openPanel()
    expect(document.querySelector("[aria-busy=true]")).toBeTruthy()
    unmount()
    render(<NotificationCenter items={[]} empty="Nothing new since this morning." />)
    openPanel()
    expect(screen.getByText("Nothing new since this morning.")).toBeTruthy()
  })
})

describe("SideNav groups", () => {
  it("opens each group with a heading in a fixed order", () => {
    render(
      <SideNav
        variant="qa"
        order="fixed"
        storageKey="test-groups"
        pages={[
          { id: "a", label: "Briefs", href: "#a", icon: <span />, group: "Delivery" },
          { id: "b", label: "Specs", href: "#b", icon: <span />, group: "Delivery" },
          { id: "c", label: "Status", href: "#c", icon: <span />, group: "Rhythm" },
        ]}
      />
    )
    expect(screen.getAllByRole("heading").map((h) => h.textContent)).toEqual(["Delivery", "Rhythm"])
  })
})

describe("Topnav", () => {
  it("sends the logo through the app's router on a plain click", () => {
    const onNavigate = vi.fn()
    render(<Topnav logo={<span>AiMY</span>} logoHref="/home" onNavigate={onNavigate} />)
    fireEvent.click(screen.getByRole("link", { name: "AiMY" }))
    expect(onNavigate).toHaveBeenCalledWith("/home")
    onNavigate.mockClear()
    fireEvent.click(screen.getByRole("link", { name: "AiMY" }), { ctrlKey: true })
    expect(onNavigate).not.toHaveBeenCalled()
  })
})

describe("DataTable detail", () => {
  it("opens a row in place, and leaves a row with nothing to open without a chevron", () => {
    render(
      <DataTable
        label="Tasks"
        rows={[
          { id: "1", t: "Scoping", d: "Needs an answer." },
          { id: "2", t: "Audit", d: "" },
        ]}
        rowKey={(r) => r.id}
        rowName={(r) => r.t}
        columns={[{ key: "t", header: "Task", cell: (r) => r.t }]}
        detail={(r) => (r.d ? <p>{r.d}</p> : null)}
      />
    )
    expect(screen.queryByRole("button", { name: "Open Audit" })).toBeNull()
    const open = screen.getByRole("button", { name: "Open Scoping" })
    expect(open.getAttribute("aria-expanded")).toBe("false")
    fireEvent.click(open)
    expect(screen.getByText("Needs an answer.")).toBeTruthy()
    const close = screen.getByRole("button", { name: "Close Scoping" })
    expect(document.getElementById(close.getAttribute("aria-controls")!)).toBeTruthy()
  })
})

describe("RadioGroup and SectionHead", () => {
  it("names the group, says its error, and has no accessibility violations", async () => {
    const { container } = render(
      <RadioGroup
        label="Likelihood"
        required
        error="Choose how likely it is"
        options={[
          { value: "low", label: "Low" },
          { value: "high", label: "High", hint: "Expected this Sprint" },
        ]}
      />
    )
    const group = screen.getByRole("radiogroup", { name: "Likelihood" })
    expect(within(group).getAllByRole("radio")).toHaveLength(2)
    expect(screen.getByRole("alert").textContent).toBe("Choose how likely it is")
    expect(await a11yViolations(container)).toEqual([])
  })

  it("draws a heading at its level with the count", () => {
    render(<SectionHead id="n" title="Needs you" count={8} level={3} />)
    expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Needs you · 8")
  })
})
