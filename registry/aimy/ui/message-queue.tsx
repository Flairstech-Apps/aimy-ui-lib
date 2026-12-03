"use client"

import { Clock, Pencil, Send, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { IconButton } from "@/components/icon-button"
import { Input } from "@/components/input"
import { toast } from "@/components/toast"
import { cn } from "@/lib/utils"
import { useAnnounce } from "@/lib/announce"

// What a person types while AiMY is still working: LangChain's message queue
// pattern. The composer stays open during a run; what is sent then waits here,
// above the composer, saying it goes after this run. Each waiting message can
// be changed or taken out (toast with Undo), or sent now, which stops the run
// first. When the run ends, the first one goes, then the next after that run.
//
//   const queue = useMessageQueue(stream.isLoading, (text) => ask(text))
//   <QueuedMessages queue={queue} onSendNow={(id) => { stream.stop(); queue.sendNow(id) }} />
//   <Composer onSubmit={(t) => (stream.isLoading ? queue.add(t) : ask(t))} generating={stream.isLoading} … />

export type Queued = { id: string; text: string }

/** Holds what the person sends while AiMY works, and sends it, one per run, when AiMY is free. */
export function useMessageQueue(busy: boolean, send: (text: string) => void) {
  const [items, setItems] = useState<Queued[]>([])
  const seq = useRef(0)
  const sendRef = useRef(send)
  useEffect(() => {
    sendRef.current = send
  })
  // When the run ends, the first waiting message goes; it starts the next run, so the rest wait for that one.
  useEffect(() => {
    if (busy || !items.length) return
    // Next tick, so the run's own end has settled before the next message starts one.
    const t = window.setTimeout(() => {
      const [first, ...rest] = items
      setItems(rest)
      sendRef.current(first!.text)
    })
    return () => window.clearTimeout(t)
  }, [busy, items])
  return {
    items,
    add: (text: string) => {
      const t = text.trim()
      if (t) setItems((q) => [...q, { id: `q${++seq.current}`, text: t }])
    },
    edit: (id: string, text: string) => setItems((q) => q.map((m) => (m.id === id ? { ...m, text } : m))),
    remove: (id: string) => setItems((q) => q.filter((m) => m.id !== id)),
    restore: (all: Queued[]) => setItems(all),
    /** Sends this one now, ahead of the rest. Stop the run first. */
    sendNow: (id: string) =>
      setItems((q) => {
        const m = q.find((x) => x.id === id)
        return m ? [m, ...q.filter((x) => x.id !== id)] : q
      }),
  }
}

type QueuedMessagesProps = {
  queue: ReturnType<typeof useMessageQueue>
  /** Stops the run and sends this message now. Leave out to only queue. */
  onSendNow?: (id: string) => void
  className?: string
}

export function QueuedMessages({ queue, onSendNow, className }: QueuedMessagesProps) {
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const waiting = queue.items.length
  useAnnounce(waiting ? (waiting === 1 ? "Sends after this run" : `${waiting} messages send after this run, one at a time`) : undefined)
  if (!queue.items.length) return null
  return (
    <section data-slot="queued-messages" aria-label="Waiting to send" className={cn("flex flex-col gap-1.5", className)}>
      <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
        {queue.items.length === 1 ? "Sends after this run" : `${queue.items.length} messages send after this run, one at a time`}
      </p>
      <ol className="flex flex-col gap-1.5">
        {queue.items.map((m) => (
          <li
            key={m.id}
            className="flex items-center gap-2 rounded-lg border border-edge bg-w03 py-1 ps-3 pe-1 transition-[opacity,translate] duration-(--t-slow) ease-out starting:translate-y-1 starting:opacity-0"
          >
            {editing === m.id ? (
              <form
                className="min-w-0 flex-1"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (draft.trim()) queue.edit(m.id, draft.trim())
                  setEditing(null)
                }}
              >
                <Input
                  variant="line"
                  aria-label="Change the waiting message"
                  autoFocus
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={() => {
                    if (draft.trim()) queue.edit(m.id, draft.trim())
                    setEditing(null)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setEditing(null)
                  }}
                />
              </form>
            ) : (
              <p className="min-w-0 flex-1 text-xs text-ink [overflow-wrap:anywhere]">{m.text}</p>
            )}
            <span className="flex shrink-0 items-center">
              {onSendNow ? (
                <IconButton size="sm" variant="toolbar" label="Stop AiMY and send this now" onClick={() => onSendNow(m.id)}>
                  <Send aria-hidden="true" />
                </IconButton>
              ) : null}
              <IconButton
                size="sm"
                variant="toolbar"
                label="Change this message"
                onClick={() => {
                  setDraft(m.text)
                  setEditing(m.id)
                }}
              >
                <Pencil aria-hidden="true" />
              </IconButton>
              <IconButton
                size="sm"
                variant="toolbar"
                label="Don't send this"
                onClick={() => {
                  const was = queue.items
                  queue.remove(m.id)
                  toast("Won't send it", { sub: m.text, onUndo: () => queue.restore(was) })
                }}
              >
                <X aria-hidden="true" />
              </IconButton>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
