"use client"

import { Undo2 } from "lucide-react"
import { useState, useSyncExternalStore } from "react"
import { Button } from "@/components/button"
import { Segmented } from "@/components/segmented"
import { toast } from "@/components/toast"
import { cn } from "@/lib/utils"

// One history of what changed on a screen and who changed it, AiMY or the
// person, each with its own Undo (Vercel UI SDK's per-source history). "Take
// back AiMY's changes" undoes only AiMY's, newest first, and leaves the
// person's own edits alone. The app records each change once, with how to
// take it back; the agent bridge's actions and the person's edits go in the
// same list.
//
//   const history = createChangeHistory()
//   history.record({ by: "person", label: "Stage set to Negotiation", undo: () => setStage(was) })
//   <ChangeHistory history={history} />
//   const bridge = createAgentBridge({ onActivity: (a) => a.status === "done" && a.by === "aimy" &&
//     history.record({ by: "aimy", label: a.sentence, undo: a.undo }) })

export type ChangeBy = "aimy" | "person"

export type Change = {
  id: string
  by: ChangeBy
  /** What changed, as a sentence: "Stage set to Negotiation". */
  label: string
  at: number
  undo?: () => void | Promise<void>
  undone?: boolean
}

/** A store of changes, newest first; record, undo one, or undo everything one side did. */
export function createChangeHistory(limit = 100) {
  let list: Change[] = []
  let seq = 0
  const subs = new Set<() => void>()
  const emit = () => subs.forEach((f) => f())
  const set = (next: Change[]) => {
    list = next
    emit()
  }
  const history = {
    subscribe: (f: () => void) => {
      subs.add(f)
      return () => void subs.delete(f)
    },
    list: () => list,
    record(c: Omit<Change, "id" | "at"> & { at?: number }) {
      const entry: Change = { ...c, id: `c${++seq}`, at: c.at ?? Date.now() }
      set([entry, ...list].slice(0, limit))
      return entry.id
    },
    async undo(id: string) {
      const c = list.find((x) => x.id === id)
      if (!c || c.undone || !c.undo) return false
      await c.undo()
      set(list.map((x) => (x.id === id ? { ...x, undone: true } : x)))
      return true
    },
    /** Undoes everything one side did that can still be undone, newest first. Returns how many. */
    async undoAll(by: ChangeBy) {
      let n = 0
      for (const c of list.filter((x) => x.by === by && !x.undone && x.undo)) if (await history.undo(c.id)) n++
      return n
    },
  }
  return history
}

export type ChangeHistoryStore = ReturnType<typeof createChangeHistory>

/** The changes, live. */
export function useChangeHistory(history: ChangeHistoryStore) {
  return useSyncExternalStore(history.subscribe, history.list, history.list)
}

const time = (at: number) => new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })

export function ChangeHistory({ history, className }: { history: ChangeHistoryStore; className?: string }) {
  const all = useChangeHistory(history)
  const [show, setShow] = useState<"all" | ChangeBy>("all")
  const list = show === "all" ? all : all.filter((c) => c.by === show)
  const aimyOpen = all.filter((c) => c.by === "aimy" && !c.undone && c.undo).length
  return (
    <section data-slot="change-history" aria-label="What changed" className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          label="Whose changes"
          value={show}
          onValueChange={(v) => setShow(v as typeof show)}
          options={[
            { value: "all", label: "Everyone" },
            { value: "person", label: "You" },
            { value: "aimy", label: "AiMY" },
          ]}
        />
        {aimyOpen ? (
          <Button
            size="sm"
            onClick={async () => {
              const n = await history.undoAll("aimy")
              toast(n === 1 ? "Took back AiMY's change" : `Took back AiMY's ${n} changes`, { sub: "Your own changes are as you left them" })
            }}
          >
            <Undo2 aria-hidden="true" />
            Take back AiMY&apos;s changes
          </Button>
        ) : null}
      </div>
      {list.length ? (
        <ol className="flex flex-col divide-y divide-hairline rounded-lg border border-edge bg-card">
          {list.map((c) => (
            <li key={c.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5 text-xs">
              <span className="min-w-0 flex-1 basis-56 text-ink [overflow-wrap:anywhere]">
                <span className={cn("font-semibold", c.by === "aimy" ? "text-ai-ink" : "text-ink")}>
                  {c.by === "aimy" ? "AiMY" : "You"}
                </span>
                {": "}
                {c.label}
              </span>
              <span className="text-ink-secondary tabular-nums" suppressHydrationWarning>
                {time(c.at)}
              </span>
              {c.undone ? (
                <span className="font-semibold text-ink-secondary">Taken back</span>
              ) : c.undo ? (
                <Button size="sm" variant="text" onClick={() => history.undo(c.id)}>
                  Undo
                </Button>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-xs text-ink-secondary">{show === "aimy" ? "AiMY hasn't changed anything here." : "Nothing has changed yet."}</p>
      )}
    </section>
  )
}
