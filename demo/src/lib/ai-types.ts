// From AiMY UI (@aimy/ai-types). To update: npx shadcn@latest add @aimy/ai-types --overwrite
// The data the AI components take, kept apart from where it comes from. The
// dev team streams over SignalR; another product may use the Vercel AI SDK.
// Either way it is mapped to these shapes once, and every component reads them.

/** Who said it. AiMY's turns are never drawn with a person's face. */
export type Speaker = "user" | "aimy"

/**
 * Where an AiMY turn is in its life.
 * - thinking: asked, nothing written yet (the think-mark shows)
 * - streaming: words are arriving
 * - done: complete
 * - stopped: the person stopped it; whatever was written stays
 * - failed: it could not answer; say so and offer Retry
 * - cut: it ran out of room (a length or context limit); what was written stays
 * - refused: the model declined; say so plainly, never as an error
 */
export type TurnStatus = "thinking" | "streaming" | "done" | "stopped" | "failed" | "cut" | "refused"

export type Person = { name: string; src?: string }

export type Turn = {
  id: string
  speaker: Speaker
  /** Plain text. Rich blocks (cards, sources) go in a Message's children. */
  text: string
  status?: TurnStatus
  /** For a person's turn: who asked. */
  author?: Person
}

/** What the conversation is about, shown as "Based on" in the canvas. */
export type Basis = string[]

/** A file attached to the next prompt (Knowledge's paperclip). */
export type Attachment = { id: string; name: string; note?: string }

/** One line of "How this was answered": what AiMY did, and why. */
export type ReasoningStep = { what: string; why?: string }

/** A person's verdict on one answer. null means no verdict. */
export type Rating = "up" | "down" | null

/**
 * The trust condition of a source, as Knowledge computes it. Superseded
 * sources are excluded from answers; every other status still answers, and
 * an answer citing one says so.
 */
export type TrustStatus = "current" | "outdated" | "conflicting" | "draft" | "unowned" | "unused" | "superseded"

/** A document an answer stands on. */
export type Source = {
  id: string
  title: string
  status?: TrustStatus
  /** The status was set by a person, not computed. */
  setByHand?: boolean
  /** The cited passage, quoted in the preview. */
  passage?: string
  /** What kind of document: "Article", "Policy". */
  type?: string
  /** Where it came from: "Confluence", "Zendesk". */
  connector?: string
  collection?: string
  /** Its address, when it is a page: SourceList opens it when no onOpen is given. */
  url?: string
}

/**
 * Where a surfaced item stands (doctrine §2.3). Every item declares one.
 * detected: AiMY noticed it · recommended: AiMY has an opinion · drafted:
 * AiMY wrote it · staged: your turn · completed: it ran · failed: it did not.
 */
/** Where a surfaced item stands. running: AiMY is doing it now; expired: a suggestion or offer whose time passed, not a failure. */
export type WorkStateValue = "detected" | "recommended" | "drafted" | "staged" | "running" | "completed" | "failed" | "expired"

/**
 * How an action behaves when pressed (doctrine §3). Classification is
 * mandatory: direct completes in place with Undo; investigate opens the
 * canvas and starts; prompt stages a question to send; review shows a
 * proposal to Accept, Edit or Reject, never applied silently.
 */
export type EntryMode = "direct" | "investigate" | "prompt" | "review"

/**
 * Where one tool call is in its life: one scale for every backend, which the
 * adapters map onto (AI SDK tool parts, AG-UI events, LangGraph's tool calls,
 * MCP Apps' notifications), so every part reads the same thing.
 * - input-streaming: its arguments are still arriving
 * - input-ready: its arguments are complete; it hasn't started
 * - awaiting-approval: it waits on the person's go-ahead
 * - approved / denied: the person answered (denied ends it)
 * - running: it is working
 * - output: it finished with a result
 * - error: it failed, with the reason
 * - cancelled: it was stopped before it finished
 */
export type ToolCallState = "input-streaming" | "input-ready" | "awaiting-approval" | "approved" | "denied" | "running" | "output" | "error" | "cancelled"

/** One tool call on that scale. */
export type ToolCall = {
  id: string
  name: string
  state: ToolCallState
  input?: unknown
  output?: unknown
  /** Why it failed, was denied or was cancelled, in words. */
  error?: string
  /** The approval it waits on or got: its id (to answer it) and the person's reason for a no. */
  approval?: { id?: string; reason?: string }
}

/** Whether a tool call has ended: it won't change again. */
export const toolCallEnded = (s: ToolCallState) => s === "output" || s === "error" || s === "denied" || s === "cancelled"

/**
 * How free AiMY is with one kind of action: the confirmation ladder (doctrine
 * §3.1), one scale for the agent bridge on the page and for an agent backend.
 * - ask: AiMY asks first; nothing happens until the person says go ahead
 * - over: AiMY asks when a value is over the limit the person set (£500)
 * - tell: AiMY does it, then tells the person with Undo
 * - log: AiMY does it quietly; the change history records it with Undo
 * Anything that can't be undone always asks, whatever is set.
 */
export type ActionLevel = "ask" | "over" | "tell" | "log"

/** The level once a limit is applied to one call: what actually happens. */
export type AutonomyLevel = Exclude<ActionLevel, "over">

/** One kind of action and how free AiMY is with it: the person's setting, per tool. */
export type ActionRule = {
  /** The tool's name, as the agent calls it (for the bridge: "surface__action", or the action's own name). */
  name: string
  /** The kind of action in words: "Send an email outside the company". */
  label: string
  level: ActionLevel
  /** For "over": which value is compared, and the limit. AiMY asks when the value is above it. */
  limit?: { arg: string; over: number; unit?: string }
  /** Why this one always asks, whatever is set: "Can't be undone". */
  locked?: string
}
