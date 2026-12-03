"use client"

import { useCallback, useReducer } from "react"
import type { ToolCallLike } from "./agent-run"

// AG-UI (CopilotKit's open agent-to-app protocol; Google ADK, LangGraph,
// Mastra and others speak it) folded into the shapes the AI parts read. Feed
// every event, in order, to useAgUiRun's apply (or agUiReducer); the state has
// the messages, the reasoning, tool calls that change in place, the agent's
// shared state (its plan lives there), steps, helper agents, interrupts, and
// how the run ended. Event names are read in SCREAMING_SNAKE or PascalCase;
// the old THINKING_* names are read as REASONING_*. A2UI surfaces arrive as
// CUSTOM events: pass them to useA2ui.
//
//   const run = useAgUiRun()
//   agent.subscribe({ onEvent: ({ event }) => run.apply(event) })   // @ag-ui/client's AgentSubscriber
//   <AgentPlan items={planFromTodos(run.state.state.todos)} planning={run.state.status === "running"} />
//   <ToolResults calls={run.state.toolCalls} />

export type AgUiMessage = { id: string; role: string; text: string }
export type AgUiHelper = { id: string; name: string; task?: string; status: "running" | "done" | "failed"; latest?: string }

export type AgUiState = {
  threadId?: string
  runId?: string
  status: "idle" | "running" | "done" | "interrupted" | "failed"
  messages: AgUiMessage[]
  /** Reasoning text by message id: the provider's summary, never encrypted values. */
  reasoning: Record<string, string>
  toolCalls: (ToolCallLike & { callId: string; argsText: string; parentMessageId?: string })[]
  /** The agent's shared state (STATE_SNAPSHOT, STATE_DELTA): a plan is usually state.todos. */
  state: Record<string, unknown>
  /** ACTIVITY_SNAPSHOT/DELTA content by message id, with its type ("PLAN", "SEARCH"). */
  activities: Record<string, { type: string; content: Record<string, unknown> }>
  steps: { name: string; done: boolean }[]
  helpers: AgUiHelper[]
  /** Open interrupts from RUN_FINISHED's outcome; answer them by starting a run with resume. */
  interrupts: unknown[]
  error?: string
  /** CUSTOM events, newest last (A2UI messages travel here). */
  custom: { name: string; value: unknown }[]
}

export const AG_UI_START: AgUiState = {
  status: "idle",
  messages: [],
  reasoning: {},
  toolCalls: [],
  state: {},
  activities: {},
  steps: [],
  helpers: [],
  interrupts: [],
  custom: [],
}

type Ev = Record<string, unknown> & { type?: unknown }

/** RUN_STARTED, RunStarted and runStarted all read as RUN_STARTED; THINKING_* reads as REASONING_*. */
export const agUiType = (t: unknown) =>
  String(t ?? "")
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toUpperCase()
    .replace(/^THINKING_TEXT_MESSAGE_/, "REASONING_MESSAGE_")
    .replace(/^THINKING_/, "REASONING_")

/** RFC 6902 JSON Patch (add, replace, remove, move, copy, test), applied to a copy. */
export function applyJsonPatch<T>(doc: T, patch: unknown): T {
  if (!Array.isArray(patch)) return doc
  let root: unknown = structuredClone(doc)
  const keysOf = (p: string) => p.replace(/^\//, "").split("/").filter((_, i, a) => !(a.length === 1 && a[0] === "")).map((k) => k.replace(/~1/g, "/").replace(/~0/g, "~"))
  const parentOf = (p: string): [Record<string, unknown> | unknown[] | undefined, string] => {
    const ks = keysOf(p)
    let cur: unknown = root
    for (const k of ks.slice(0, -1)) cur = Array.isArray(cur) ? cur[Number(k)] : (cur as Record<string, unknown> | undefined)?.[k]
    return [cur as Record<string, unknown> | unknown[] | undefined, ks.at(-1) ?? ""]
  }
  const get = (p: string) => keysOf(p).reduce<unknown>((c, k) => (Array.isArray(c) ? c[Number(k)] : (c as Record<string, unknown> | undefined)?.[k]), root)
  const put = (p: string, v: unknown, insert: boolean) => {
    if (keysOf(p).length === 0) return void (root = v)
    const [parent, k] = parentOf(p)
    if (Array.isArray(parent)) {
      const i = k === "-" ? parent.length : Number(k)
      if (insert) parent.splice(i, 0, v)
      else parent[i] = v
    } else if (parent) parent[k] = v
  }
  const del = (p: string) => {
    const [parent, k] = parentOf(p)
    if (Array.isArray(parent)) parent.splice(Number(k), 1)
    else if (parent) delete parent[k]
  }
  for (const op of patch as { op: string; path: string; value?: unknown; from?: string }[]) {
    if (!op || typeof op.path !== "string") continue
    if (op.op === "add") put(op.path, op.value, true)
    else if (op.op === "replace") put(op.path, op.value, false)
    else if (op.op === "remove") del(op.path)
    else if ((op.op === "move" || op.op === "copy") && typeof op.from === "string") {
      const v = structuredClone(get(op.from))
      if (op.op === "move") del(op.from)
      put(op.path, v, true)
    }
  }
  return root as T
}

const str = (v: unknown) => (typeof v === "string" ? v : "")

export function agUiReducer(s: AgUiState, e: Ev): AgUiState {
  const type = agUiType(e.type)
  const msgId = str(e.messageId)
  switch (type) {
    case "RUN_STARTED":
      return { ...s, status: "running", threadId: str(e.threadId) || s.threadId, runId: str(e.runId), error: undefined, interrupts: [] }
    case "RUN_FINISHED": {
      const outcome = e.outcome as { type?: string; interrupts?: unknown[] } | undefined
      if (outcome?.type === "interrupt") return { ...s, status: "interrupted", interrupts: outcome.interrupts ?? [] }
      return { ...s, status: "done", interrupts: [] }
    }
    case "RUN_ERROR":
      return { ...s, status: "failed", error: str(e.message) || "The agent stopped with an error." }
    case "STEP_STARTED":
      return { ...s, steps: [...s.steps, { name: str(e.stepName), done: false }] }
    case "STEP_FINISHED": {
      // The newest open step of that name (no findLastIndex: apps may target ES2022).
      let i = -1
      s.steps.forEach((x, j) => {
        if (x.name === str(e.stepName) && !x.done) i = j
      })
      return i < 0 ? s : { ...s, steps: s.steps.map((x, j) => (j === i ? { ...x, done: true } : x)) }
    }
    case "TEXT_MESSAGE_START":
      return s.messages.some((m) => m.id === msgId) ? s : { ...s, messages: [...s.messages, { id: msgId, role: str(e.role) || "assistant", text: "" }] }
    case "TEXT_MESSAGE_CONTENT":
    case "TEXT_MESSAGE_CHUNK": {
      const id = msgId || s.messages.at(-1)?.id || "m"
      const has = s.messages.some((m) => m.id === id)
      const delta = str(e.delta)
      return {
        ...s,
        messages: has
          ? s.messages.map((m) => (m.id === id ? { ...m, text: m.text + delta } : m))
          : [...s.messages, { id, role: str(e.role) || "assistant", text: delta }],
      }
    }
    case "REASONING_MESSAGE_CONTENT":
    case "REASONING_MESSAGE_CHUNK": {
      const id = msgId || "reasoning"
      return { ...s, reasoning: { ...s.reasoning, [id]: (s.reasoning[id] ?? "") + str(e.delta) } }
    }
    case "TOOL_CALL_START":
    case "TOOL_CALL_CHUNK": {
      const id = str(e.toolCallId)
      const at = s.toolCalls.findIndex((c) => c.callId === id)
      if (at >= 0) {
        if (type === "TOOL_CALL_START") return s
        return { ...s, toolCalls: s.toolCalls.map((c, i) => (i === at ? { ...c, argsText: c.argsText + str(e.delta) } : c)) }
      }
      return {
        ...s,
        toolCalls: [
          ...s.toolCalls,
          { callId: id, id, name: str(e.toolCallName), status: "running", argsText: str(e.delta), ...(e.parentMessageId ? { parentMessageId: str(e.parentMessageId) } : {}) },
        ],
      }
    }
    case "TOOL_CALL_ARGS":
      return { ...s, toolCalls: s.toolCalls.map((c) => (c.callId === str(e.toolCallId) ? { ...c, argsText: c.argsText + str(e.delta) } : c)) }
    case "TOOL_CALL_END":
      return {
        ...s,
        toolCalls: s.toolCalls.map((c) => {
          if (c.callId !== str(e.toolCallId)) return c
          try {
            return { ...c, input: c.argsText ? JSON.parse(c.argsText) : {} }
          } catch {
            return { ...c, input: { text: c.argsText } }
          }
        }),
      }
    case "TOOL_CALL_RESULT": {
      const content = e.content
      let output: unknown = content
      if (typeof content === "string") {
        try {
          output = JSON.parse(content)
        } catch {
          // Not JSON: the text itself is the output.
        }
      }
      return { ...s, toolCalls: s.toolCalls.map((c) => (c.callId === str(e.toolCallId) ? { ...c, status: "finished", output } : c)) }
    }
    case "STATE_SNAPSHOT":
      return { ...s, state: (e.snapshot as Record<string, unknown>) ?? {} }
    case "STATE_DELTA":
      return { ...s, state: applyJsonPatch(s.state, e.delta) }
    case "MESSAGES_SNAPSHOT": {
      const list = Array.isArray(e.messages) ? (e.messages as Record<string, unknown>[]) : []
      return {
        ...s,
        messages: list
          .filter((m) => typeof m.content === "string" && m.role !== "reasoning" && m.role !== "activity")
          .map((m) => ({ id: str(m.id), role: str(m.role), text: str(m.content) })),
      }
    }
    case "ACTIVITY_SNAPSHOT": {
      if (e.replace === false && s.activities[msgId]) return s
      return { ...s, activities: { ...s.activities, [msgId]: { type: str(e.activityType), content: (e.content as Record<string, unknown>) ?? {} } } }
    }
    case "ACTIVITY_DELTA": {
      const was = s.activities[msgId] ?? { type: str(e.activityType), content: {} }
      return { ...s, activities: { ...s.activities, [msgId]: { ...was, content: applyJsonPatch(was.content, e.patch) } } }
    }
    case "SUBAGENT_STARTED":
      return {
        ...s,
        helpers: [...s.helpers, { id: str(e.subagentRunId), name: str(e.name) || "Helper", ...(e.description ? { task: str(e.description) } : {}), status: "running" }],
      }
    case "SUBAGENT_FINISHED":
    case "SUBAGENT_ERROR": {
      const failed = type === "SUBAGENT_ERROR"
      const latest = failed ? str(e.message) : typeof e.result === "string" ? e.result : undefined
      return {
        ...s,
        helpers: s.helpers.map((h) =>
          h.id === str(e.subagentRunId) ? { ...h, status: failed ? "failed" : "done", ...(latest ? { latest } : {}) } : h
        ),
      }
    }
    case "CUSTOM":
      return { ...s, custom: [...s.custom, { name: str(e.name), value: e.value }].slice(-100) }
    default:
      return s
  }
}

/** The text of the newest assistant message, and its reasoning summary. */
export function agUiAnswer(s: AgUiState) {
  const last = [...s.messages].reverse().find((m) => m.role === "assistant")
  const reasoning = Object.values(s.reasoning).join("\n\n").trim()
  return { text: last?.text ?? "", reasoning }
}

/** Folds AG-UI events as they arrive. */
export function useAgUiRun() {
  const [state, dispatch] = useReducer(agUiReducer, AG_UI_START)
  return { state, apply: useCallback((event: unknown) => dispatch((event ?? {}) as Ev), []) }
}
