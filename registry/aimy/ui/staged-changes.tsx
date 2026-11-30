"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { AimyMark } from "@/components/aimy-mark"
import { Button } from "@/components/button"
import { toast } from "@/components/toast"
import { cn } from "@/lib/utils"

// AiMY's suggested values, tried on the real fields: Vercel UI SDK's staged
// changes, in AiMY's words. Instead of a card describing a change, AiMY fills
// the form itself; each field it changed says so under it ("AiMY changed this
// from Draft") with Keep and Put back, and a bar says how many fields AiMY
// filled with Keep all and Put all back. Nothing is saved until the person
// keeps it; putting back restores exactly what was there. The person can
// still edit a staged field: their edit keeps it.
//
//   <StagingProvider>
//     <StagedBar />
//     <Field label="Stage"><Select value={stage.value} onValueChange={stage.set} … /></Field>
//     <StagedNote field={stage} />
//   </StagingProvider>
//   const stage = useStaged("stage", { label: "Stage", value, onChange: setValue })
//   const { stage: suggest } = useStaging()
//   suggest([{ id: "stage", value: "Negotiation" }])     // from an agent action

type Entry = { id: string; label: string; before: unknown; after: unknown }
type Field = { label: string; value: unknown; onChange: (v: unknown) => void; show?: (v: unknown) => string }

type Ctx = {
  entries: Entry[]
  register: (id: string, field: Field) => () => void
  stage: (changes: { id: string; value: unknown }[]) => number
  keep: (id?: string) => void
  putBack: (id?: string) => void
  touched: (id: string) => void
  fields: React.RefObject<Map<string, Field>>
}

const StagingContext = createContext<Ctx | null>(null)

const said = (f: Field | undefined, v: unknown) =>
  f?.show ? f.show(v) : v === "" || v === null || v === undefined ? "empty" : typeof v === "object" ? JSON.stringify(v) : String(v)

export function StagingProvider({ children }: { children: React.ReactNode }) {
  const fields = useRef(new Map<string, Field>())
  const [entries, setEntries] = useState<Entry[]>([])
  // The newest entries, for the handlers that act on the fields (never inside a state updater).
  const current = useRef<Entry[]>([])
  useEffect(() => {
    current.current = entries
  }, [entries])

  const register = useCallback((id: string, field: Field) => {
    fields.current.set(id, field)
    return () => void fields.current.delete(id)
  }, [])

  /** Puts AiMY's values into the real fields; returns how many it changed. */
  const stage = useCallback((changes: { id: string; value: unknown }[]) => {
    const made: Entry[] = []
    for (const c of changes) {
      const f = fields.current.get(c.id)
      if (!f || Object.is(f.value, c.value)) continue
      made.push({ id: c.id, label: f.label, before: f.value, after: c.value })
      f.onChange(c.value)
    }
    if (made.length)
      setEntries((es) => {
        const keep = es.filter((e) => !made.some((m) => m.id === e.id))
        // A field staged twice still puts back to what the person had.
        return [...keep, ...made.map((m) => ({ ...m, before: es.find((e) => e.id === m.id)?.before ?? m.before }))]
      })
    return made.length
  }, [])

  const keep = useCallback((id?: string) => setEntries((es) => (id ? es.filter((e) => e.id !== id) : [])), [])

  const putBack = useCallback((id?: string) => {
    for (const e of current.current) if (!id || e.id === id) fields.current.get(e.id)?.onChange(e.before)
    setEntries((es) => (id ? es.filter((e) => e.id !== id) : []))
  }, [])

  // The person's own edit to a staged field means they took it: it stops being AiMY's.
  const touched = useCallback((id: string) => setEntries((es) => es.filter((e) => e.id !== id)), [])

  const value = useMemo(() => ({ entries, register, stage, keep, putBack, touched, fields }), [entries, register, stage, keep, putBack, touched])
  return <StagingContext value={value}>{children}</StagingContext>
}

/** Staging for the whole form: stage AiMY's values, keep or put back all of them. */
export function useStaging() {
  const ctx = useContext(StagingContext)
  if (!ctx) throw new Error("useStaging needs a StagingProvider around it.")
  return { entries: ctx.entries, stage: ctx.stage, keepAll: () => ctx.keep(), putAllBack: () => ctx.putBack() }
}

/**
 * One field that AiMY can fill. Pass the field's value and setter; use the returned `set` for the
 * person's own edits, so staging knows the person took the value.
 */
export function useStaged(id: string, field: Field) {
  const ctx = useContext(StagingContext)
  const latest = useRef(field)
  useEffect(() => {
    latest.current = field
  })
  useEffect(
    () =>
      ctx?.register(id, {
        get label() {
          return latest.current.label
        },
        get value() {
          return latest.current.value
        },
        onChange: (v) => latest.current.onChange(v),
        show: (v) => (latest.current.show ? latest.current.show(v) : said(undefined, v)),
      }),
    [ctx, id]
  )
  const entry = ctx?.entries.find((e) => e.id === id)
  return {
    id,
    value: field.value,
    staged: entry,
    set: (v: unknown) => {
      field.onChange(v)
      if (entry) ctx?.touched(id)
    },
    keep: () => ctx?.keep(id),
    putBack: () => ctx?.putBack(id),
    show: (v: unknown) => (field.show ? field.show(v) : said(undefined, v)),
  }
}

/** Under a field AiMY changed: what it was, and Keep or Put back. Draws nothing when the field isn't staged. */
export function StagedNote({ field, className }: { field: ReturnType<typeof useStaged>; className?: string }) {
  if (!field.staged) return null
  return (
    <p
      data-slot="staged-note"
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink transition-[opacity,translate] duration-(--t-slow) ease-out starting:-translate-y-0.5 starting:opacity-0",
        className
      )}
    >
      <span className="flex items-start gap-1.5">
        <span className="flex h-[1lh] shrink-0 items-center">
          <AimyMark title="" className="h-3 w-2.5" />
        </span>
        <span>
          AiMY changed this from <span className="font-semibold">{field.show(field.staged.before)}</span>
        </span>
      </span>
      <span className="flex items-center gap-1">
        <Button size="sm" variant="text" onClick={field.keep}>
          Keep
        </Button>
        <span aria-hidden="true" className="text-ink-secondary">
          ·
        </span>
        <Button size="sm" variant="text" onClick={field.putBack}>
          Put back
        </Button>
      </span>
    </p>
  )
}

/** Above the form while AiMY's values are on it: how many, and Keep all or Put all back (with Undo). */
export function StagedBar({ className }: { className?: string }) {
  const ctx = useContext(StagingContext)
  if (!ctx || !ctx.entries.length) return null
  const n = ctx.entries.length
  return (
    <div
      data-slot="staged-bar"
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-brand-dim px-4 py-2.5 text-meta text-ink transition-[opacity,translate] duration-(--t-slow) ease-out starting:-translate-y-1 starting:opacity-0",
        className
      )}
    >
      <span className="flex min-w-0 flex-1 basis-60 items-start gap-2">
        <span className="flex h-[1lh] shrink-0 items-center">
          <AimyMark title="" className="h-3.5 w-3" />
        </span>
        <span className="font-semibold">
          AiMY filled {n === 1 ? "1 field" : `${n} fields`}. Check {n === 1 ? "it" : "them"}, then keep or put back.
        </span>
      </span>
      <span className="flex gap-2">
        <Button
          size="sm"
          variant="brand"
          onClick={() => {
            ctx.keep()
            toast(n === 1 ? "Kept AiMY's change" : `Kept AiMY's ${n} changes`)
          }}
        >
          Keep all
        </Button>
        <Button
          size="sm"
          onClick={() => {
            const was = ctx.entries
            ctx.putBack()
            toast(n === 1 ? "Put back what you had" : `Put back what you had in ${n} fields`, {
              onUndo: () => ctx.stage(was.map((e) => ({ id: e.id, value: e.after }))),
            })
          }}
        >
          Put all back
        </Button>
      </span>
    </div>
  )
}
