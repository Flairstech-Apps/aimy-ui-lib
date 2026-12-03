import { act, render, renderHook, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { checkSource } from "@/server/doctrine-rules.mjs"
import { streamWords, useMockStream, type MockEvent } from "@/registry/aimy/lib/agent-mock"
import {
  describeRun,
  helpersFrom,
  planToTodos,
  shouldAsk,
  since,
  toInterruptOn,
  type ActionRule,
  type PlanItem,
} from "@/registry/aimy/lib/agent-run"
import { ActionAutonomy } from "@/registry/aimy/ui/action-autonomy"
import { AgentPlan } from "@/registry/aimy/ui/agent-plan"
import { AnswerOrigin } from "@/registry/aimy/ui/answer-origin"
import { AnswerVersions } from "@/registry/aimy/ui/answer-versions"
import { HelperAgents } from "@/registry/aimy/ui/helper-agents"
import { QueuedMessages, useMessageQueue } from "@/registry/aimy/ui/message-queue"
import { RunBanner, RunStatus } from "@/registry/aimy/ui/run-status"
import { ToolResults } from "@/registry/aimy/ui/tool-results"
import { a11yViolations } from "../a11y"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

afterEach(() => vi.useRealTimers())

describe("agent-run: steering, helpers, autonomy", () => {
  it("describes a run from its plan and steps, never guessing", () => {
    const plan: PlanItem[] = [
      { text: "Find the contract", status: "completed" },
      { text: "Draft the email", status: "in_progress" },
      { text: "Send it", status: "pending" },
    ]
    expect(describeRun({ plan, steps: [{ label: "Drafting the email", state: "live" }], running: true })).toBe(
      "AiMY is drafting the email. 1 of 3 steps are done, and it is on “Draft the email”."
    )
    expect(describeRun({ plan, waiting: 1, running: false })).toMatch(/^AiMY is waiting for your answer/)
    expect(describeRun({ plan, running: false })).toMatch(/stopped with 2 of 3 steps open/)
    expect(describeRun({})).toBe("AiMY isn't working on anything now.")
    expect(planToTodos(plan)[1]).toEqual({ content: "Draft the email", status: "in_progress" })
  })

  it("reads helpers from a Map or an array", () => {
    const m = new Map([
      ["a", { id: "a", name: "research_agent", status: "complete", output: "Found 3" }],
      ["b", { id: "b", name: "writer", status: "running" }],
      ["c", { id: "c", name: "pricing", status: "error" }],
    ])
    expect(helpersFrom(m).map((h) => [h.name, h.status, h.latest])).toEqual([
      ["Research agent", "done", "Found 3"],
      ["Writer", "running", undefined],
      ["Pricing", "failed", undefined],
    ])
    expect(helpersFrom(undefined)).toEqual([])
  })

  it("asks by the person's rules and builds interrupt_on", () => {
    const rules: ActionRule[] = [
      { name: "move", label: "Move a deal", level: "tell" },
      { name: "discount", label: "Offer a discount", level: "over", limit: { arg: "amount", over: 500 } },
      { name: "delete", label: "Delete", level: "tell", locked: "can't be undone" },
    ]
    expect(shouldAsk(rules, "move")).toBe(false)
    expect(shouldAsk(rules, "discount", { amount: 200 })).toBe(false)
    expect(shouldAsk(rules, "discount", { amount: 900 })).toBe(true)
    expect(shouldAsk(rules, "discount", {})).toBe(true)
    expect(shouldAsk(rules, "delete")).toBe(true)
    expect(shouldAsk(rules, "unknown")).toBe(true)
    expect(toInterruptOn(rules)).toEqual({
      move: false,
      discount: { allowed_decisions: ["approve", "edit", "reject"], limit: { arg: "amount", over: 500 } },
      delete: { allowed_decisions: ["approve", "reject"] },
    })
    expect(since(Date.now() - 125 * 60000)).toBe("2 hours")
  })
})

function SteerPlan({ onChange }: { onChange: (i: PlanItem[]) => void }) {
  const [items, setItems] = useState<PlanItem[]>([
    { text: "Read", status: "completed" },
    { text: "Group", status: "in_progress" },
    { text: "Draft", status: "pending" },
    { text: "Flag", status: "pending" },
  ])
  return (
    <AgentPlan
      items={items}
      onChange={(next) => {
        setItems(next)
        onChange(next)
      }}
    />
  )
}

describe("Steering parts", () => {
  it("moves, takes out and adds only the steps AiMY hasn't started", async () => {
    const onChange = vi.fn()
    const { container } = render(<SteerPlan onChange={onChange} />)
    expect(screen.queryByRole("button", { name: "Take out: Group" })).toBeNull()
    expect(screen.getByRole("button", { name: "Move up: Draft" })).toHaveProperty("disabled", true)
    await userEvent.click(screen.getByRole("button", { name: "Move up: Flag" }))
    expect(onChange.mock.lastCall?.[0].map((i: PlanItem) => i.text)).toEqual(["Read", "Group", "Flag", "Draft"])
    await userEvent.click(screen.getByRole("button", { name: "Take out: Draft" }))
    await userEvent.type(screen.getByLabelText("Add a step"), "Send the summary{Enter}")
    expect(onChange.mock.lastCall?.[0].map((i: PlanItem) => i.text)).toEqual(["Read", "Group", "Flag", "Send the summary"])
    expect(await a11yViolations(container)).toEqual([])
  })

  it("queues what is sent during a run and sends it, one per run, when AiMY is free", async () => {
    vi.useFakeTimers()
    const send = vi.fn()
    const { result, rerender } = renderHook(({ busy }) => useMessageQueue(busy, send), { initialProps: { busy: true } })
    act(() => {
      result.current.add("First")
      result.current.add("Second")
    })
    render(<QueuedMessages queue={result.current} />)
    expect(screen.getByText("2 messages send after this run, one at a time")).toBeTruthy()
    rerender({ busy: false })
    act(() => vi.runAllTimers())
    expect(send).toHaveBeenCalledWith("First")
    rerender({ busy: true })
    expect(result.current.items.map((m) => m.text)).toEqual(["Second"])
    rerender({ busy: false })
    act(() => vi.runAllTimers())
    expect(send).toHaveBeenLastCalledWith("Second")
  })

  it("answers what AiMY is doing, and shows a run that outlived the screen", async () => {
    render(
      <>
        <RunStatus running plan={[{ text: "Draft", status: "in_progress" }]} />
        <RunBanner state="waiting" task="Kestrel's renewal" since={Date.now() - 30 * 60000} onOpen={() => {}} />
      </>
    )
    await userEvent.click(screen.getByRole("button", { name: "What is AiMY doing?" }))
    expect(screen.getByText(/AiMY is on “Draft”/)).toBeTruthy()
    expect(screen.getByText(/needs your answer to carry on with Kestrel's renewal/)).toBeTruthy()
    expect(screen.getByText(/waiting 30 minutes/)).toBeTruthy()
    expect(screen.getByRole("button", { name: "Answer AiMY" })).toBeTruthy()
  })
})

describe("Long runs, trust, tools", () => {
  it("folds finished helpers when there are five or more", () => {
    render(
      <HelperAgents
        helpers={["A", "B", "C", "D", "E"].map((n, i) => ({ id: n, name: n, status: i < 2 ? "done" : "running", latest: `${n} says` }))}
      />
    )
    expect(screen.getByText("2 of 5 done")).toBeTruthy()
    expect(screen.queryByText("A says")).toBeNull()
    expect(screen.getByText("C says")).toBeTruthy()
  })

  it("steps through answer versions and hides with one", async () => {
    const onIndexChange = vi.fn()
    const { container, rerender } = render(<AnswerVersions count={3} index={1} onIndexChange={onIndexChange} />)
    expect(screen.getByText("2 of 3")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Later answer" }))
    expect(onIndexChange).toHaveBeenCalledWith(2)
    rerender(<AnswerVersions count={1} index={0} onIndexChange={onIndexChange} />)
    expect(container.firstChild).toBeNull()
  })

  it("labels background knowledge and an unreachable source", () => {
    render(
      <>
        <AnswerOrigin origin="knowledge" />
        <AnswerOrigin origin="unreachable" detail="the CRM" />
      </>
    )
    expect(screen.getByText(/general knowledge, not your sources/)).toBeTruthy()
    expect(screen.getByText("AiMY couldn't reach the CRM, so this part isn't from it")).toBeTruthy()
  })

  it("changes an action's autonomy and keeps locked ones asking", async () => {
    const onChange = vi.fn()
    render(
      <ActionAutonomy
        onChange={onChange}
        rules={[
          { name: "move", label: "Move a deal", level: "ask" },
          { name: "delete", label: "Delete a contact", level: "ask", locked: "can't be undone" },
        ]}
      />
    )
    expect(screen.getByText(/Always asks · can't be undone/)).toBeTruthy()
    await userEvent.click(screen.getByRole("radio", { name: "Do it, then tell me" }))
    expect(onChange.mock.lastCall?.[0][0].level).toBe("tell")
  })

  it("draws a finished call with its renderer and others as cards in words", async () => {
    render(
      <ToolResults
        calls={[
          { name: "count_tickets", callId: "a", status: "finished", output: { open: 2 } },
          { name: "crm_lookup", callId: "b", status: "error", error: "The CRM didn't answer" },
          { name: "draft_email", callId: "c", status: "running", input: { to: "Dana" } },
        ]}
        renderers={{ count_tickets: (c) => <p>{(c.output as { open: number }).open} open tickets</p> }}
      />
    )
    expect(screen.getByText("2 open tickets")).toBeTruthy()
    expect(screen.getByText("The CRM didn't answer")).toBeTruthy()
    expect(screen.queryByText(/"to"/)).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: /Draft email/ }))
    expect(screen.getByText(/"to": "Dana"/)).toBeTruthy()
  })
})

describe("useMockStream", () => {
  it("plays a script shaped like useStream, waits at an interrupt and resumes from the answer", () => {
    vi.useFakeTimers()
    const script: MockEvent[] = [
      { todos: [{ content: "Look", status: "in_progress" }] },
      ...streamWords("Thinking. ", 10, "reasoning"),
      { tool: { id: "t", name: "look", status: "running" } },
      { tool: { id: "t", name: "look", status: "finished", output: 1 } },
      { interrupt: { actionRequests: [{ name: "send", args: {} }] }, then: (r) => [...streamWords(`Got ${JSON.stringify(r)}`), { end: "stop" }] },
    ]
    const { result } = renderHook(() => useMockStream(script))
    act(() => result.current.submit({ messages: [{ type: "human", content: "Go" }] }))
    expect(result.current.isLoading).toBe(true)
    act(() => vi.advanceTimersByTime(5000))
    expect(result.current.values.todos[0]?.content).toBe("Look")
    expect(result.current.toolCalls).toHaveLength(1)
    expect(result.current.toolCalls[0]?.status).toBe("finished")
    expect(result.current.interrupt).toBeTruthy()
    expect(result.current.isLoading).toBe(false)
    const ai = result.current.messages.at(-1)!
    expect(ai.contentBlocks[0]).toEqual({ type: "reasoning", reasoning: "Thinking. " })
    act(() => result.current.submit(null, { command: { resume: "yes" } }))
    act(() => vi.advanceTimersByTime(5000))
    const done = result.current.messages.at(-1)!
    expect(done.content).toBe('Got "yes"')
    expect(done.response_metadata?.normalized_finish_reason).toBe("stop")
    expect(result.current.isLoading).toBe(false)
  })
})

describe("ActionReview keeps its record", () => {
  it("stays as the record when the interrupt clears, and a new interrupt starts afresh", async () => {
    const { ActionReview } = await import("@/registry/aimy/ui/action-review")
    const ask = [{ name: "send_email", title: "Send it?", verb: "Send it", args: { to: "a" }, allowed: ["approve" as const, "reject" as const] }]
    const { rerender } = render(<ActionReview actions={ask} onSubmit={() => {}} />)
    await userEvent.click(screen.getByRole("button", { name: "Send it" }))
    rerender(<ActionReview actions={[]} onSubmit={() => {}} />)
    expect(screen.getByText("You let AiMY send it")).toBeTruthy()
    rerender(<ActionReview actions={ask} onSubmit={() => {}} />)
    expect(screen.getByRole("button", { name: "Send it" })).toBeTruthy()
  })
})

describe("check_code", () => {
  it("finds pattern breaks, skips comments, and honours a marked exception", () => {
    const found = checkSource(
      [
        '<div className="p-7 text-ink/60" />',
        "// transition-all is named in a comment",
        '<i style={{ color: "#fff" }} /> // aimy-allow raw-colour: the brand mark',
        '<span className="duration-300" />',
      ].join("\n"),
      "App.tsx"
    )
    // In reading order: line, then column.
    expect(found.map((p: { line: number; rule: string }) => `${p.line}:${p.rule}`)).toEqual([
      "1:off-scale-space",
      "1:muted-text",
      "4:raw-motion",
    ])
  })
})
