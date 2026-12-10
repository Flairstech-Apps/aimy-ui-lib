// From AiMY UI (@aimy/notification-center). To update: npx shadcn@latest add @aimy/notification-center --overwrite
"use client"

import * as Primitive from "@/lib/popover-primitive"
import { useRef, useState } from "react"
import { AimyMark } from "@/components/aimy-mark"
import { Skeleton } from "@/components/skeleton"
import { NotificationBell, type BellPing } from "@/components/notification-bell"
import { cn } from "@/lib/utils"

// The bell and what it opens: Sales' panel (.ntf-panel, your call on 28 Oct).
// "Needs you" with the unread count and "Mark all read", then a row per thing:
// a severity dot (red, amber, brand) beside its type in words, when, one
// sentence, and the one thing to do about it. Sales fades a read row to 45%;
// here a read row keeps its ink, its dot goes hollow and its time says
// "read". At the foot, one question for AiMY. Below 520px of the window the
// panel spans the width under the bar.
//
//   <NotificationCenter items={rows} ping={ping} onMarkAllRead={readAll}
//     onAsk={() => ask("What should I do first?")} />
//
// From Origin's plan (10 Dec 2026), for any product whose bell holds more
// than one kind of thing: rows can name a section ("Needs you", "Updates"),
// and each section gets its heading in the order the rows first name it; the
// panel says when it is loading or failed (with Try again) and takes its own
// empty words; a "Show all" foot goes to the full list; and a row's `at` (an
// ISO date) gives the full date and time on hover, beside the short `when`.
//
//   <NotificationCenter items={rows} status={loading ? "loading" : error ? "failed" : "ready"}
//     onRetry={reload} empty="Nothing new since this morning." onShowAll={() => go("/inbox")} />

export type NotificationItem = {
  id: string
  /** What it is, in words: "Callback overdue". */
  type: string
  when: string
  /** The exact time, as an ISO date: shown in full on hover and given to assistive tech. */
  at?: string
  /** The heading this row sits under: "Needs you", "Updates". Rows without one sit under the panel's head. */
  section?: string
  body: React.ReactNode
  /** 1 needs you now, 2 soon, 3 for your information. */
  severity?: 1 | 2 | 3
  read?: boolean
  action?: { label: string; onClick: () => void }
}

type NotificationCenterProps = {
  items: NotificationItem[]
  /** Something just finished: the bell rings and says it (NotificationBell). */
  ping?: BellPing
  onMarkAllRead?: () => void
  /** The foot's question for AiMY. */
  onAsk?: () => void
  askLabel?: string
  /** Called when the panel opens or closes. */
  onOpenChange?: (open: boolean) => void
  /** loading draws placeholder rows; failed says so, with Try again when onRetry is given. Default ready. */
  status?: "ready" | "loading" | "failed"
  onRetry?: () => void
  /** What the panel says with nothing in it. Default "Nothing is waiting on you." */
  empty?: React.ReactNode
  /** A foot that goes to the full list. */
  onShowAll?: () => void
  /** Default "Show all". */
  showAllLabel?: string
  /** The head's words. Default "Needs you", or "Notifications" when the rows name sections (one is "Needs you"). */
  title?: string
}

const fullDate = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? undefined
    : new Intl.DateTimeFormat(undefined, { dateStyle: "full", timeStyle: "short" }).format(d)
}

/** Rows grouped by their section, in the order the sections first appear. */
function bySection(items: NotificationItem[]) {
  const groups: { section?: string; rows: NotificationItem[] }[] = []
  for (const n of items) {
    const g = groups.find((x) => x.section === n.section)
    if (g) g.rows.push(n)
    else groups.push({ section: n.section, rows: [n] })
  }
  return groups
}

export function NotificationCenter({
  items,
  ping,
  onMarkAllRead,
  onAsk,
  askLabel = "Ask AiMY what to do first",
  onOpenChange,
  status = "ready",
  onRetry,
  empty = "Nothing is waiting on you.",
  onShowAll,
  showAllLabel = "Show all",
  title,
}: NotificationCenterProps) {
  const head = title ?? (items.some((i) => i.section) ? "Notifications" : "Needs you")
  const [open, setOpenState] = useState(false)
  const anchor = useRef<HTMLSpanElement>(null)
  const setOpen = (o: boolean) => {
    setOpenState(o)
    onOpenChange?.(o)
  }
  const unread = items.filter((i) => !i.read).length
  return (
    <Primitive.Root open={open} onOpenChange={setOpen}>
      <Primitive.Anchor asChild>
        <span ref={anchor} className="inline-flex">
          <NotificationBell count={unread} open={open} ping={ping} onClick={() => setOpen(!open)} />
        </span>
      </Primitive.Anchor>
      <Primitive.Portal>
        <Primitive.Content
          align="end"
          sideOffset={8}
          collisionPadding={12}
          className="t-dropdown ntf-panel z-(--z-popover)"
          aria-label="Notifications"
          // The bell is the anchor, not a trigger: pressing it is not "outside".
          onInteractOutside={(e) => {
            if (anchor.current?.contains(e.target as Node)) e.preventDefault()
          }}
          // With no trigger, focus would drop to the page on Escape or a row's action: back to the bell.
          onCloseAutoFocus={(e) => {
            const a = document.activeElement
            if (a && a !== document.body && !a.closest("[data-slot=notification-center]")) return
            e.preventDefault()
            requestAnimationFrame(() => anchor.current?.querySelector<HTMLElement>("button")?.focus())
          }}
          data-slot="notification-center"
        >
          <div className="ntf-head">
            <b>{head}</b>
            {unread ? <span className="ntf-count">{unread}</span> : null}
            {onMarkAllRead && unread ? (
              <button
                type="button"
                className="ntf-clear"
                onClick={(e) => {
                  // The button goes once nothing is unread; focus stays in the panel, on its first row.
                  const panel = e.currentTarget.closest<HTMLElement>("[data-slot=notification-center]")
                  onMarkAllRead()
                  requestAnimationFrame(() =>
                    (panel?.querySelector<HTMLElement>(".ntf-list button, .ntf-list a") ?? panel)?.focus()
                  )
                }}
              >
                Mark all read
              </button>
            ) : null}
          </div>
          {status === "loading" ? (
            <div className="ntf-wait" aria-busy="true" aria-label="Loading notifications">
              {[0, 1, 2].map((i) => (
                <div key={i} className="ntf-row">
                  <span className="ntf-sev" aria-hidden="true" />
                  <div className="ntf-row-main flex flex-col gap-2">
                    <Skeleton className="h-3 w-2/5" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : status === "failed" ? (
            <div className="ntf-empty" role="alert">
              <p>Notifications couldn&apos;t load. Nothing was marked read.</p>
              {onRetry ? (
                <button type="button" className="ntf-row-cta mt-2" onClick={onRetry}>
                  Try again
                </button>
              ) : null}
            </div>
          ) : items.length ? (
            bySection(items).map((g) => (
              <section key={g.section ?? ""} className="ntf-section" aria-label={g.section}>
                {g.section ? <h3 className="ntf-section-head">{g.section}</h3> : null}
                <ul className="ntf-list">
                  {g.rows.map((n) => (
                    <li key={n.id} className={cn("ntf-row", n.read && "is-read")}>
                      <span className={cn("ntf-sev", n.severity && `p${n.severity}`)} aria-hidden="true" />
                      <div className="ntf-row-main">
                        <div className="ntf-row-head">
                          <span className="ntf-row-type">{n.type}</span>
                          <span className="ntf-row-when">
                            {n.at ? (
                              <time dateTime={n.at} title={fullDate(n.at)}>
                                {n.when}
                              </time>
                            ) : (
                              n.when
                            )}
                            {n.read ? " · read" : ""}
                          </span>
                        </div>
                        <p className="ntf-row-body">{n.body}</p>
                        {n.action ? (
                          <button
                            type="button"
                            className="ntf-row-cta"
                            onClick={() => {
                              setOpen(false)
                              n.action?.onClick()
                            }}
                          >
                            {n.action.label}
                          </button>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          ) : (
            <p className="ntf-empty">{empty}</p>
          )}
          {onShowAll && status === "ready" ? (
            <div className="ntf-foot">
              <button
                type="button"
                className="ntf-foot-btn"
                onClick={() => {
                  setOpen(false)
                  onShowAll()
                }}
              >
                {showAllLabel}
              </button>
            </div>
          ) : null}
          {onAsk && items.length && status === "ready" ? (
            <div className="ntf-foot">
              <button
                type="button"
                className="ntf-foot-btn"
                onClick={() => {
                  setOpen(false)
                  onAsk()
                }}
              >
                <AimyMark title="" />
                {askLabel}
              </button>
            </div>
          ) : null}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
