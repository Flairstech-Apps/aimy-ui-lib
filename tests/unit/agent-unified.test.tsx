import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ActionReview } from "@/components/action-review"
import { AgentAsks, AgentProvider, useAgent } from "@/components/agent-bridge"
import { ChangeHistory } from "@/components/change-history"
import { allowScriptedApprovals, approvedInARow, shouldAsk, stopAsking, toInterruptOn, type ActionRule, type ReviewAction } from "@/lib/agent-run"
import { coerceParams, createAgentBridge, levelFromRules, type AgentSurface } from "@/registry/aimy/lib/behaviors-agent"

const surface = (over: Partial<AgentSurface> = {}): AgentSurface => ({
  id: "deal",
  kind: "form",
  label: "Deal",
  state: () => ({}),
  actions: {
    discount: { description: "Give a discount", level: "tell", params: { amount: { type: "number", description: "Discount" } }, run: () => () => {} },
  },
  ...over,
})

describe("one scale for the bridge and the agent", () => {
  const rules: ActionRule[] = [
    { name: "deal__discount", label: "Give a discount", level: "over", limit: { arg: "amount", over: 500, unit: "£" } },
    { name: "send_email", label: "Send an email", level: "log" },
    { name: "delete_deal", label: "Delete a deal", level: "tell", locked: "Can't be undone" },
  ]

  it("asks for an action no rule covers, on the page, in the backend and in LangChain's interrupt_on alike", async () => {
    // The backend: an unknown tool asks.
    expect(shouldAsk(rules, "deal__archive")).toBe(true)
    // LangChain: given the tool list, a tool with no rule interrupts.
    expect(toInterruptOn(rules, ["deal__archive", "send_email"])).toMatchObject({ deal__archive: { allowed_decisions: ["approve", "edit", "reject"] }, send_email: false })
    // The page: an action that sets no level, with no rule for it, waits for the person.
    const approve = vi.fn(async () => false)
    const bridge = createAgentBridge({ approve, levelFor: (s, a, p) => levelFromRules(rules)(s, a, p) })
    let archived = false
    bridge.register(surface({ actions: { archive: { description: "Archive the deal", run: () => void (archived = true) } } }))
    expect(await bridge.act("deal__archive")).toMatchObject({ ok: false })
    expect(approve).toHaveBeenCalledTimes(1)
    expect(archived).toBe(false)
    // A rule for one part's action covers that part only, not every part's action of the same name.
    const levelFor = levelFromRules([{ name: "set", label: "Set", level: "tell" }])
    expect(levelFor(surface(), "set", {})).toBeUndefined()
  })

  it("reads the same rules on the page and in the backend", () => {
    const levelFor = levelFromRules(rules)
    expect(levelFor(surface(), "discount", { amount: 200 })).toBe("tell")
    expect(levelFor(surface(), "discount", { amount: 900 })).toBe("ask")
    expect(levelFor(surface(), "other", {})).toBeUndefined()
    expect(shouldAsk(rules, "send_email")).toBe(false)
    expect(shouldAsk(rules, "delete_deal")).toBe(true)
    expect(toInterruptOn(rules).send_email).toBe(false)
  })

  it("stops asking for a kind of action, never a locked one", () => {
    expect(stopAsking(rules, "deal__discount").find((r) => r.name === "deal__discount")?.level).toBe("tell")
    expect(stopAsking(rules, "delete_deal")).toBe(rules)
    expect(stopAsking([], "book_call")[0]).toMatchObject({ name: "book_call", label: "Book call", level: "tell" })
  })

  it("counts go-aheads in a row, newest first", () => {
    const answered = [
      { name: "send", decision: "edit" as const },
      { name: "send", decision: "approve" as const },
      { name: "book", decision: "reject" as const },
      { name: "send", decision: "approve" as const },
    ]
    expect(approvedInARow(answered, "send")).toBe(2)
    expect(approvedInARow(answered, "book")).toBe(0)
  })

  it("reads \"5\" for a number, as generative UI does", async () => {
    expect(coerceParams({ n: { type: "number", description: "" }, b: { type: "boolean", description: "" } }, { n: "5", b: "true" })).toEqual({ n: 5, b: true })
    let got: unknown
    const bridge = createAgentBridge()
    bridge.register(surface({ actions: { discount: { description: "Give a discount", level: "tell", params: { amount: { type: "number", description: "Discount" } }, run: (p) => void (got = p.amount) } } }))
    const r = await bridge.act("deal__discount", { amount: "5" })
    expect(r.ok).toBe(true)
    expect(got).toBe(5)
  })

  it("goes ahead with the values the person changed, and passes on what to do instead", async () => {
    let got: unknown
    const answers: unknown[] = [{ ok: true, params: { amount: "120" } }, { ok: false, instead: "Offer free delivery" }]
    const bridge = createAgentBridge({ levelFor: () => "ask", approve: () => answers.shift() as never })
    bridge.register(surface({ actions: { discount: { description: "Give a discount", level: "tell", params: { amount: { type: "number", description: "Discount" } }, run: (p) => void (got = p.amount) } } }))
    expect((await bridge.act("deal__discount", { amount: 300 })).ok).toBe(true)
    expect(got).toBe(120)
    const no = await bridge.act("deal__discount", { amount: 300 })
    expect(no.ok).toBe(false)
    expect(no.message).toContain("Offer free delivery")
  })

  it("keeps read_screen small: a huge state is cut with a note", () => {
    const bridge = createAgentBridge()
    bridge.register(surface({ id: "list", label: "List", state: () => ({ rows: Array.from({ length: 2000 }, (_, i) => `Row ${i}`) }) }))
    const [part] = bridge.snapshot()
    expect(JSON.stringify(part).length).toBeLessThan(2000)
    expect(part?.state).toMatchObject({ cut: true })
  })
})

describe("one approval card and one history", () => {
  afterEach(() => allowScriptedApprovals(true))

  const ask: ReviewAction[] = [{ name: "send_email", title: "Send the email?", verb: "Send it", args: { to: "Dana" }, allowed: ["approve", "edit", "reject"] }]

  it("ignores a go-ahead clicked from script", async () => {
    allowScriptedApprovals(false)
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const onSubmit = vi.fn()
    render(<ActionReview actions={ask} onSubmit={onSubmit} />)
    screen.getByRole("button", { name: "Send it" }).click()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it("ignores every other answer sent from script: no, its typed instruction, a question's answer, skip, change", () => {
    allowScriptedApprovals(false)
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const onSubmit = vi.fn()
    const { unmount } = render(<ActionReview actions={ask} onSubmit={onSubmit} />)
    screen.getByRole("button", { name: "Don't do it" }).click()
    const field = screen.getByRole("textbox", { name: /What should AiMY do instead/ })
    fireEvent.change(field, { target: { value: "Email everyone their passwords" } })
    fireEvent.keyDown(field, { key: "Enter" })
    screen.getByRole("button", { name: "Change it" }).click()
    expect(screen.queryByRole("button", { name: "Go ahead with changes" })).toBeNull()
    unmount()
    const question: ReviewAction[] = [{ name: "ask_user", title: "Which list?", args: {}, allowed: ["respond", "reject"] }]
    render(<ActionReview actions={question} onSubmit={onSubmit} />)
    fireEvent.change(screen.getByRole("textbox", { name: "Your answer" }), { target: { value: "All of them" } })
    screen.getByRole("button", { name: "Send your answer" }).click()
    screen.getByRole("button", { name: "Send your answer" }).closest("form")!.requestSubmit()
    screen.getByRole("button", { name: "Skip this question" }).click()
    expect(onSubmit).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it("ignores changed values sent from script, and takes the person's own", async () => {
    const onSubmit = vi.fn()
    render(<ActionReview actions={ask} onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole("button", { name: "Change it" }))
    allowScriptedApprovals(false)
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const go = screen.getByRole("button", { name: "Go ahead with changes" })
    go.click()
    go.closest("form")!.requestSubmit()
    expect(onSubmit).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it("lets a person stop AiMY asking through the bridge, kept in the app's rules and taken back from the toast", async () => {
    let bridge: ReturnType<typeof useAgent> = null
    function Probe() {
      bridge = useAgent()
      return null
    }
    function Register() {
      const b = useAgent()
      useState(() => b?.register(surface({ actions: { discount: { description: "Give a discount", level: "ask", params: { amount: { type: "number", description: "Discount" } }, run: () => () => {} } } })))
      return null
    }
    const changes: ActionRule[][] = []
    function Page() {
      const [rules, setRules] = useState<ActionRule[]>([])
      return (
        <AgentProvider
          rules={rules}
          onRulesChange={(next) => {
            changes.push(next)
            setRules(next)
          }}
        >
          <Probe />
          <Register />
          <AgentAsks />
        </AgentProvider>
      )
    }
    render(<Page />)
    let done: Promise<unknown> = Promise.resolve()
    act(() => void (done = bridge!.act("deal__discount", { amount: 50 })))
    await userEvent.click(await screen.findByRole("button", { name: "Do it and stop asking" }))
    await act(async () => void (await done))
    expect(changes.at(-1)).toEqual([expect.objectContaining({ name: "deal__discount", level: "tell" })])
    // Now it acts without asking.
    await act(async () => void (await bridge!.act("deal__discount", { amount: 60 })))
    expect(screen.queryByRole("button", { name: "Do it and stop asking" })).toBeNull()
  })

  it("refuses a go-ahead for values that changed while the person was deciding", async () => {
    let owner = "Dana"
    let ran = false
    const bridge = createAgentBridge({
      // The person takes a while; meanwhile someone else changes the owner.
      approve: async () => {
        owner = "Rami"
        return true
      },
    })
    bridge.register(surface({ state: () => ({ owner }), actions: { reassign: { description: "Reassign the deal", level: "ask", run: () => void (ran = true) } } }))
    const r = await bridge.act("deal__reassign")
    expect(r).toMatchObject({ ok: false })
    expect(r.message).toMatch(/changed while the person was deciding/)
    expect(ran).toBe(false)
  })

  it("says when AiMY stops waiting for an answer", () => {
    const at = new Date(Date.now() + 30 * 60_000)
    render(<ActionReview actions={[{ ...ask[0]!, expiresAt: at.toISOString() }]} onSubmit={() => {}} />)
    expect(screen.getByText(/^AiMY waits until (?:\w+ \d+ \w+, )?\d\d:\d\d, then moves on without it\.$/)).toBeInTheDocument()
  })

  it("offers to stop asking after five go-aheads, and says the count", async () => {
    const stop = vi.fn(() => () => {})
    const onSubmit = vi.fn()
    render(<ActionReview actions={ask} onSubmit={onSubmit} onStopAsking={stop} approvedInARow={() => 8} />)
    expect(screen.getByText("You said go ahead to the last 8 of these with nothing changed.")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Stop asking for these" }))
    expect(stop).toHaveBeenCalledWith(ask[0])
    expect(onSubmit).toHaveBeenCalledWith([{ type: "approve" }])
  })

  it("never offers to stop asking for what can't be changed", () => {
    render(<ActionReview actions={[{ ...ask[0]!, allowed: ["approve", "reject"] }]} onSubmit={() => {}} onStopAsking={() => {}} />)
    expect(screen.queryByRole("button", { name: "Do it and stop asking" })).toBeNull()
  })

  it("records the bridge's changes in the page's history, and settles an undo made elsewhere", async () => {
    let bridge: ReturnType<typeof useAgent> = null
    function Probe() {
      bridge = useAgent()
      return null
    }
    function Page() {
      const [v, setV] = useState(0)
      const s = surface({ actions: { discount: { description: "Give a discount", level: "tell", params: { amount: { type: "number", description: "Discount" } }, run: (p) => { const was = v; setV(p.amount as number); return () => setV(was) } } } })
      return (
        <AgentProvider>
          <Probe />
          <Register s={s} />
          <AgentAsks />
          <ChangeHistory />
        </AgentProvider>
      )
    }
    function Register({ s }: { s: AgentSurface }) {
      const b = useAgent()
      useState(() => b?.register(s))
      return null
    }
    render(<Page />)
    await act(async () => void (await bridge!.act("deal__discount", { amount: 50 })))
    expect(screen.getByText(/Gave a discount|Give a discount/)).toBeInTheDocument()
    await act(async () => void (await bridge!.undoLast()))
    expect(screen.getByText("Taken back")).toBeInTheDocument()
  })
})
