"use client"

import { Undo2 } from "lucide-react"
import { createContext, use, useEffect, useState } from "react"
import { ActionReview } from "@/components/action-review"
import { Button } from "@/components/button"
import { ChangeHistoryContext, type ChangeHistoryStore, createChangeHistory, useAgentHistory } from "@/components/change-history"
import { toast } from "@/components/toast"
import { actionWords, approvedInARow, stopAsking, type Answered, type ReviewAction, type ReviewDecision } from "@/lib/agent-run"
import {
  type ActionRule,
  type AgentActivity,
  type AgentApproval,
  type AgentBridge,
  type AgentRequest,
  type AutonomyLevel,
  createAgentBridge,
  levelFromRules,
} from "@/lib/behaviors-agent"
import { AgentContext, useAgent, useAgentActivity } from "@/lib/behaviors-agent-react"
import { useFlip, useLatest, useLeaving } from "@/lib/behaviors-react"
import { cn } from "@/lib/utils"

// Lets AiMY see and work the screen. Wrap a page in AgentProvider; parts
// given an agent id (Combobox, Select, InlineEdit, Tree, SortableList)
// become surfaces AiMY can read and act on, and bridge.tools() hands their
// actions to a model as tools. The person's rules decide what happens, on the
// same scale as an agent backend's (ActionAutonomy's rules, or levelFor):
// ask puts an ActionReview card in AgentAsks until the person answers, tell
// acts and toasts with Undo, log acts quietly. Every change lands in one
// history (ChangeHistory, with no props, shows it). Whatever AiMY touches
// lights up while it works, so its actions are never invisible.

type AgentProviderProps = {
  children: React.ReactNode
  /** The person's rules per action (ActionAutonomy's value), by the tool's full name: "surface__action" or "surface.action". */
  rules?: ActionRule[]
  /**
   * Called with the rules a person's "Do it and stop asking" makes (and with the old ones when they take it
   * back from the toast). Without it, AgentAsks offers no stop-asking: there'd be nowhere to keep the choice.
   */
  onRulesChange?: (rules: ActionRule[]) => void
  /** Or the level per surface id and action, with the call's values; it wins over rules. */
  levelForId?: (surfaceId: string, action: string, params: Record<string, unknown>) => AutonomyLevel | undefined
  /** @deprecated The old name of levelForId (the bridge's own levelFor takes the surface, not its id). */
  levelFor?: (surfaceId: string, action: string, params: Record<string, unknown>) => AutonomyLevel | undefined
  /** Offer the actions to the browser's own agent too (WebMCP), where supported. */
  webmcp?: boolean
  /** Use your own bridge (to share it with a command bar or a test). */
  bridge?: AgentBridge
  /** The page's change history; one is kept for you when it isn't given. */
  history?: ChangeHistoryStore
  /** Ctrl+Z (Cmd+Z) outside a text field takes back the last change made through the bridge. Default true. */
  undoShortcut?: boolean
}

type Pending = AgentRequest & { id: number; resolve: (answer: AgentApproval) => void; owner: object }
// Every answer a person gave on this page, oldest first: how many go-aheads in a row each tool has had.
const answered: Answered[] = []
// The rules and where to keep a change to them, for AgentAsks' "Do it and stop asking".
const RulesContext = createContext<{ rules: ActionRule[]; onRulesChange?: (rules: ActionRule[]) => void }>({ rules: [] })
let pendingId = 0
const listeners = new Set<(p: Pending[]) => void>()
let pending: Pending[] = []
const setPending = (next: Pending[]) => {
  pending = next
  listeners.forEach((l) => l(pending))
}

/** What a change says in the history: the sentence without who did it ("Chose Atlas Energy in Company"). */
const labelOf = (a: AgentActivity) => {
  const s = a.sentence.replace(/^\S+\s/, "").replace(/\.$/, "")
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/**
 * A toast is a receipt (a title of 40 characters at most, one short line): "AiMY changed Company", with
 * what it did as the line. The actor is the sentence's first word, so a bridge given another name keeps it.
 */
const receipt = (a: AgentActivity) => {
  const actor = a.sentence.split(" ")[0] || "AiMY"
  const title = `${actor} changed ${a.label}`
  return { title: title.length <= 40 ? title : `${actor} made a change`, sub: a.sentence.replace(/\.$/, "") }
}

export function AgentProvider({ children, rules, onRulesChange, levelForId, levelFor: oldLevelFor, webmcp, bridge: given, history: givenHistory, undoShortcut = true }: AgentProviderProps) {
  const levelFor = levelForId ?? oldLevelFor
  const latest = useLatest({ levelFor, rules })
  const [owner] = useState(() => ({}))
  const [ownHistory] = useState(() => createChangeHistory())
  const history = givenHistory ?? ownHistory
  const [bridge] = useState(
    () =>
      given ??
      createAgentBridge({
        levelFor: (s, a, p) => latest.current.levelFor?.(s.id, a, p) ?? (latest.current.rules ? levelFromRules(latest.current.rules)(s, a, p) : undefined),
        approve: (req) => new Promise<AgentApproval>((resolve) => setPending([...pending, { ...req, id: ++pendingId, resolve, owner }])),
        onActivity: (e: AgentActivity) => {
          if (e.status !== "done" || e.level !== "tell") return
          const { title, sub } = receipt(e)
          toast(title, { sub, ...(e.undo ? { onUndo: () => void e.undo?.() } : {}) })
        },
      })
  )
  // Every change made through the bridge goes into the one history, with its Undo; one taken back
  // anywhere (Ctrl+Z, AgentLog, the toast) shows as taken back there too, and is never undone twice.
  useEffect(() => {
    const seen = new Map<string, string>()
    const sync = () => {
      for (const a of [...bridge.get().activity].reverse()) {
        if (a.status === "done" && !seen.has(a.id)) {
          const undo = a.undo
          seen.set(a.id, history.record({ by: a.by, label: labelOf(a), at: a.at, ...(undo ? { undo: () => undo() } : {}) }))
        } else if (a.status === "undone" && seen.has(a.id)) history.settle(seen.get(a.id)!)
      }
    }
    sync()
    return bridge.subscribe(sync)
  }, [bridge, history])
  useEffect(() => (webmcp ? bridge.registerWebMCP() : undefined), [bridge, webmcp])
  // Leaving the page answers its open asks with no, so they don't show up on the next page and the
  // model's call doesn't wait for ever.
  useEffect(
    () => () => {
      const mine = pending.filter((p) => p.owner === owner)
      if (!mine.length) return
      setPending(pending.filter((p) => p.owner !== owner))
      for (const p of mine) p.resolve(false)
    },
    [owner]
  )
  // One undo for the whole page: what AiMY did and what you ran, newest first.
  useEffect(() => {
    if (!undoShortcut) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "z" || !(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.defaultPrevented) return
      const t = e.target as HTMLElement | null
      if (t?.closest("input,textarea,select,[contenteditable]:not([contenteditable=false])")) return
      e.preventDefault()
      void bridge.undoLast().then((done) => done && toast("Taken back", { sub: done.sentence.replace(/\.$/, "") }))
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [bridge, undoShortcut])
  return (
    <AgentContext value={bridge}>
      <RulesContext value={{ rules: rules ?? [], onRulesChange }}>
        <ChangeHistoryContext value={history}>{children}</ChangeHistoryContext>
      </RulesContext>
    </AgentContext>
  )
}

const useLeavingAsks = (list: Pending[]) => useLeaving(list, (p) => String(p.id))

/** One ask as the card ActionReview draws: the question, the exact values, the action's verb. */
function reviewOf(p: Pending): ReviewAction {
  const action = Object.hasOwn(p.surface.actions, p.action) ? p.surface.actions[p.action] : undefined
  const params = action?.params ?? {}
  const values = Object.fromEntries(Object.entries(p.params).filter(([, v]) => v !== undefined && v !== null && v !== ""))
  // Values can be changed when the action can be undone; what can't be undone is go ahead or don't.
  const editable = action?.undoable !== false && Object.keys(values).length > 0
  // The question is the action as a command, not the past-tense receipt: "Set the value in Deal?"
  // One chosen value reads into it, as the command bar says it: "Choose an option" asks "Choose Kestrel Logistics".
  const only = Object.values(p.params).filter((v) => typeof v === "string")
  const placeholder = / (an option|an item|a folder|an owner|a person)\b/
  const said = action?.description ?? actionWords(p.action)
  const what = only.length === 1 && placeholder.test(said) ? said.replace(placeholder, ` ${String(only[0])}`) : said
  const title = what.toLowerCase().includes(p.surface.label.toLowerCase()) ? `${what}?` : `${what} in ${p.surface.label}?`
  return {
    name: p.tool,
    title,
    ...(action?.verb ? { verb: action.verb } : {}),
    args: values,
    // One value is labelled with the part's own name ("Company"); several with what each param is.
    labels: Object.fromEntries(Object.keys(values).map((k, _i, all) => [k, all.length === 1 ? p.surface.label : (params[k]?.description ?? actionWords(k))])),
    allowed: editable ? ["approve", "edit", "reject"] : ["approve", "reject"],
  }
}

const toApproval = (d: ReviewDecision): AgentApproval =>
  d.type === "approve" ? true : d.type === "edit" ? { ok: true, params: d.args } : { ok: false, ...(d.type === "reject" && d.message ? { instead: d.message } : {}) }

/**
 * What AiMY is waiting for the person to answer ("ask" actions), each as an ActionReview card: the
 * action's verb to go ahead, Change it where the action can be undone, or Don't do it with what to do
 * instead, which goes back to AiMY.
 */
export function AgentAsks({ className }: { className?: string }) {
  const [list, setList] = useState<Pending[]>(pending)
  useEffect(() => {
    listeners.add(setList)
    return () => void listeners.delete(setList)
  }, [])
  const { rules, onRulesChange } = use(RulesContext)
  const shown = useLeavingAsks(list)
  if (!shown.length) return null
  const answer = (p: Pending, d: ReviewDecision) => {
    answered.push({ name: p.tool, decision: d.type })
    p.resolve(toApproval(d))
    setPending(pending.filter((x) => x.id !== p.id))
  }
  // "Do it and stop asking": the rules with this tool set to act and tell, kept by the app; Undo puts them back.
  const stop = onRulesChange
    ? (a: ReviewAction) => {
        const before = rules
        onRulesChange(stopAsking(before, a.name))
        return () => onRulesChange(before)
      }
    : undefined
  return (
    <ul data-slot="agent-asks" aria-label="Waiting for your answer" className={cn("flex flex-col gap-2", className)}>
      {shown.map(({ item: p, leaving }) => (
        <li
          key={p.id}
          aria-hidden={leaving || undefined}
          className={cn(
            "grid transition-[grid-template-rows,opacity,translate] duration-(--t-slow) ease-out starting:translate-y-1 starting:opacity-0",
            leaving ? "pointer-events-none grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]"
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <ActionReview
              actions={[reviewOf(p)]}
              onSubmit={([d]) => d && answer(p, d)}
              onStopAsking={stop}
              approvedInARow={(a) => approvedInARow(answered, a.name)}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

const WORDS: Record<AgentActivity["status"], string> = {
  asked: "Waiting for you",
  done: "Done",
  refused: "You said no",
  failed: "Didn't work",
  undone: "Taken back",
}

/** What AiMY did on this screen, newest first, each with Undo while it can be taken back. */
export function AgentLog({ className, limit = 8, everyone }: { className?: string; limit?: number; /** Also list what the person ran from the command bar. */ everyone?: boolean }) {
  const { activity: all } = useAgentActivity()
  const activity = everyone ? all : all.filter((a) => a.by === "aimy")
  const flipRef = useFlip<HTMLOListElement>(activity.map((a) => a.id + a.status).join(","), { enter: true })
  if (!activity.length) return <p className={cn("text-meta text-ink-secondary", className)}>Nothing yet. What AiMY does here shows up in this list.</p>
  return (
    <ol ref={flipRef} data-slot="agent-log" aria-label={everyone ? "What changed" : "What AiMY did"} className={cn("flex flex-col gap-1", className)}>
      {activity.slice(0, limit).map((a) => (
        <li key={a.id} data-flip={a.id} className="flex items-baseline gap-3 rounded-md px-2 py-1.5 text-meta">
          <span className="min-w-0 flex-1 text-ink">{a.sentence}</span>
          <span
            key={a.status}
            className={cn(
              "shrink-0 text-2xs font-semibold transition-[opacity,translate] duration-(--t-base) ease-out starting:translate-y-0.5 starting:opacity-0",
              a.status === "done" ? "text-ok-text" : a.status === "failed" || a.status === "refused" ? "text-err-text" : "text-ink-secondary"
            )}
          >
            {WORDS[a.status]}
          </span>
          {a.status === "done" && a.undo ? (
            <Button size="sm" variant="text" aria-label={`Undo: ${labelOf(a)}`} onClick={() => void a.undo?.()} className="shrink-0">
              <Undo2 aria-hidden="true" strokeWidth={2} />
              Undo
            </Button>
          ) : null}
        </li>
      ))}
    </ol>
  )
}

export { useAgent, useAgentActivity, useAgentHistory }
export { useAgentSurface, useCommand } from "@/lib/behaviors-agent-react"
