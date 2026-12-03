"use client"

import { useCallback, useEffect, useReducer, useRef } from "react"
import type { ToolCallState } from "./ai-types"
import { actionWords, asArgs, type ReviewAction, type ReviewDecision, type ToolCallLike } from "./agent-run"

// AG-UI (CopilotKit's open agent-to-app protocol; Google ADK, LangGraph,
// Mastra and others speak it) folded into the shapes the AI parts read. Feed
// every event, in order, to useAgUiRun's apply (or agUiReducer); the state has
// the messages, the reasoning, tool calls that change in place, the agent's
// shared state (its plan lives there), steps, helper agents, interrupts, and
// how the run ended. Event names are read in SCREAMING_SNAKE or PascalCase;
// the old THINKING_* names are read as REASONING_*. A2UI surfaces arrive as
// CUSTOM events: pass them to useA2ui.
//
// Each tool call carries the shared lifecycle (ai-types' ToolCallState): a
// result with an error fails, a run that errors fails what was still running,
// and a call an interrupt (or pendingToolCallIds) waits on is awaiting
// approval. reviewFromAgUi turns 1.0's interrupts into ActionReview cards, and
// agUiResume answers them as the next run's resume: every open interrupt,
// once, approved with edited arguments, or denied with the person's reason.
//
//   const run = useAgUiRun()
//   agent.subscribe({ onEvent: ({ event }) => run.apply(event) })   // @ag-ui/client's AgentSubscriber
//   <AgentPlan items={planFromTodos(run.state.state.todos)} planning={run.state.status === "running"} />
//   <ToolResults calls={run.state.toolCalls} />

export type AgUiMessage = { id: string; role: string; text: string }
export type AgUiHelper = { id: string; name: string; task?: string; status: "running" | "done" | "failed"; latest?: string }

/** An open interrupt, as AG-UI 1.0's RUN_FINISHED outcome carries it. */
export type AgUiInterrupt = {
  id: string
  /** tool_call, input_required, confirmation, or a framework's own ("langgraph:…"). */
  reason: string
  message?: string
  toolCallId?: string
  /** JSON Schema for the answer; an editedArgs property means the arguments may be changed before it runs. */
  responseSchema?: Record<string, unknown>
  /** No answer is taken after this (ISO time). */
  expiresAt?: string
  metadata?: Record<string, unknown>
}

/** One answer for the next run's resume array. */
export type AgUiResume = { interruptId: string; status: "resolved" | "cancelled"; payload?: Record<string, unknown> }

export type AgUiState = {
  threadId?: string
  runId?: string
  status: "idle" | "running" | "done" | "interrupted" | "failed"
  messages: AgUiMessage[]
  /** Reasoning text by message id: the provider's summary, never encrypted values. */
  reasoning: Record<string, string>
  toolCalls: (ToolCallLike & { callId: string; argsText: string; state: ToolCallState; parentMessageId?: string })[]
  /** The agent's shared state (STATE_SNAPSHOT, STATE_DELTA): a plan is usually state.todos. */
  state: Record<string, unknown>
  /** ACTIVITY_SNAPSHOT/DELTA content by message id, with its type ("PLAN", "SEARCH"). */
  activities: Record<string, { type: string; content: Record<string, unknown> }>
  steps: { name: string; done: boolean }[]
  helpers: AgUiHelper[]
  /** Open interrupts from RUN_FINISHED's outcome; answer them by starting a run with resume (agUiResume). */
  interrupts: AgUiInterrupt[]
  /** Client tool calls the run ended waiting on (pendingToolCallIds). */
  pendingToolCallIds: string[]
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
  pendingToolCallIds: [],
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

// An interrupt keeps the id the agent gave it, or none: an invented id would be refused when the
// answers go back, so one without an id gets no card and agUiProblems names it.
const asInterrupts = (list: unknown): AgUiInterrupt[] =>
  (Array.isArray(list) ? list : [])
    .filter((i): i is Record<string, unknown> => !!i && typeof i === "object")
    .map((i) => ({ ...i, id: str(i.id), reason: str(i.reason) || "confirmation" }) as AgUiInterrupt)

/**
 * An answer to an input_required interrupt, as its responseSchema asks (AG-UI sends the object itself, not
 * wrapped): one property takes the words; several take the words as JSON when they parse as an object.
 * With no schema, { answer }.
 */
function answerPayload(i: AgUiInterrupt, message: string): Record<string, unknown> {
  const props = Object.keys((i.responseSchema?.properties ?? {}) as Record<string, unknown>)
  if (props.length === 1) return { [props[0]!]: message }
  if (props.length > 1) {
    try {
      const parsed: unknown = JSON.parse(message)
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>
    } catch {
      // Not JSON: the words go as the answer.
    }
  }
  return { answer: message }
}

/** Whether an interrupt's deadline has passed. */
const expired = (i: AgUiInterrupt, now: number) => !!i.expiresAt && Date.parse(i.expiresAt) <= now

/** A tool result that says it failed: an error field, isError, or content that is only an error. */
const failedResult = (e: Ev, output: unknown) =>
  Boolean(e.error) || e.isError === true || e.is_error === true || (!!output && typeof output === "object" && !Array.isArray(output) && "error" in output && Object.keys(output).length <= 2)

export function agUiReducer(s: AgUiState, e: Ev): AgUiState {
  const type = agUiType(e.type)
  const msgId = str(e.messageId)
  switch (type) {
    case "RUN_STARTED":
      return { ...s, status: "running", threadId: str(e.threadId) || s.threadId, runId: str(e.runId), error: undefined, interrupts: [], pendingToolCallIds: [] }
    case "RUN_FINISHED": {
      const outcome = e.outcome as { type?: string; interrupts?: unknown[] } | undefined
      const pending = Array.isArray(e.pendingToolCallIds) ? e.pendingToolCallIds.filter((x): x is string => typeof x === "string") : []
      const interrupts = outcome?.type === "interrupt" ? asInterrupts(outcome.interrupts) : []
      const waiting = new Set([...pending, ...interrupts.map((i) => i.toolCallId).filter((x): x is string => !!x)])
      const toolCalls = s.toolCalls.map((c) => (waiting.has(c.callId) && c.state !== "output" ? { ...c, state: "awaiting-approval" as const } : c))
      if (interrupts.length || pending.length) return { ...s, status: "interrupted", interrupts, pendingToolCallIds: pending, toolCalls }
      return { ...s, status: "done", interrupts: [], pendingToolCallIds: [], toolCalls }
    }
    case "RUN_ERROR":
      return {
        ...s,
        status: "failed",
        error: str(e.message) || "The agent stopped with an error.",
        // What was still running stopped with the run.
        toolCalls: s.toolCalls.map((c) => (c.state === "output" || c.state === "error" ? c : { ...c, state: "cancelled" as const, status: "error", error: "The run stopped before it finished." })),
      }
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
          { callId: id, id, name: str(e.toolCallName), status: "running", state: "input-streaming" as const, argsText: str(e.delta), ...(e.parentMessageId ? { parentMessageId: str(e.parentMessageId) } : {}) },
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
            return { ...c, state: "running" as const, input: c.argsText ? JSON.parse(c.argsText) : {} }
          } catch {
            return { ...c, state: "running" as const, input: { text: c.argsText } }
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
      const failed = failedResult(e, output)
      const why = str(e.error) || (output && typeof output === "object" && "error" in output ? str((output as { error: unknown }).error) : "") || "It didn't work."
      return {
        ...s,
        toolCalls: s.toolCalls.map((c) =>
          c.callId === str(e.toolCallId) ? (failed ? { ...c, status: "error", state: "error" as const, error: why, output } : { ...c, status: "finished", state: "output" as const, output }) : c
        ),
      }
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

/**
 * The open interrupts as ActionReview cards. A tool_call or confirmation interrupt is go ahead or don't
 * (and Change it when its responseSchema takes editedArgs); input_required is a question to answer.
 * The arguments come from the tool call the interrupt names. An expired interrupt is left out.
 */
export function reviewFromAgUi(
  s: AgUiState,
  words?: (name: string, args: Record<string, unknown>) => Partial<Pick<ReviewAction, "title" | "verb" | "labels">>,
  now = Date.now()
): ReviewAction[] {
  return s.interrupts
    .filter((i) => i.id && !expired(i, now))
    .map((i) => {
      const call = i.toolCallId ? s.toolCalls.find((c) => c.callId === i.toolCallId) : undefined
      const name = call?.name || str(i.metadata?.toolName) || i.reason
      const args = asArgs(call?.input ?? i.metadata?.args)
      const props = (i.responseSchema?.properties ?? {}) as Record<string, unknown>
      const question = i.reason === "input_required"
      return {
        name: name || "action",
        interruptId: i.id,
        args: question ? {} : args,
        allowed: question ? ["respond", "reject"] : "editedArgs" in props ? ["approve", "edit", "reject"] : ["approve", "reject"],
        ...(i.message ? { description: i.message } : {}),
        ...(i.expiresAt ? { expiresAt: i.expiresAt } : {}),
        ...(question && i.message ? { title: i.message } : {}),
        ...(!question && !words ? { title: `${actionWords(name || "action")}?` } : {}),
        ...(words?.(name, args) ?? {}),
      } satisfies ReviewAction
    })
}

/**
 * The person's answers as AG-UI 1.0's resume array: every open interrupt answered once (1.0 refuses a
 * resume that leaves one out, with INVALID_RESUME). Approve resolves with { approved: true }, Change it
 * adds editedArgs, Don't do it is { approved: false, reason }, an answer is { answer }; an interrupt with
 * no card is cancelled, and so is one whose deadline passed while the person was answering (the
 * deadline is checked when they answer, not only when the cards were drawn). An interrupt with no id
 * can't be named in a resume, so it is left out; agUiProblems says so.
 */
export function agUiResume(s: AgUiState, decisions: ReviewDecision[], actions: ReviewAction[], now = Date.now()): AgUiResume[] {
  return s.interrupts
    .filter((i) => i.id)
    .map((i) => {
      const at = actions.findIndex((a) => a.interruptId === i.id)
      const d = at >= 0 ? decisions[at] : undefined
      if (!d || expired(i, now)) return { interruptId: i.id, status: "cancelled" }
      const payload =
        d.type === "approve"
          ? { approved: true }
          : d.type === "edit"
            ? { approved: true, editedArgs: d.args }
            : d.type === "reject"
              ? { approved: false, ...(d.message ? { reason: d.message } : {}) }
              : answerPayload(i, d.message)
      return { interruptId: i.id, status: "resolved", payload }
    })
}

/** What's wrong with an event before it is folded (AG-UI 1.0.5 refuses these): a missing type, or a missing id the type needs. */
export function agUiProblems(event: unknown): string[] {
  if (!event || typeof event !== "object") return ["An event must be an object."]
  const e = event as Ev
  if (typeof e.type !== "string" || !e.type) return ["An event needs a type."]
  const t = agUiType(e.type)
  const need: Record<string, string[]> = {
    RUN_STARTED: ["threadId", "runId"],
    TEXT_MESSAGE_START: ["messageId"],
    TEXT_MESSAGE_CONTENT: ["messageId", "delta"],
    TOOL_CALL_START: ["toolCallId", "toolCallName"],
    TOOL_CALL_ARGS: ["toolCallId", "delta"],
    TOOL_CALL_END: ["toolCallId"],
    TOOL_CALL_RESULT: ["toolCallId", "content"],
    STATE_SNAPSHOT: ["snapshot"],
    STATE_DELTA: ["delta"],
  }
  const out = (need[t] ?? []).filter((k) => e[k] === undefined).map((k) => `${t} needs ${k}.`)
  const outcome = t === "RUN_FINISHED" ? (e.outcome as { type?: string; interrupts?: unknown[] } | undefined) : undefined
  if (outcome?.type === "interrupt")
    (outcome.interrupts ?? []).forEach((i, n) => {
      const id = i && typeof i === "object" ? (i as { id?: unknown }).id : undefined
      if (typeof id !== "string" || !id) out.push(`RUN_FINISHED's interrupt ${n + 1} needs an id: without one it can't be answered.`)
    })
  return out
}

type AgUiRunOptions = {
  /** Starts the next run with the resume array (with @ag-ui/client: agent.runAgent({ resume })). */
  resume?: (resume: AgUiResume[]) => void
}

/** Folds AG-UI events as they arrive, and answers the interrupts a run ended on. */
export function useAgUiRun(options: AgUiRunOptions = {}) {
  const [state, dispatch] = useReducer(agUiReducer, AG_UI_START)
  const latest = useRef({ options, state })
  useEffect(() => {
    latest.current = { options, state }
  })
  return {
    state,
    apply: useCallback((event: unknown) => {
      // In development, say what a strict AG-UI 1.0 client would refuse, rather than fold it quietly.
      if (process.env.NODE_ENV !== "production") {
        const problems = agUiProblems(event)
        if (problems.length) console.warn(`AiMY useAgUiRun: ${problems.join(" ")}`)
      }
      dispatch((event ?? {}) as Ev)
    }, []),
    /** Sends the person's answers to the open interrupts (from ActionReview over reviewFromAgUi's cards). */
    answer: useCallback((decisions: ReviewDecision[], actions: ReviewAction[]) => {
      const { options: o, state: s } = latest.current
      const resume = agUiResume(s, decisions, actions)
      o.resume?.(resume)
      return resume
    }, []),
  }
}
