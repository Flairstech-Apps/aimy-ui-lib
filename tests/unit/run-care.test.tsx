import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { readdirSync, readFileSync } from "node:fs"
import { announce, lastAnnouncement, useAnnounce } from "@/registry/aimy/lib/announce"
import { announce as behaviorsAnnounce } from "@/registry/aimy/lib/behaviors-core"
import { AgentSteps } from "@/registry/aimy/ui/agent-steps"
import { Claim } from "@/registry/aimy/ui/claim-check"
import { Message } from "@/registry/aimy/ui/message"
import { RunProblem } from "@/registry/aimy/ui/run-problem"
import { RunRecap } from "@/registry/aimy/ui/run-recap"
import { RunBanner } from "@/registry/aimy/ui/run-status"
import { a11yViolations } from "../a11y"

const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)))

describe("run problems", () => {
  it("says it only stopped, keeps what it found, and offers the next move", async () => {
    const retry = vi.fn()
    const { container } = render(<RunProblem kind="stopped" task="Kestrel's renewal" reason="The CRM didn't answer." kept={<p>Dana wants the same terms.</p>} onRetry={retry} onTakeOver={() => {}} />)
    expect(screen.getByRole("region", { name: "AiMY stopped before it finished Kestrel's renewal" })).toBeInTheDocument()
    expect(screen.getByText("Nothing it did needs taking back.")).toBeInTheDocument()
    expect(screen.getByText("Dana wants the same terms.")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Try that step again" }))
    expect(retry).toHaveBeenCalled()
    expect(await a11yViolations(container)).toEqual([])
  })

  it("leads with taking back what it did wrong, newest first", async () => {
    const order: string[] = []
    render(
      <RunProblem
        kind="wrong"
        task="the deal"
        done={[
          { label: "Moved Harbour Foods to Won", undo: () => void order.push("moved") },
          { label: "Emailed Youssef" },
          { label: "Set the value", undo: () => void order.push("value") },
        ]}
      />
    )
    const buttons = screen.getAllByRole("button")
    expect(buttons.at(-1)).toHaveTextContent("Take back what AiMY did")
    expect(screen.getByText("Can't be undone")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Take back what AiMY did" }))
    expect(order).toEqual(["value", "moved"])
  })
})

describe("run recap", () => {
  it("puts what can't be undone first, then changes, then what needs the person", async () => {
    const { container } = render(
      <RunRecap
        task="Kestrel's renewal"
        ended="finished"
        irreversible={["Sent the email to Dana"]}
        changes={[{ label: "Moved to Proposal", undo: () => {} }]}
        waiting={{ label: "a discount over £500", onOpen: () => {} }}
        checked={["The end date, against the CRM"]}
      />
    )
    const text = container.textContent ?? ""
    expect(text.indexOf("can't be undone")).toBeLessThan(text.indexOf("Changed"))
    expect(text.indexOf("Changed")).toBeLessThan(text.indexOf("Needs you"))
    expect(screen.getByRole("button", { name: "Answer AiMY" })).toBeInTheDocument()
    expect(await a11yViolations(container)).toEqual([])
  })
})

describe("claim checks", () => {
  it("says what checked a claim, and offers the check on one that wasn't", async () => {
    const check = vi.fn()
    const { container } = render(
      <p>
        <Claim check="tool" by="the CRM">
          It ends on 31 December.
        </Claim>{" "}
        <Claim check="none" onCheck={check}>
          Usage grew.
        </Claim>
      </p>
    )
    expect(screen.getByText("Checked by the CRM")).toBeInTheDocument()
    expect(screen.getByText("AiMY's word, not checked")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Check it" }))
    expect(check).toHaveBeenCalled()
    expect(await a11yViolations(container)).toEqual([])
  })
})

describe("a run that has gone quiet", () => {
  it("says so, with Stop it beside the way in", async () => {
    const stop = vi.fn()
    render(<RunBanner state="working" task="the summary" quietSince={Date.now() - 7 * 60000} onStop={stop} onOpen={() => {}} />)
    expect(screen.getByText("AiMY hasn't moved on the summary for 7 minutes")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Stop it" }))
    expect(stop).toHaveBeenCalled()
  })

  it("stays a working banner until it has been quiet a while", () => {
    render(<RunBanner state="working" task="the summary" quietSince={Date.now() - 60000} onOpen={() => {}} />)
    expect(screen.queryByRole("button", { name: "Stop it" })).toBeNull()
  })
})

describe("one status region", () => {
  it("is shared by the behaviours and the AI parts", async () => {
    announce("First")
    behaviorsAnnounce("Second")
    await act(frame)
    expect(document.querySelectorAll('[data-slot="announcer"][aria-live="polite"]')).toHaveLength(1)
  })

  it("hears a step when it finishes, and a streaming answer only when it is whole", async () => {
    const { rerender } = render(<AgentSteps live title="Working" seconds={1} steps={[{ label: "Counting tickets", state: "live" }]} />)
    expect(document.querySelector(".b-cur-steps")?.getAttribute("aria-live")).toBeNull()
    rerender(<AgentSteps live title="Working" seconds={2} steps={[{ label: "Counting tickets", result: "41 open", state: "done" }]} />)
    await act(frame)
    expect(document.querySelector('[data-slot="announcer"][aria-live="polite"]')?.textContent).toBe("Counting tickets: 41 open")
    const m = render(<Message speaker="aimy" status="streaming">Half an ans</Message>)
    expect(m.container.querySelector('[data-slot="message"]')).toHaveAttribute("aria-busy", "true")
    m.rerender(<Message speaker="aimy" status="done">Half an answer, now whole.</Message>)
    expect(m.container.querySelector('[data-slot="message"]')).not.toHaveAttribute("aria-busy")
  })
})

describe("one live region for the page", () => {
  it("says a run that stopped assertively, and a part's status only when it changes", async () => {
    render(<RunProblem kind="stopped" task="Kestrel's renewal" reason="The CRM didn't answer." onRetry={() => {}} />)
    await act(async () => void (await new Promise((r) => requestAnimationFrame(r))))
    expect(lastAnnouncement("assertive")).toBe("AiMY stopped before it finished Kestrel's renewal")
    function Count({ n }: { n: number }) {
      useAnnounce(`${n} of 3 done`)
      return null
    }
    const { rerender } = render(<Count n={1} />)
    await act(async () => void (await new Promise((r) => requestAnimationFrame(r))))
    expect(lastAnnouncement()).not.toBe("1 of 3 done")
    rerender(<Count n={2} />)
    await act(async () => void (await new Promise((r) => requestAnimationFrame(r))))
    expect(lastAnnouncement()).toBe("2 of 3 done")
  })

  it("leaves no aria-live region in any part, but the conversation's log, the toaster and the speaker window", () => {
    const allowed = new Set(["toast.tsx", "deck.tsx"])
    const found = readdirSync("registry/aimy/ui").filter((f) => f.endsWith(".tsx") && !allowed.has(f) && /\baria-live=/.test(readFileSync(`registry/aimy/ui/${f}`, "utf8")))
    expect(found).toEqual([])
  })
})
