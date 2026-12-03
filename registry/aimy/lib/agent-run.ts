// What an agent run shows a person, and the adapters from LangChain's shapes
// (LangChain 1.x, LangGraph, Deep Agents) to it. Any other backend maps to the
// same types once; every AI part reads them.
//
// A run, as a person sees it:
// - a plan: AiMY's own to-do list (write_todos), replaced whole on each update
// - steps: each tool call in words, running, done with what it found, or failed
// - a review: the actions AiMY wants to take and is waiting on you for
// - a reasoning summary: what the model provider says it is thinking, never
//   raw chain-of-thought, encrypted reasoning or token counts
// - how it ended: finished, stopped, cut off, refused or failed

import type { ActionRule, ToolCallState, TurnStatus } from "./ai-types"

/* ---------- The plan ---------- */

/** One item of AiMY's plan. LangChain's to-do statuses, verbatim. */
export type PlanStatus = "pending" | "in_progress" | "completed"

export type PlanItem = {
  text: string
  status: PlanStatus
  /** Why an open item is waiting: "The CRM didn't answer". Said under it. */
  note?: string
}

type Todo = { content?: unknown; status?: unknown; note?: unknown }

/** `stream.values.todos` (Deep Agents, TodoListMiddleware) as plan items. Empty or malformed entries are dropped. */
export function planFromTodos(todos: unknown): PlanItem[] {
  if (!Array.isArray(todos)) return []
  const out: PlanItem[] = []
  for (const t of todos as Todo[]) {
    if (!t || typeof t.content !== "string" || !t.content.trim()) continue
    const status: PlanStatus =
      t.status === "completed" || t.status === "in_progress" ? t.status : "pending"
    out.push({ text: t.content.trim(), status, ...(typeof t.note === "string" && t.note ? { note: t.note } : {}) })
  }
  return out
}

/** How far the plan is: done items, all items, and the one in progress. */
export function planProgress(items: PlanItem[]) {
  const done = items.filter((i) => i.status === "completed").length
  return { done, total: items.length, current: items.find((i) => i.status === "in_progress") }
}

/* ---------- Tool calls ---------- */

/** LangChain's assembled tool call (useStream's `toolCalls`), or anything shaped like it. */
export type ToolCallLike = {
  name: string
  callId?: string
  id?: string
  input?: unknown
  args?: unknown
  output?: unknown
  status?: "running" | "finished" | "error" | string
  /** The shared lifecycle (ai-types), when an adapter gives it; it wins over status. */
  state?: ToolCallState
  error?: unknown
}

/** A state on the shared scale as the old three: running, finished or error (denied and cancelled end in error). */
export function statusOf(c: ToolCallLike): "running" | "finished" | "error" {
  if (c.state) return c.state === "output" ? "finished" : c.state === "error" || c.state === "denied" || c.state === "cancelled" ? "error" : "running"
  return c.status === "finished" ? "finished" : c.status === "error" ? "error" : "running"
}

/** A tool call in words. Return null to leave it out of the steps (a call the person needn't see). */
export type DescribeTool = (call: {
  name: string
  args: Record<string, unknown>
  output: unknown
  status: "running" | "finished" | "error"
}) => { label: string; result?: string } | null

// Words a tool name writes in lower case that people write in capitals.
const ACRONYMS = new Set(["crm", "api", "url", "id", "ids", "pdf", "csv", "sms", "ai", "qa", "hr", "sql", "json", "html", "ui", "sso", "kpi", "okr", "faq", "eta", "vat", "uk", "us", "eu", "emea"])

const humanize = (name: string) => {
  const s = name.replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").trim().toLowerCase()
  const words = s.split(/\s+/).map((w) => (ACRONYMS.has(w) ? w.toUpperCase() : w))
  const first = words[0] ?? ""
  if (first && first === first.toLowerCase()) words[0] = first.charAt(0).toUpperCase() + first.slice(1)
  return words.join(" ")
}

/** A tool call's arguments as an object; anything else reads as none. */
export const asArgs = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {}

const errorText = (e: unknown) =>
  typeof e === "string" ? e : e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : ""

/**
 * Tool calls as AgentSteps rows: running is live, finished is done with what
 * it found, an error fails with its reason. The same call changes in place,
 * so key by its id. Never a blank row: with no describe, the tool's name is
 * said in words ("Search contacts").
 */
export function stepsFromToolCalls(calls: ToolCallLike[], describe?: DescribeTool) {
  const steps: { id: string; label: string; result?: string; state: "live" | "done" | "fail" }[] = []
  calls.forEach((c, i) => {
    const status = statusOf(c)
    const args = asArgs(c.input ?? c.args)
    const said = describe ? describe({ name: c.name, args, output: c.output, status }) : { label: humanize(c.name) }
    if (!said) return
    const failed = status === "error"
    // A no or a stop isn't a fault: say which it was.
    const why = c.state === "denied" ? "You said no." : c.state === "cancelled" ? "Stopped before it finished." : errorText(c.error) || "It didn't work."
    steps.push({
      id: c.callId ?? c.id ?? `${c.name}-${i}`,
      label: said.label,
      result: failed ? (c.state === "denied" || c.state === "cancelled" ? why : (said.result ?? why)) : c.state === "awaiting-approval" ? "Waiting for your answer." : said.result,
      state: failed ? "fail" : status === "finished" ? "done" : "live",
    })
  })
  return steps
}

/* ---------- Review: AiMY asks before it acts ---------- */

/** LangChain's human-in-the-loop decisions, verbatim. */
export type ReviewDecisionType = "approve" | "edit" | "reject" | "respond"

/** One action AiMY wants to take, waiting on a person. */
export type ReviewAction = {
  /** The tool's name, as the agent calls it. */
  name: string
  /** The interrupt or approval this answers (LangGraph's interrupt id, AG-UI's, AI SDK's approval id). */
  interruptId?: string
  /** What it will do, as a question: "Send the renewal email to Dana Whitfield?" */
  title?: string
  /** The approve button's verb, naming the action: "Send the email". Default "Go ahead". */
  verb?: string
  args: Record<string, unknown>
  /** What the agent said about it. */
  description?: string
  /** Which answers this action takes. Risky actions: approve and reject only. */
  allowed: ReviewDecisionType[]
  /** Names for the args, shown instead of their keys: { to: "To", subject: "Subject" }. */
  labels?: Record<string, string>
  /** When the agent stops waiting for this answer (AG-UI's expiresAt): the card says so, and an answer after it is sent as cancelled. */
  expiresAt?: string | number | Date
}

export type ReviewDecision =
  | { type: "approve" }
  | { type: "edit"; args: Record<string, unknown> }
  | { type: "reject"; message?: string }
  | { type: "respond"; message: string }

const ALL: ReviewDecisionType[] = ["approve", "edit", "reject", "respond"]

type RawAction = { name?: unknown; action?: unknown; args?: unknown; description?: unknown }
type RawConfig = {
  actionName?: unknown
  action_name?: unknown
  allowedDecisions?: unknown
  allowed_decisions?: unknown
}

/**
 * LangChain's interrupt (`stream.interrupt.value` in React, or
 * `result["__interrupt__"][0].value` in Python) as review actions. Takes
 * camelCase (actionRequests, reviewConfigs, allowedDecisions) or snake_case
 * (action_requests, review_configs, allowed_decisions). Returns [] for an
 * interrupt that isn't a review, such as a tool's own question.
 */
export function reviewFromInterrupt(
  value: unknown,
  words?: (name: string, args: Record<string, unknown>) => Partial<Pick<ReviewAction, "title" | "verb" | "labels">>
): ReviewAction[] {
  // Several open interrupts (@langchain/react's stream.interrupts): each one's actions, marked with its id.
  if (Array.isArray(value))
    return value.flatMap((one) => {
      const id = one && typeof one === "object" && typeof (one as { id?: unknown }).id === "string" ? (one as { id: string }).id : undefined
      return reviewFromInterrupt(one, words).map((a) => (id ? { ...a, interruptId: id } : a))
    })
  const v = (value && typeof value === "object" && "value" in value ? (value as { value: unknown }).value : value) as
    | Record<string, unknown>
    | null
  if (!v || typeof v !== "object") return []
  const requests = (v.actionRequests ?? v.action_requests) as RawAction[] | undefined
  const configs = (v.reviewConfigs ?? v.review_configs) as RawConfig[] | undefined
  if (!Array.isArray(requests)) return []
  const byName = new Map<string, ReviewDecisionType[]>()
  for (const c of Array.isArray(configs) ? configs : []) {
    const name = c.actionName ?? c.action_name
    const allowed = c.allowedDecisions ?? c.allowed_decisions
    if (typeof name === "string" && Array.isArray(allowed))
      byName.set(name, allowed.filter((d): d is ReviewDecisionType => ALL.includes(d as ReviewDecisionType)))
  }
  return requests.map((r, i) => {
    const name = String(r.name ?? r.action ?? "action")
    const args = asArgs(r.args)
    // A config per action in the same order, only when the configs carry no names to match by.
    const positional = Array.isArray(configs) ? configs[i] : undefined
    const unnamed = positional && positional.actionName === undefined && positional.action_name === undefined
    const fallback = unnamed ? (positional.allowedDecisions ?? positional.allowed_decisions) : undefined
    const allowed =
      byName.get(name) ??
      (Array.isArray(fallback) ? fallback.filter((d): d is ReviewDecisionType => ALL.includes(d as ReviewDecisionType)) : ALL)
    return {
      name,
      args,
      allowed: allowed.length ? allowed : ["approve", "reject"],
      ...(typeof r.description === "string" && r.description ? { description: r.description } : {}),
      ...(words?.(name, args) ?? {}),
    }
  })
}

/**
 * The decisions as LangChain's resume value, one per action in the same
 * order: `stream.submit(null, { command: { resume: toResume(d, a) } })`, or
 * `Command(resume=to_resume)` with `case: "snake"` for a Python backend.
 */
export function toResume(decisions: ReviewDecision[], actions: ReviewAction[], opts: { case?: "camel" | "snake" } = {}) {
  const snake = opts.case === "snake"
  return {
    decisions: decisions.map((d, i) => {
      if (d.type !== "edit") return d.type === "approve" ? { type: "approve" } : { type: d.type, message: d.message ?? "" }
      const edited = { name: actions[i]?.name, args: d.args }
      return snake ? { type: "edit", edited_action: edited } : { type: "edit", editedAction: edited }
    }),
  }
}

/**
 * Answers to several interrupts at once, one resume value per interrupt id, for @langchain/react's
 * respond (stream.respond(value, { interruptId })) or respondAll. Actions without an interruptId go
 * under "default".
 */
export function resumeByInterrupt(decisions: ReviewDecision[], actions: ReviewAction[], opts: { case?: "camel" | "snake" } = {}) {
  const groups = new Map<string, { d: ReviewDecision[]; a: ReviewAction[] }>()
  actions.forEach((a, i) => {
    const k = a.interruptId ?? "default"
    const g = groups.get(k) ?? { d: [], a: [] }
    g.a.push(a)
    g.d.push(decisions[i]!)
    groups.set(k, g)
  })
  return Object.fromEntries([...groups].map(([k, g]) => [k, toResume(g.d, g.a, opts)]))
}

/** The tool name as words, for an action with no title: "send_email" reads "Send email". */
export const actionWords = humanize

/* ---------- Messages: text, reasoning, refusal, how it ended ---------- */

type Block = { type?: unknown; text?: unknown; reasoning?: unknown; refusal?: unknown; summary?: unknown; thinking?: unknown }

const blocksOf = (m: unknown): Block[] => {
  if (Array.isArray(m)) return m as Block[]
  if (m && typeof m === "object") {
    const o = m as { contentBlocks?: unknown; content_blocks?: unknown; content?: unknown }
    const b = o.contentBlocks ?? o.content_blocks ?? o.content
    if (Array.isArray(b)) return b as Block[]
    if (typeof b === "string") return [{ type: "text", text: b }]
  }
  if (typeof m === "string") return [{ type: "text", text: m }]
  return []
}

/** The answer's words, from a message or its content blocks. */
export function textFrom(message: unknown): string {
  return blocksOf(message)
    .filter((b) => b.type === "text" && typeof b.text === "string")
    .map((b) => b.text as string)
    .join("")
}

/**
 * The reasoning summary the model provider sent, from a message or its
 * content blocks: standard `reasoning` blocks (LangChain's, or the AI SDK's
 * reasoning parts with text), OpenAI's `summary_text` parts, and Anthropic's
 * `thinking` blocks (Claude sends its thinking summarised; redacted thinking
 * is never shown). Empty blocks are dropped; several are joined as paragraphs. Only
 * what the provider sends as a summary is meant to be shown: keep raw
 * thinking and encrypted reasoning out of what reaches the browser.
 */
export function reasoningFrom(message: unknown): string {
  const parts: string[] = []
  for (const b of blocksOf(message)) {
    if (b.type === "thinking" && typeof b.thinking === "string") parts.push(b.thinking)
    if (b.type === "reasoning") {
      if (typeof b.reasoning === "string") parts.push(b.reasoning)
      else if (typeof b.text === "string") parts.push(b.text)
      if (Array.isArray(b.summary))
        for (const s of b.summary as { type?: unknown; text?: unknown }[])
          if (s && s.type === "summary_text" && typeof s.text === "string") parts.push(s.text)
    }
  }
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join("\n\n")
}

/** The provider's refusal, if the model refused: its text, which may be empty. Undefined when it didn't refuse. */
export function refusalFrom(message: unknown): string | undefined {
  const b = blocksOf(message).find((x) => x.type === "refusal")
  return b ? (typeof b.refusal === "string" ? b.refusal : "") : undefined
}

/**
 * How a turn ended, from LangChain's `response_metadata.normalized_finish_reason`
 * (stop, length, context_exceeded, tool_call, content_filter, refusal, error,
 * other): the Message status, and the sentence to say when it isn't plain.
 */
export function endedAs(reason: unknown): { status: TurnStatus; note?: string } {
  switch (reason) {
    case "length":
      return { status: "cut", note: "AiMY ran out of room before it finished. Ask it to carry on." }
    case "max_tokens":
      return { status: "cut", note: "AiMY ran out of room before it finished. Ask it to carry on." }
    case "context_exceeded":
    case "model_context_window_exceeded":
      return { status: "cut", note: "This conversation is too long for AiMY to read in full. Start a new one with what matters." }
    case "content_filter":
    case "content-filter":
    case "refusal":
      return { status: "refused" }
    case "error":
      return { status: "failed" }
    default:
      return { status: "done" }
  }
}

/* ---------- Steering: the plan back to the agent ---------- */

/** A plan a person changed, as write_todos' list, to send back with the next message or as the agent's state. */
export function planToTodos(items: PlanItem[]) {
  return items.map((i) => ({ content: i.text, status: i.status }))
}

/** The sentence a person reads when they ask what AiMY is doing: from the plan, the steps and what waits on them. Never a guess. */
export function describeRun(run: {
  plan?: PlanItem[]
  steps?: { label: string; state: "wait" | "live" | "done" | "fail" }[]
  waiting?: number
  running?: boolean
}): string {
  const plan = run.plan ?? []
  const steps = run.steps ?? []
  const { done, total, current } = planProgress(plan)
  const live = steps.filter((s) => s.state === "live").map((s) => s.label)
  const failed = steps.filter((s) => s.state === "fail").map((s) => s.label)
  const parts: string[] = []
  if (run.waiting) parts.push(run.waiting === 1 ? "AiMY is waiting for your answer before it carries on." : `AiMY is waiting for your answers to ${run.waiting} things before it carries on.`)
  else if (!run.running) parts.push(total && done < total ? `AiMY stopped with ${total - done} of ${total} steps open.` : "AiMY isn't working on anything now.")
  else if (live.length) parts.push(`AiMY is ${live.length === 1 ? live[0]!.charAt(0).toLowerCase() + live[0]!.slice(1) : `doing ${live.length} things at once: ${live.join("; ")}`}.`)
  else if (current) parts.push(`AiMY is on “${current.text}”.`)
  else parts.push("AiMY is working out what to do next.")
  if (total) parts.push(`${done} of ${total} steps are done${current && run.running && live.length ? `, and it is on “${current.text}”` : ""}.`)
  if (failed.length) parts.push(`${failed.length === 1 ? "One step" : `${failed.length} steps`} didn't work: ${failed.join("; ")}.`)
  return parts.join(" ")
}

/* ---------- Helpers: work AiMY hands to other agents ---------- */

export type HelperStatus = "running" | "done" | "failed"

/** One helper agent (a Deep Agents subagent): what it was asked, where it is, and what it said. */
export type Helper = {
  /** The id of the tool call that started it, so its card sits under that step. */
  id: string
  name: string
  /** What it was asked to do. */
  task?: string
  status: HelperStatus
  /** Its newest words while it works, or its result when done. */
  latest?: string
}

type RawHelper = { id?: unknown; name?: unknown; status?: unknown; output?: unknown; description?: unknown; task?: unknown }

/** `stream.subagents` (Deep Agents' discovery snapshots, a Map or an array) as helpers. */
export function helpersFrom(subagents: unknown): Helper[] {
  const list: RawHelper[] =
    subagents instanceof Map ? [...subagents.values()] : Array.isArray(subagents) ? subagents : []
  return list
    .filter((h) => h && (typeof h.id === "string" || typeof h.name === "string"))
    .map((h, i) => {
      const s = String(h.status ?? "running")
      const status: HelperStatus = /complete|done|success|finished/.test(s) ? "done" : /error|fail/.test(s) ? "failed" : "running"
      const task = typeof h.task === "string" ? h.task : typeof h.description === "string" ? h.description : undefined
      const out = typeof h.output === "string" ? h.output : textFrom(h.output)
      return {
        id: typeof h.id === "string" ? h.id : `helper-${i}`,
        name: typeof h.name === "string" ? actionWords(h.name) : "Helper",
        status,
        ...(task ? { task } : {}),
        ...(out ? { latest: out } : {}),
      }
    })
}

/* ---------- Autonomy per action ---------- */

// One scale for the bridge on the page and for an agent backend (ai-types): ask, over a limit, tell, log.
export type { ActionLevel, ActionRule, AutonomyLevel } from "./ai-types"

/** Whether AiMY must ask before this call. Unknown tools and locked rules always ask. */
export function shouldAsk(rules: ActionRule[], name: string, args: Record<string, unknown> = {}): boolean {
  const r = rules.find((x) => x.name === name)
  if (!r || r.locked || r.level === "ask") return true
  if (r.level === "tell" || r.level === "log") return false
  const v = Number(args[r.limit?.arg ?? ""])
  return !r.limit || !Number.isFinite(v) || v > r.limit.over
}

/**
 * "Do it and stop asking for this kind": the rules with this action set to
 * act and tell (or log). A locked rule is left as it is; an action with no
 * rule gets one, named in words.
 */
export function stopAsking(rules: ActionRule[], name: string, level: "tell" | "log" = "tell"): ActionRule[] {
  const r = rules.find((x) => x.name === name)
  if (r?.locked) return rules
  if (!r) return [...rules, { name, label: actionWords(name), level }]
  return rules.map((x) => (x.name === name ? { ...x, level } : x))
}

/** One answer a person gave, for counting how far they trust an action. */
export type Answered = { name: string; decision: ReviewDecisionType }

/**
 * How many times in a row, newest first, the person said go ahead to this
 * action with nothing changed. ActionReview offers to stop asking once it is
 * 5 or more, saying the count.
 */
export function approvedInARow(answered: Answered[], name: string): number {
  let n = 0
  for (let i = answered.length - 1; i >= 0; i--) {
    const a = answered[i]!
    if (a.name !== name) continue
    if (a.decision !== "approve") break
    n++
  }
  return n
}

// A go-ahead must come from a person's own click or key, never from script on the page (a prompt
// injection once had an agent approve its own actions through the page: Magentic-UI, 2025). Tests,
// which click from script, turn this off with allowScriptedApprovals().
let scripted = false
/** For tests only: accept approvals clicked from script. */
export function allowScriptedApprovals(on = true) {
  scripted = on
}
/** Whether an event came from the person (the browser's isTrusted), not from script. */
export function isPersonsAct(e: { isTrusted?: boolean; nativeEvent?: { isTrusted?: boolean } }): boolean {
  return scripted || (e.nativeEvent?.isTrusted ?? e.isTrusted) === true
}

/**
 * The rules as LangChain's `interrupt_on` (HumanInTheLoopMiddleware, Deep
 * Agents): "tell" and "log" tools don't interrupt; the rest allow approve,
 * edit and reject (locked ones approve and reject only). Rules with a limit
 * carry it as `limit`, for the backend's `when` predicate: ask only when
 * `args[limit.arg] > limit.over`. Pass the agent's tool names too, so a tool
 * with no rule interrupts, as shouldAsk and the page's bridge ask for it:
 * `toInterruptOn(rules, tools.map((t) => t.name))`.
 */
export function toInterruptOn(rules: ActionRule[], tools: string[] = []) {
  const out: Record<string, false | { allowed_decisions: ReviewDecisionType[]; limit?: { arg: string; over: number } }> = {}
  for (const name of tools) out[name] = { allowed_decisions: ["approve", "edit", "reject"] }
  for (const r of rules) {
    if ((r.level === "tell" || r.level === "log") && !r.locked) {
      out[r.name] = false
      continue
    }
    out[r.name] = {
      allowed_decisions: r.locked ? ["approve", "reject"] : ["approve", "edit", "reject"],
      ...(r.level === "over" && r.limit && !r.locked ? { limit: { arg: r.limit.arg, over: r.limit.over } } : {}),
    }
  }
  return out
}

/** "2 hours", "5 minutes", "a moment": how long since then, in words. */
export function since(then: Date | number, now = Date.now()): string {
  const ms = now - (typeof then === "number" ? then : then.getTime())
  const min = Math.floor(ms / 60000)
  if (min < 1) return "a moment"
  if (min < 60) return `${min} ${min === 1 ? "minute" : "minutes"}`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} ${h === 1 ? "hour" : "hours"}`
  const d = Math.floor(h / 24)
  return `${d} ${d === 1 ? "day" : "days"}`
}

/**
 * An MCP Apps notification about the tool call a view shows, on the shared lifecycle:
 * tool-input-partial is input-streaming, tool-input is running, tool-result is output (or error when
 * isError), tool-cancelled is cancelled. Anything else leaves it as it was.
 */
export function mcpAppToolState(method: string, params: { isError?: boolean } = {}): ToolCallState | undefined {
  switch (method.replace(/^ui\/notifications\//, "")) {
    case "tool-input-partial":
      return "input-streaming"
    case "tool-input":
      return "running"
    case "tool-result":
      return params.isError ? "error" : "output"
    case "tool-cancelled":
      return "cancelled"
    default:
      return undefined
  }
}
