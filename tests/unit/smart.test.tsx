import { act, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { loadTasks, scoreTask } from "@/scripts/agent-bench.mjs"
import { a2uiAction, a2uiCatalog, applyA2ui, surfaceToUi, type A2uiSurfaces } from "@/registry/aimy/lib/a2ui"
import { AG_UI_START, agUiAnswer, agUiReducer, applyJsonPatch } from "@/registry/aimy/lib/ag-ui"
import { createAgentBridge } from "@/registry/aimy/lib/behaviors-agent"
import { ariaKeyshortcuts, formatShortcut, matchesShortcut } from "@/registry/aimy/lib/shortcuts"
import { fuzzyScore, matchRanges } from "@/registry/aimy/lib/text-match"
import { createChangeHistory } from "@/registry/aimy/ui/change-history"
import { ChoiceSlider } from "@/registry/aimy/ui/choice-slider"
import { diffLines } from "@/registry/aimy/ui/code-diff"
import { Composer } from "@/registry/aimy/ui/composer"
import { ContextMeter } from "@/registry/aimy/ui/context-meter"
import { AIMY_UI } from "@/registry/aimy/ui/generative-ui"
import { OptionList } from "@/registry/aimy/ui/option-list"
import { QuestionFlow } from "@/registry/aimy/ui/question-flow"
import { parseStack } from "@/registry/aimy/ui/stack-trace"
import { StagedBar, StagedNote, StagingProvider, useStaged, useStaging } from "@/registry/aimy/ui/staged-changes"
import { TestResults } from "@/registry/aimy/ui/test-results"
import { a11yViolations } from "../a11y"

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe("A2UI", () => {
  it("exports the catalogue as an A2UI catalog", () => {
    const c = a2uiCatalog(AIMY_UI)
    const widget = c.components.Widget as { required: string[]; properties: Record<string, unknown> }
    expect(widget.required).toEqual(expect.arrayContaining(["id", "component", "title"]))
    expect(widget.properties.children).toBeTruthy()
    expect(c.instructions).toMatch(/^Use only these components: Stack, Columns, Widget/)
  })

  it("folds messages into a surface, resolves bindings, and writes actions back", () => {
    let s: A2uiSurfaces = {}
    s = applyA2ui(s, { version: "1.0", createSurface: { surfaceId: "x", catalogId: "c", sendDataModel: true } })
    s = applyA2ui(s, { updateDataModel: { surfaceId: "x", path: "/who", value: "Dana" } })
    s = applyA2ui(s, {
      updateComponents: {
        surfaceId: "x",
        components: [
          { id: "root", component: "Stack", children: ["t", "missing", "root"] },
          { id: "t", component: { Heading: { text: { path: "/who" } } } },
        ],
      },
    })
    expect(surfaceToUi(s.x)).toEqual({ type: "Stack", props: {}, children: [{ type: "Heading", props: { text: "Dana" }, bind: { text: "/who" } }] })
    expect(a2uiAction(s.x!, "go", { a: 1 }).action).toMatchObject({ name: "go", surfaceId: "x", context: { a: 1 }, dataModel: { who: "Dana" } })
    expect(applyA2ui(s, { deleteSurface: { surfaceId: "x" } })).toEqual({})
  })
})

describe("AG-UI", () => {
  it("folds a run: text, reasoning, tool args, state patches, interrupts", () => {
    const events = [
      { type: "RUN_STARTED", threadId: "t", runId: "r" },
      { type: "STATE_SNAPSHOT", snapshot: { todos: [{ content: "A", status: "in_progress" }] } },
      { type: "THINKING_TEXT_MESSAGE_CONTENT", messageId: "rs", delta: "Hmm. " },
      { type: "ToolCallStart", toolCallId: "c", toolCallName: "look" },
      { type: "TOOL_CALL_ARGS", toolCallId: "c", delta: '{"q":' },
      { type: "TOOL_CALL_ARGS", toolCallId: "c", delta: '"x"}' },
      { type: "TOOL_CALL_END", toolCallId: "c" },
      { type: "TOOL_CALL_RESULT", toolCallId: "c", messageId: "m0", content: '{"n":2}' },
      { type: "STATE_DELTA", delta: [{ op: "replace", path: "/todos/0/status", value: "completed" }] },
      { type: "TEXT_MESSAGE_START", messageId: "m", role: "assistant" },
      { type: "TEXT_MESSAGE_CONTENT", messageId: "m", delta: "Two." },
      { type: "RUN_FINISHED", outcome: { type: "interrupt", interrupts: [{ id: "i1" }] } },
    ]
    const s = events.reduce(agUiReducer, AG_UI_START)
    expect(s.status).toBe("interrupted")
    // An interrupt with no reason reads as a confirmation (AG-UI 1.0 requires one).
    expect(s.interrupts).toEqual([{ id: "i1", reason: "confirmation" }])
    expect(s.toolCalls[0]).toMatchObject({ name: "look", status: "finished", input: { q: "x" }, output: { n: 2 } })
    expect((s.state.todos as { status: string }[])[0]!.status).toBe("completed")
    expect(agUiAnswer(s)).toEqual({ text: "Two.", reasoning: "Hmm." })
    expect(applyJsonPatch({ a: [1, 2] }, [{ op: "add", path: "/a/-", value: 3 }, { op: "remove", path: "/a/0" }])).toEqual({ a: [2, 3] })
  })
})

describe("Agent bridge: the person's edits and beforeAct", () => {
  const surface = (run = vi.fn()) => ({
    id: "stage",
    kind: "select",
    label: "Stage",
    state: () => "Proposal",
    actions: { choose: { description: "Choose a stage", params: { value: { type: "string" as const, description: "The stage" } }, run } },
  })
  it("asks before changing a part the person just changed, and shows the edit on the screen", async () => {
    const run = vi.fn()
    const bridge = createAgentBridge()
    bridge.register(surface(run))
    bridge.noteEdit({ surface: "stage", field: "value", from: "Proposal", to: "Discovery" })
    expect(bridge.snapshot()[0]).toMatchObject({ changedByPerson: [{ field: "value", to: "Discovery" }] })
    const r = await bridge.act("stage__choose", { value: "Negotiation" })
    expect(r.ok).toBe(false)
    expect(run).not.toHaveBeenCalled()
  })
  it("cancels a change with beforeAct's sentence", async () => {
    const run = vi.fn()
    const bridge = createAgentBridge({ beforeAct: () => "This deal is locked by Finance." })
    bridge.register(surface(run))
    expect(await bridge.act("stage__choose", { value: "Won" })).toEqual({ ok: false, message: "This deal is locked by Finance." })
    expect(run).not.toHaveBeenCalled()
  })
})

function Form() {
  const [v, setV] = useState("Proposal")
  const f = useStaged("stage", { label: "Stage", value: v, onChange: (x) => setV(String(x)) })
  const { stage } = useStaging()
  return (
    <>
      <StagedBar />
      <label>
        Stage
        <input value={String(f.value)} onChange={(e) => f.set(e.target.value)} />
      </label>
      <StagedNote field={f} />
      <button onClick={() => stage([{ id: "stage", value: "Negotiation" }])}>Suggest</button>
    </>
  )
}

describe("Staged changes and history", () => {
  it("puts AiMY's value on the field, then keeps it or puts back what was there", async () => {
    render(
      <StagingProvider>
        <Form />
      </StagingProvider>
    )
    await userEvent.click(screen.getByRole("button", { name: "Suggest" }))
    expect(screen.getByLabelText("Stage")).toHaveProperty("value", "Negotiation")
    expect(screen.getByText("AiMY filled 1 field. Check it, then keep or put back.")).toBeTruthy()
    expect(screen.getByText("Proposal")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Put back" }))
    expect(screen.getByLabelText("Stage")).toHaveProperty("value", "Proposal")
    expect(screen.queryByText(/AiMY filled/)).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Suggest" }))
    await userEvent.type(screen.getByLabelText("Stage"), "!")
    expect(screen.queryByText(/AiMY changed this/)).toBeNull()
  })

  it("takes back only AiMY's changes", async () => {
    const h = createChangeHistory()
    const undone: string[] = []
    h.record({ by: "person", label: "mine", undo: () => void undone.push("mine") })
    h.record({ by: "aimy", label: "a", undo: () => void undone.push("a") })
    h.record({ by: "aimy", label: "b", undo: () => void undone.push("b") })
    expect(await h.undoAll("aimy")).toBe(2)
    expect(undone).toEqual(["b", "a"])
    expect(h.list().find((c) => c.label === "mine")?.undone).toBeFalsy()
  })
})

describe("Asking the person", () => {
  it("sends a single choice in one press and keeps the record", async () => {
    const onPick = vi.fn()
    const { container } = render(<OptionList question="Which?" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} onPick={onPick} />)
    expect(await a11yViolations(container)).toEqual([])
    await userEvent.click(screen.getByRole("button", { name: "B" }))
    expect(onPick).toHaveBeenCalledWith(["b"])
    expect(screen.getByText("You picked B")).toBeTruthy()
  })

  it("follows the branch an answer leads to and sends only that route's answers", async () => {
    const onSubmit = vi.fn()
    render(
      <QuestionFlow
        onSubmit={onSubmit}
        questions={[
          { id: "who", question: "Who?", options: [{ value: "dana", label: "Dana" }, { value: "team", label: "Team" }], next: (a) => (a.who === "team" ? "cc" : "note") },
          { id: "cc", question: "Copy?", kind: "choices", options: [{ value: "legal", label: "Legal" }] },
          { id: "note", question: "Note?", kind: "text", optional: true },
        ]}
      />
    )
    await userEvent.click(screen.getByRole("button", { name: "Dana" }))
    expect(screen.getByText("Note?")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Skip this one" }))
    expect(onSubmit).toHaveBeenCalledWith({ who: "dana", note: "" })
    expect(screen.getByText("Skipped")).toBeTruthy()
  })

  it("says what a number means and sends it named", async () => {
    const onPick = vi.fn()
    render(<ChoiceSlider label="Discount" min={0} max={30} step={5} defaultValue={10} unit="%" means={(v) => `£${v * 10} off`} onPick={onPick} />)
    fireEvent.change(screen.getByLabelText("Discount"), { target: { value: "15" } })
    expect(screen.getByText("£150 off")).toBeTruthy()
    await userEvent.click(screen.getByRole("button", { name: "Use 15%" }))
    expect(onPick).toHaveBeenCalledWith(15)
  })

  it("says what a nearly full conversation means and offers the way out", () => {
    render(<ContextMeter used={170} limit={200} onSummarise={() => {}} />)
    expect(screen.getByText(/will soon start losing track/)).toBeTruthy()
    expect(screen.getByRole("button", { name: "Summarise and carry on" })).toBeTruthy()
  })
})

describe("Developer output", () => {
  it("diffs lines, summarises tests and reads stacks", () => {
    expect(diffLines("a\nb\nc", "a\nB\nc\nd").map((l) => `${l.kind}:${l.text}`)).toEqual(["same:a", "del:b", "add:B", "same:c", "add:d"])
    render(<TestResults suites={[{ name: "s", tests: [{ name: "x", status: "failed", message: "boom" }, { name: "y", status: "passed" }] }]} />)
    expect(screen.getByRole("status").textContent).toBe("1 failed, 1 passed. Fix the failure below first.")
    expect(screen.getByText("boom")).toBeTruthy()
    const frames = parseStack("Error: x\n    at run (src/a.ts:3:4)\n    at x (node_modules/r/i.js:1:1)\nfoo@src/b.ts:5:6")
    expect(frames.map((f) => [f.fn, f.file, f.line, f.library])).toEqual([
      ["run", "src/a.ts", 3, false],
      ["x", "node_modules/r/i.js", 1, true],
      ["foo", "src/b.ts", 5, false],
    ])
  })
})

describe("Search, shortcuts, composer history", () => {
  it("forgives typing and marks what matched", () => {
    expect(fuzzyScore("kstrl", "Kestrel Logistics")).toBeGreaterThan(0)
    expect(fuzzyScore("zzz", "Kestrel")).toBe(0)
    expect(fuzzyScore("kes", "Kestrel")).toBeGreaterThan(fuzzyScore("kes", "Mike's Steel"))
    expect(matchRanges("rel", "Kestrel")).toEqual([[4, 7]])
  })

  it("writes shortcuts for each platform", () => {
    expect(formatShortcut("mod+k", true)).toBe("⌘K")
    expect(formatShortcut("mod+shift+k", false)).toBe("Ctrl Shift K")
    expect(ariaKeyshortcuts("mod+k", false)).toBe("Control+K")
    expect(matchesShortcut({ key: "k", ctrlKey: true, metaKey: false, altKey: false, shiftKey: false }, "mod+k", false)).toBe(true)
    expect(matchesShortcut({ key: "k", ctrlKey: false, metaKey: true, altKey: false, shiftKey: false }, "mod+k", false)).toBe(false)
  })

  it("brings back earlier questions with the arrow keys", async () => {
    render(<Composer variant="canvas" onSubmit={() => {}} history={["first", "second"]} dictate={false} label="Ask" />)
    const box = screen.getByLabelText("Ask") as HTMLTextAreaElement
    await userEvent.type(box, "draft")
    act(() => box.setSelectionRange(0, 0))
    fireEvent.keyDown(box, { key: "ArrowUp" })
    expect(box.value).toBe("second")
    act(() => box.setSelectionRange(0, 0))
    fireEvent.keyDown(box, { key: "ArrowUp" })
    expect(box.value).toBe("first")
    act(() => box.setSelectionRange(box.value.length, box.value.length))
    fireEvent.keyDown(box, { key: "ArrowDown" })
    act(() => box.setSelectionRange(box.value.length, box.value.length))
    fireEvent.keyDown(box, { key: "ArrowDown" })
    expect(box.value).toBe("draft")
  })
})

describe("Agent benchmark", () => {
  it("scores every reference answer 100 and a missing one 0", () => {
    const tasks = loadTasks()
    expect(tasks.length).toBeGreaterThanOrEqual(5)
    for (const t of tasks) expect(scoreTask(t, path.resolve("bench/agent/reference", t.id!)).score).toBe(100)
    expect(scoreTask(tasks[0]!, path.resolve("bench/agent/nowhere")).score).toBe(0)
  })

  it("gives a stub that imports the right parts and draws nothing at most half", () => {
    const task = loadTasks().find((t) => t.id === "approve-email")!
    const dir = mkdtempSync(path.join(tmpdir(), "aimy-stub-"))
    writeFileSync(
      path.join(dir, "Screen.tsx"),
      'import { ActionReview } from "@/components/action-review"\nimport { AgentPlan } from "@/components/agent-plan"\nimport { Message } from "@/components/message"\nexport default function Screen() { void ActionReview; void AgentPlan; void Message; return null }\n'
    )
    const r = scoreTask(task, dir, { typeErrs: [], drawn: { rendered: false, error: "It drew nothing.", axe: [] } })
    expect(r.score).toBeLessThanOrEqual(50)
    expect(r.notes.join(" ")).toMatch(/Didn't use on the screen: Message, ActionReview, AgentPlan/)
  })
})
