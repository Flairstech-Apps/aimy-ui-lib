import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import {
  endedAs,
  planFromTodos,
  reasoningFrom,
  refusalFrom,
  reviewFromInterrupt,
  stepsFromToolCalls,
  textFrom,
  toResume,
  type ReviewAction,
} from "@/registry/aimy/lib/agent-run"
import { ActionReview } from "@/registry/aimy/ui/action-review"
import { AgentPlan } from "@/registry/aimy/ui/agent-plan"
import { Message } from "@/registry/aimy/ui/message"
import { Reasoning } from "@/registry/aimy/ui/reasoning"
import { a11yViolations } from "../a11y"

// Radix's checkbox measures itself; jsdom has no ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("agent-run adapters", () => {
  it("reads write_todos and drops empty or malformed items", () => {
    expect(
      planFromTodos([
        { content: "Check the inputs", status: "completed" },
        { content: "  ", status: "pending" },
        { content: "Calculate", status: "in_progress" },
        { content: "Verify", status: "weird" },
        null,
      ])
    ).toEqual([
      { text: "Check the inputs", status: "completed" },
      { text: "Calculate", status: "in_progress" },
      { text: "Verify", status: "pending" },
    ])
    expect(planFromTodos(undefined)).toEqual([])
  })

  it("turns tool calls into steps that change in place and are never blank", () => {
    const steps = stepsFromToolCalls([
      { name: "search_contacts", callId: "a", status: "running" },
      { name: "sendEmail", callId: "b", status: "finished" },
      { name: "crm_lookup", callId: "c", status: "error", error: new Error("The CRM didn't answer") },
    ])
    expect(steps.map((s) => [s.id, s.label, s.state, s.result])).toEqual([
      ["a", "Search contacts", "live", undefined],
      ["b", "Send email", "done", undefined],
      ["c", "CRM lookup", "fail", "The CRM didn't answer"],
    ])
    expect(stepsFromToolCalls([{ name: "x", status: "finished" }], () => null)).toEqual([])
  })

  it("reads a review in camelCase or snake_case and resumes in the same order", () => {
    const camel = reviewFromInterrupt({
      value: {
        actionRequests: [{ name: "send_email", args: { to: "a@b.c" }, description: "Draft ready" }],
        reviewConfigs: [{ actionName: "send_email", allowedDecisions: ["approve", "reject"] }],
      },
    })
    expect(camel).toEqual([
      { name: "send_email", args: { to: "a@b.c" }, description: "Draft ready", allowed: ["approve", "reject"] },
    ])
    const snake = reviewFromInterrupt({
      action_requests: [{ name: "a", args: {} }, { name: "b", args: {} }],
      review_configs: [{ action_name: "b", allowed_decisions: ["respond"] }],
    })
    expect(snake.map((a) => a.allowed)).toEqual([["approve", "edit", "reject", "respond"], ["respond"]])
    expect(reviewFromInterrupt({ question: "Which day?" })).toEqual([])

    const actions = [...snake]
    expect(
      toResume([{ type: "edit", args: { x: 1 } }, { type: "respond", message: "Friday" }], actions, { case: "snake" })
    ).toEqual({
      decisions: [
        { type: "edit", edited_action: { name: "a", args: { x: 1 } } },
        { type: "respond", message: "Friday" },
      ],
    })
    expect(toResume([{ type: "approve" }, { type: "reject" }], actions).decisions).toEqual([
      { type: "approve" },
      { type: "reject", message: "" },
    ])
  })

  it("reads text, reasoning summaries and refusals from content blocks", () => {
    const blocks = [
      { type: "reasoning", reasoning: "First I look." },
      { type: "reasoning", reasoning: "   " },
      { type: "reasoning", summary: [{ type: "summary_text", text: "Then I check." }] },
      { type: "text", text: "Hello " },
      { type: "text", text: "Dana." },
    ]
    expect(reasoningFrom({ contentBlocks: blocks })).toBe("First I look.\n\nThen I check.")
    expect(textFrom(blocks)).toBe("Hello Dana.")
    expect(refusalFrom(blocks)).toBeUndefined()
    expect(refusalFrom([{ type: "refusal", refusal: "" }])).toBe("")
    expect(endedAs("length").status).toBe("cut")
    expect(endedAs("refusal").status).toBe("refused")
    expect(endedAs("stop").status).toBe("done")
  })
})

describe("AgentPlan", () => {
  it("says how far it is, keeps blocked items open with their reason, and draws nothing when empty", async () => {
    const { container, rerender } = render(
      <AgentPlan
        items={[
          { text: "Find the contract", status: "completed" },
          { text: "Draft the email", status: "in_progress" },
          { text: "Send it", status: "pending", note: "Waiting for you" },
        ]}
      />
    )
    expect(screen.getByText("1 of 3 done")).toBeTruthy()
    expect(screen.getByText("Waiting for you")).toBeTruthy()
    expect(screen.getByText(/, in progress/)).toBeTruthy()
    expect(await a11yViolations(container)).toEqual([])
    rerender(<AgentPlan items={[]} planning />)
    expect(screen.getByText("Making a plan")).toBeTruthy()
    rerender(<AgentPlan items={[]} />)
    expect(container.querySelector("[data-slot=agent-plan]")).toBeNull()
  })
})

const EMAIL: ReviewAction = {
  name: "send_email",
  title: "Send the renewal email to Dana?",
  verb: "Send the email",
  args: { to: "dana@kestrel.example", copies: 2, urgent: false },
  allowed: ["approve", "edit", "reject"],
}

describe("ActionReview", () => {
  it("goes ahead in one click with the action's own verb", async () => {
    const onSubmit = vi.fn()
    const { container } = render(<ActionReview actions={[EMAIL]} onSubmit={onSubmit} />)
    expect(await a11yViolations(container)).toEqual([])
    await userEvent.click(screen.getByRole("button", { name: "Send the email" }))
    expect(onSubmit).toHaveBeenCalledWith([{ type: "approve" }])
    expect(screen.getByText("You let AiMY send the email")).toBeTruthy()
  })

  it("says no with what to do instead", async () => {
    const onSubmit = vi.fn()
    render(<ActionReview actions={[EMAIL]} onSubmit={onSubmit} />)
    await userEvent.type(screen.getByLabelText(/What should AiMY do instead/), "Wait until Monday")
    await userEvent.click(screen.getByRole("button", { name: "Don't do it" }))
    expect(onSubmit).toHaveBeenCalledWith([{ type: "reject", message: "Wait until Monday" }])
  })

  it("changes the values, checking numbers before they are sent", async () => {
    const onSubmit = vi.fn()
    render(<ActionReview actions={[EMAIL]} onSubmit={onSubmit} />)
    await userEvent.click(screen.getByRole("button", { name: "Change it" }))
    const copies = screen.getByLabelText("Copies")
    await userEvent.clear(copies)
    await userEvent.type(copies, "two")
    await userEvent.click(screen.getByRole("button", { name: "Go ahead with changes" }))
    expect(screen.getByText("Enter a number.")).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
    await userEvent.clear(copies)
    await userEvent.type(copies, "3")
    await userEvent.click(screen.getByRole("button", { name: "Go ahead with changes" }))
    expect(onSubmit).toHaveBeenCalledWith([{ type: "edit", args: { to: "dana@kestrel.example", copies: 3, urgent: false } }])
  })

  it("sends a batch together once every card is answered, and answers can change until then", async () => {
    const onSubmit = vi.fn()
    const ask: ReviewAction = { name: "ask_user", title: "Which day suits you?", args: {}, allowed: ["respond", "reject"] }
    render(<ActionReview actions={[{ ...EMAIL, allowed: ["approve", "reject"] }, ask]} onSubmit={onSubmit} />)
    expect(screen.queryByRole("button", { name: "Change it" })).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Send the email" }))
    expect(onSubmit).not.toHaveBeenCalled()
    // The page's live region says the same words a frame later, so look only at the visible ones.
    expect(screen.getByText("1 of 2 answered", { ignore: "[data-slot=announcer]" })).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Change your answer" }))
    await userEvent.click(screen.getByRole("button", { name: "Don't do it" }))
    await userEvent.type(screen.getByLabelText("Your answer"), "Friday")
    await userEvent.click(screen.getByRole("button", { name: "Send your answer" }))
    expect(onSubmit).toHaveBeenCalledWith([{ type: "reject" }, { type: "respond", message: "Friday" }])
    expect(screen.queryByRole("button", { name: "Change your answer" })).toBeNull()
  })
})

describe("Reasoning summary and Message endings", () => {
  it("folds the summary, shows the newest sentence while it streams, and draws nothing when empty", () => {
    const { rerender, container } = render(<Reasoning text="I look first. Then I check the" streaming />)
    expect(screen.getByText("Thinking it through")).toBeTruthy()
    expect(screen.getByText("Then I check the")).toBeTruthy()
    rerender(<Reasoning text="I look first. Then I check." />)
    expect(screen.getByText("How AiMY thought it through")).toBeTruthy()
    expect(screen.getByRole("button").getAttribute("aria-expanded")).toBe("false")
    rerender(<Reasoning text="  " />)
    expect(container.querySelector("[data-slot=reasoning]")).toBeNull()
  })

  it("says a cut answer ran out of room and a refusal plainly, and shows the run above the words", () => {
    render(
      <>
        <Message speaker="aimy" status="cut" before={<p>The plan</p>}>
          Half an answer
        </Message>
        <Message speaker="aimy" status="refused" />
      </>
    )
    expect(screen.getByText("The plan")).toBeTruthy()
    expect(screen.getByText(/ran out of room/)).toBeTruthy()
    expect(screen.getByText(/can't help with this one/)).toBeTruthy()
  })
})
