// The Vercel AI SDK (v6 and v7) read into the shapes the AI parts take. useChat
// gives messages made of parts; these map them once:
//
// - aiSdkText(message), aiSdkReasoning(message): the words, and the reasoning
//   summary the provider sent (reasoning parts; a reasoning-file part is a
//   file, never shown as words)
// - aiSdkToolCalls(message): every tool part (tool-<name> and dynamic-tool) on
//   the shared lifecycle (ai-types' ToolCallState), for AgentSteps (through
//   stepsFromToolCalls) and ToolResults
// - reviewFromAiSdk(message) and aiSdkApprovals(decisions, actions): the tool
//   calls waiting on the person's approval (toolApproval in v7, needsApproval
//   in v6) as ActionReview cards, and the answers for useChat's
//   addToolApprovalResponse, one per card
// - aiSdkSources(message): source-url and source-document parts as sources
// - endedAs(finishReason) in agent-run already reads the SDK's finish reasons
//
//   const { messages, addToolApprovalResponse } = useChat()
//   const last = messages.at(-1)
//   const actions = reviewFromAiSdk(last)
//   <ActionReview actions={actions} onSubmit={(d) => aiSdkApprovals(d, actions).forEach(addToolApprovalResponse)} />
//   <AgentSteps steps={stepsFromToolCalls(aiSdkToolCalls(last))} />

import type { Source, ToolCall, ToolCallState } from "./ai-types"
import { actionWords, asArgs, type ReviewAction, type ReviewDecision } from "./agent-run"

type Part = Record<string, unknown> & { type?: unknown }

const partsOf = (message: unknown): Part[] => {
  if (!message || typeof message !== "object") return []
  const parts = (message as { parts?: unknown }).parts
  return Array.isArray(parts) ? (parts.filter((p) => p && typeof p === "object") as Part[]) : []
}

const str = (v: unknown) => (typeof v === "string" ? v : "")

/** The answer's words: its text parts, in order. */
export function aiSdkText(message: unknown): string {
  return partsOf(message)
    .filter((p) => p.type === "text")
    .map((p) => str(p.text))
    .join("")
}

/** The reasoning summary the provider sent: its reasoning parts, as paragraphs. */
export function aiSdkReasoning(message: unknown): string {
  return partsOf(message)
    .filter((p) => p.type === "reasoning")
    .map((p) => str(p.text).trim())
    .filter(Boolean)
    .join("\n\n")
}

// The SDK's tool part states (v5 to v7) on the shared scale.
const STATES: Record<string, ToolCallState> = {
  "input-streaming": "input-streaming",
  "input-available": "running",
  "approval-requested": "awaiting-approval",
  "output-available": "output",
  "output-error": "error",
  "output-denied": "denied",
}

/** Every tool part, on the shared lifecycle, with the name a person reads in steps. */
export function aiSdkToolCalls(
  message: unknown,
  /** The tools the page runs itself (no execute on the server): their input-available means ready, not running. */
  { clientTools = [] }: { clientTools?: string[] } = {}
): (ToolCall & { callId: string; status: "running" | "finished" | "error" })[] {
  const out: (ToolCall & { callId: string; status: "running" | "finished" | "error" })[] = []
  for (const p of partsOf(message)) {
    const type = str(p.type)
    if (!type.startsWith("tool-") && type !== "dynamic-tool") continue
    const name = type === "dynamic-tool" ? str(p.toolName) : type.slice("tool-".length)
    const raw = str(p.state)
    const approval = p.approval && typeof p.approval === "object" ? (p.approval as { id?: unknown; approved?: unknown; reason?: unknown }) : undefined
    let state: ToolCallState = STATES[raw] ?? "running"
    // A preliminary output is one the tool is still streaming: the call hasn't finished.
    if (raw === "output-available" && p.preliminary === true) state = "running"
    if (raw === "approval-responded") state = approval?.approved === false ? "denied" : "approved"
    if (raw === "input-available" && clientTools.includes(name)) state = "input-ready"
    const id = str(p.toolCallId) || `${name}-${out.length}`
    out.push({
      id,
      callId: id,
      name,
      state,
      status: state === "output" ? "finished" : state === "error" || state === "denied" || state === "cancelled" ? "error" : "running",
      ...(p.input !== undefined ? { input: p.input } : {}),
      ...(p.output !== undefined ? { output: p.output } : {}),
      ...(state === "error" ? { error: str(p.errorText) || "It didn't work." } : {}),
      ...(state === "denied" ? { error: str(approval?.reason) || "You said no." } : {}),
      ...(approval ? { approval: { ...(typeof approval.id === "string" ? { id: approval.id } : {}), ...(typeof approval.reason === "string" ? { reason: approval.reason } : {}) } } : {}),
    })
  }
  return out
}

/**
 * The tool calls waiting on the person's go-ahead, as ActionReview cards (go ahead or don't: the SDK takes
 * no changed values). A part with no approval id gets no card: its answer could never be sent back.
 */
export function reviewFromAiSdk(
  message: unknown,
  words?: (name: string, args: Record<string, unknown>) => Partial<Pick<ReviewAction, "title" | "verb" | "labels">>
): ReviewAction[] {
  return aiSdkToolCalls(message)
    .filter((c) => c.state === "awaiting-approval" && c.approval?.id)
    .map((c) => {
      const args = asArgs(c.input)
      return {
        name: c.name,
        ...(c.approval?.id ? { interruptId: c.approval.id } : {}),
        args,
        allowed: ["approve", "reject"],
        title: `${actionWords(c.name)}?`,
        ...(words?.(c.name, args) ?? {}),
      } satisfies ReviewAction
    })
}

/** The person's answers for useChat's addToolApprovalResponse({ id, approved, reason }), one per card. */
export function aiSdkApprovals(decisions: ReviewDecision[], actions: ReviewAction[]): { id: string; approved: boolean; reason?: string }[] {
  return actions.flatMap((a, i) => {
    const d = decisions[i]
    if (!a.interruptId || !d) return []
    const approved = d.type === "approve" || d.type === "edit"
    const reason = d.type === "reject" || d.type === "respond" ? d.message : undefined
    return [{ id: a.interruptId, approved, ...(reason ? { reason } : {}) }]
  })
}

/** The sources an answer cites: source-url and source-document parts. */
export function aiSdkSources(message: unknown): Source[] {
  return partsOf(message)
    .filter((p) => p.type === "source-url" || p.type === "source-document")
    .map((p, i) => ({
      id: str(p.sourceId) || `source-${i}`,
      title: str(p.title) || str(p.url) || str(p.filename) || "Source",
      ...(p.type === "source-document" && str(p.mediaType) ? { type: str(p.mediaType) } : {}),
      ...(p.type === "source-url" && str(p.url) ? { url: str(p.url) } : {}),
    }))
}
