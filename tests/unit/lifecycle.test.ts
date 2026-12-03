import { describe, expect, it } from "vitest"
import { AG_UI_START, agUiProblems, agUiReducer, agUiResume, reviewFromAgUi, type AgUiState } from "@/registry/aimy/lib/ag-ui"
import { aiSdkApprovals, aiSdkReasoning, aiSdkSources, aiSdkText, aiSdkToolCalls, reviewFromAiSdk } from "@/registry/aimy/lib/ai-sdk"
import { endedAs, mcpAppToolState, reasoningFrom, resumeByInterrupt, reviewFromInterrupt, stepsFromToolCalls } from "@/registry/aimy/lib/agent-run"

const fold = (events: Record<string, unknown>[]): AgUiState => events.reduce(agUiReducer, AG_UI_START)

describe("one tool-call lifecycle", () => {
  it("AG-UI: a failed result fails, a run error cancels what was running, an interrupt waits", () => {
    const s = fold([
      { type: "RUN_STARTED", threadId: "t", runId: "r" },
      { type: "TOOL_CALL_START", toolCallId: "a", toolCallName: "search" },
      { type: "TOOL_CALL_END", toolCallId: "a" },
      { type: "TOOL_CALL_RESULT", toolCallId: "a", content: '{"error":"CRM timed out"}' },
      { type: "TOOL_CALL_START", toolCallId: "b", toolCallName: "send_email" },
      { type: "TOOL_CALL_ARGS", toolCallId: "b", delta: '{"to":"dana@x.co"}' },
      { type: "TOOL_CALL_END", toolCallId: "b" },
      { type: "RUN_FINISHED", outcome: { type: "interrupt", interrupts: [{ id: "i1", reason: "tool_call", toolCallId: "b", responseSchema: { properties: { approved: {}, editedArgs: {} } } }] } },
    ])
    expect(s.toolCalls.map((c) => c.state)).toEqual(["error", "awaiting-approval"])
    expect(s.toolCalls[0]!.error).toBe("CRM timed out")
    const steps = stepsFromToolCalls(s.toolCalls)
    expect(steps.map((x) => [x.state, x.result])).toEqual([["fail", "CRM timed out"], ["live", "Waiting for your answer."]])
    const failed = fold([{ type: "RUN_STARTED", threadId: "t", runId: "r" }, { type: "TOOL_CALL_START", toolCallId: "c", toolCallName: "x" }, { type: "RUN_ERROR", message: "Boom" }])
    expect(failed.toolCalls[0]!.state).toBe("cancelled")
  })

  it("AG-UI: interrupts become review cards, and every one is answered in the resume", () => {
    const s = fold([
      { type: "RUN_STARTED", threadId: "t", runId: "r" },
      { type: "TOOL_CALL_START", toolCallId: "b", toolCallName: "send_email" },
      { type: "TOOL_CALL_ARGS", toolCallId: "b", delta: '{"to":"dana@x.co"}' },
      { type: "TOOL_CALL_END", toolCallId: "b" },
      {
        type: "RUN_FINISHED",
        outcome: {
          type: "interrupt",
          interrupts: [
            { id: "i1", reason: "tool_call", toolCallId: "b", responseSchema: { properties: { editedArgs: {} } } },
            { id: "i2", reason: "input_required", message: "Which quarter?" },
            { id: "i3", reason: "confirmation", expiresAt: "2000-01-01T00:00:00Z" },
          ],
        },
      },
    ])
    const actions = reviewFromAgUi(s)
    expect(actions.map((a) => [a.interruptId, a.allowed.join(",")])).toEqual([
      ["i1", "approve,edit,reject"],
      ["i2", "respond,reject"],
    ])
    expect(actions[0]!.args).toEqual({ to: "dana@x.co" })
    const resume = agUiResume(s, [{ type: "edit", args: { to: "lina@x.co" } }, { type: "respond", message: "Q3" }], actions)
    expect(resume).toEqual([
      { interruptId: "i1", status: "resolved", payload: { approved: true, editedArgs: { to: "lina@x.co" } } },
      { interruptId: "i2", status: "resolved", payload: { answer: "Q3" } },
      { interruptId: "i3", status: "cancelled" },
    ])
    expect(agUiProblems({ type: "TOOL_CALL_START", toolCallId: "x" })).toEqual(["TOOL_CALL_START needs toolCallName."])
  })

  it("AG-UI: an answer goes as the object its responseSchema asks for, not wrapped", () => {
    const s = fold([
      { type: "RUN_STARTED", threadId: "t", runId: "r" },
      { type: "RUN_FINISHED", outcome: { type: "interrupt", interrupts: [{ id: "q", reason: "input_required", message: "Which quarter?", responseSchema: { properties: { quarter: { type: "string" } } } }] } },
    ])
    const actions = reviewFromAgUi(s)
    expect(agUiResume(s, [{ type: "respond", message: "Q3" }], actions)).toEqual([{ interruptId: "q", status: "resolved", payload: { quarter: "Q3" } }])
  })

  it("AG-UI: a deadline that passes while the person answers cancels; an interrupt with no id gets no invented one", () => {
    const soon = new Date(Date.now() + 60_000).toISOString()
    const s = fold([
      { type: "RUN_STARTED", threadId: "t", runId: "r" },
      { type: "RUN_FINISHED", outcome: { type: "interrupt", interrupts: [{ id: "i1", reason: "confirmation", expiresAt: soon }, { reason: "confirmation" }] } },
    ])
    expect(s.interrupts.map((i) => i.id)).toEqual(["i1", ""])
    const actions = reviewFromAgUi(s)
    expect(actions.map((a) => a.interruptId)).toEqual(["i1"])
    // Answered in time: resolved. Answered after the deadline: cancelled, whatever the answer.
    expect(agUiResume(s, [{ type: "approve" }], actions)).toEqual([{ interruptId: "i1", status: "resolved", payload: { approved: true } }])
    expect(agUiResume(s, [{ type: "approve" }], actions, Date.now() + 120_000)).toEqual([{ interruptId: "i1", status: "cancelled" }])
    expect(agUiProblems({ type: "RUN_FINISHED", outcome: { type: "interrupt", interrupts: [{ id: "i1" }, { reason: "confirmation" }] } })).toEqual([
      "RUN_FINISHED's interrupt 2 needs an id: without one it can't be answered.",
    ])
  })

  it("AI SDK: tool parts on the lifecycle, approvals as cards and answers, words, reasoning, sources", () => {
    const message = {
      parts: [
        { type: "reasoning", text: "Check the contract first." },
        { type: "text", text: "Here is the plan." },
        { type: "tool-search", toolCallId: "1", state: "output-available", input: { q: "Kestrel" }, output: { n: 2 } },
        { type: "tool-lookup", toolCallId: "2", state: "output-error", errorText: "Not found" },
        { type: "tool-send_email", toolCallId: "3", state: "approval-requested", input: { to: "dana@x.co" }, approval: { id: "ap1" } },
        { type: "dynamic-tool", toolName: "delete", toolCallId: "4", state: "approval-responded", approval: { id: "ap0", approved: false, reason: "Not yet" } },
        { type: "source-url", sourceId: "s1", url: "https://x.co/policy", title: "Renewals policy" },
        { type: "tool-forecast", toolCallId: "5", state: "output-available", preliminary: true, output: { partial: 1 } },
        { type: "tool-archive", toolCallId: "6", state: "approval-requested", input: {} },
      ],
    }
    expect(aiSdkText(message)).toBe("Here is the plan.")
    expect(aiSdkReasoning(message)).toBe("Check the contract first.")
    expect(aiSdkToolCalls(message).map((c) => c.state)).toEqual(["output", "error", "awaiting-approval", "denied", "running", "awaiting-approval"])
    expect(stepsFromToolCalls(aiSdkToolCalls(message)).map((s) => s.result)).toEqual([undefined, "Not found", "Waiting for your answer.", "You said no.", undefined, "Waiting for your answer."])
    // The archive call has no approval id, so its answer could never go back: no card for it.
    const actions = reviewFromAiSdk(message)
    expect(actions.map((a) => a.name)).toEqual(["send_email"])
    expect(aiSdkApprovals([{ type: "reject", message: "Wait for Lina" }], actions)).toEqual([{ id: "ap1", approved: false, reason: "Wait for Lina" }])
    expect(aiSdkSources(message)).toEqual([{ id: "s1", title: "Renewals policy", url: "https://x.co/policy" }])
    expect(endedAs("content-filter").status).toBe("refused")
    // A tool the page runs itself: its input is ready, it isn't running on the server.
    expect(aiSdkToolCalls({ parts: [{ type: "tool-pick_date", toolCallId: "9", state: "input-available", input: {} }] }, { clientTools: ["pick_date"] })[0]!.state).toBe("input-ready")
  })

  it("reads Claude's thinking and AI SDK reasoning text, and LangGraph's several interrupts by id", () => {
    expect(reasoningFrom({ content: [{ type: "thinking", thinking: "Compare the two plans." }, { type: "redacted_thinking", data: "x" }] })).toBe("Compare the two plans.")
    expect(reasoningFrom([{ type: "reasoning", text: "Short summary." }])).toBe("Short summary.")
    const interrupts = [
      { id: "a", value: { actionRequests: [{ name: "send", args: {} }] } },
      { id: "b", value: { actionRequests: [{ name: "book", args: {} }] } },
    ]
    const actions = reviewFromInterrupt(interrupts)
    expect(actions.map((x) => x.interruptId)).toEqual(["a", "b"])
    expect(resumeByInterrupt([{ type: "approve" }, { type: "reject", message: "No" }], actions)).toEqual({
      a: { decisions: [{ type: "approve" }] },
      b: { decisions: [{ type: "reject", message: "No" }] },
    })
  })

  it("MCP Apps notifications map onto the same scale", () => {
    expect(["ui/notifications/tool-input-partial", "ui/notifications/tool-input", "ui/notifications/tool-cancelled"].map((m) => mcpAppToolState(m))).toEqual(["input-streaming", "running", "cancelled"])
    expect(mcpAppToolState("ui/notifications/tool-result", { isError: true })).toBe("error")
  })
})
