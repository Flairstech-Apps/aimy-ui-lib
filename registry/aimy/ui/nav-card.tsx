"use client"

import { ChevronDown, ChevronRight, ChevronsUpDown, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { AimyMark } from "@/components/aimy-mark"
import { cn } from "@/lib/utils"

// The side nav as a floating card, the visual-identity refresh's Knowledge console nav (Nour's direction B, shell B;
// aimy-refresh-review/REFRESH-LOG.md 1.23), measured from the review build itself. The card holds the whole chrome:
// AiMY's mark and the product (its switcher) with the theme and bell at the top, the pages, the way back and the fold
// button on a hairline, and the account at the foot.
//
// Pages are a quiet list: a 16px icon and the name on one line, a quiet note at the right. A page AiMY noticed
// something on carries AiMY's mark at the right instead, which opens to say what ("10 waiting") while the row is
// hovered or focused. An error is said on a line under the name in the error ink. A group opens from its own row; its
// pages hang under it at the group's name edge, each with its state under its name, and an AiMY fix as a link.
//
// Folding makes it a 56px strip (remembered): the mark, the actions and the icons stay, centred; names are still read;
// each icon's title is its name and note; what needs someone is a 6px dot on its icon; section labels are 20px
// hairlines. The width changes at once and the page beside it slides from where it was, on transform only.
//
//   <NavCard head={<NavCardHead product="Console" onSwitch={…} actions={<NavCardAction label="Notifications" icon={<Bell />} dot />} />}
//     sections={[{ label: "Knowledge", items: [{ id: "review", label: "Review", icon: <Inbox />, need: { text: "10 waiting" } }] }]}
//     current="review" onSelect={go} back={<NavCardBack icon={<MessageSquare />} onClick={chat}>Back to chat</NavCardBack>}
//     account={<NavCardAccount name="Nour Wael" role="Product Design" avatar={<img … />} />} />
export type NavCardItem = {
  id: string
  label: string
  icon?: React.ReactNode
  /** A quiet note at the right (a top-level page), or a line under the name (a group's page). */
  note?: string
  /** What needs someone. "aimy" (the default): AiMY's mark at the right, opening to the text; "err": a line in the error ink. Under a group, "warn" is a line in the warn ink. */
  need?: { text: string; tone?: "aimy" | "warn" | "err" }
  /** Under a group's page: AiMY's fix, a link with its mark. */
  fix?: { label: string; onSelect: () => void }
  href?: string
  children?: NavCardItem[]
}
export type NavCardSection = { label?: string; items: NavCardItem[] }

type NavCardProps = {
  sections: NavCardSection[]
  current?: string
  onSelect?: (id: string) => void
  /** The top: NavCardHead. */
  head?: React.ReactNode
  /** Recent filters: chips that apply a filter, under a heading that opens them. */
  recents?: { label: string; onSelect: () => void }[]
  /** The foot row beside the fold button: NavCardBack. */
  back?: React.ReactNode
  /** Under the foot: NavCardAccount. */
  account?: React.ReactNode
  /** Folding is remembered under this key; recent filters under key + "-recents". */
  foldKey?: string
  label?: string
  className?: string
}

const PREF_EVENT = "aimy-nav-card-pref"
function usePref(key: string) {
  const subscribe = useCallback((onChange: () => void) => {
    window.addEventListener("storage", onChange)
    window.addEventListener(PREF_EVENT, onChange)
    return () => {
      window.removeEventListener("storage", onChange)
      window.removeEventListener(PREF_EVENT, onChange)
    }
  }, [])
  const on = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) === "1"
      } catch {
        return false
      }
    },
    () => false
  )
  const save = (next: boolean) => {
    try {
      localStorage.setItem(key, next ? "1" : "0")
    } catch {
      // Private windows: nothing is kept, and the choice lasts until the page changes.
    }
    window.dispatchEvent(new Event(PREF_EVENT))
  }
  return [on, save] as const
}

export function NavCard({
  sections,
  current,
  onSelect,
  head,
  recents,
  back,
  account,
  foldKey = "aimy-nav-mini",
  label = "Pages",
  className,
}: NavCardProps) {
  const [mini, setMini] = usePref(foldKey)
  const [recentOpen, setRecentOpen] = usePref(`${foldKey}-recents`)
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const ref = useRef<HTMLElement>(null)
  const beside = useRef<DOMRect | null>(null)

  const fold = () => {
    // Where the page beside it is now, so it can slide from there once the width has changed.
    beside.current = ref.current?.nextElementSibling?.getBoundingClientRect() ?? null
    setMini(!mini)
  }
  useLayoutEffect(() => {
    const was = beside.current
    beside.current = null
    const page = ref.current?.nextElementSibling as HTMLElement | null
    if (!was || !page || typeof page.animate !== "function") return
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const css = getComputedStyle(document.documentElement)
    const ms = parseFloat(css.getPropertyValue(mini ? "--duration-close" : "--duration-open")) || 0
    const easing = css.getPropertyValue("--ease-open").trim() || "ease-out"
    const dx = was.left - page.getBoundingClientRect().left
    if (ms && dx) page.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: ms, easing })
  }, [mini])

  const pick = (item: NavCardItem) => (e: React.MouseEvent) => {
    if (!onSelect) return
    if (item.href) e.preventDefault()
    onSelect(item.id)
  }

  const sub = (item: NavCardItem) => {
    const state = item.need ?? (item.note ? { text: item.note, tone: undefined } : null)
    const Tag = item.href ? "a" : "button"
    return (
      <li key={item.id}>
        <Tag
          {...(item.href ? { href: item.href } : { type: "button" as const })}
          className="navc-sub"
          aria-current={item.id === current ? "page" : undefined}
          onClick={pick(item)}
        >
          <span className="navc-sub-name">{item.label}</span>
          {state ? <span className={cn("navc-sub-state", state.tone && `is-${state.tone}`)}>{state.text}</span> : null}
        </Tag>
        {item.fix ? (
          <button type="button" className="navc-fix" onClick={item.fix.onSelect}>
            <AimyMark title="" className="navc-fix-mark" />
            <span>{item.fix.label}</span>
            <ChevronRight aria-hidden="true" strokeWidth={2} className="navc-fix-go" />
          </button>
        ) : null}
      </li>
    )
  }

  const row = (item: NavCardItem) => {
    const kids = item.children?.length ? item.children : null
    const expanded = kids ? (open[item.id] ?? kids.some((k) => k.id === current)) : false
    const need = item.need ? { ...item.need, tone: item.need.tone ?? "aimy" } : null
    const tip = [item.label, need?.text ?? item.note].filter(Boolean).join(" · ")
    const inner = (
      <>
        <span className="navc-icon" aria-hidden="true">
          {item.icon}
        </span>
        <span className="navc-name">{item.label}</span>
        {need?.tone === "aimy" ? (
          <span className="navc-aimy">
            <AimyMark title="" className="navc-aimy-mark" />
            <span className="navc-aimy-text">{need.text}</span>
          </span>
        ) : item.note && !kids && !need ? (
          <span className="navc-note">{item.note}</span>
        ) : null}
        {need && need.tone !== "aimy" ? <span className={cn("navc-need", `is-${need.tone}`)}>{need.text}</span> : null}
        {kids ? <ChevronRight aria-hidden="true" strokeWidth={2} className="navc-chev" /> : null}
      </>
    )
    const common = {
      className: "navc-row",
      "data-need": need?.tone,
      title: mini ? tip : undefined,
    }
    return (
      <li key={item.id}>
        {kids ? (
          <button
            type="button"
            {...common}
            aria-expanded={expanded}
            onClick={() => setOpen((o) => ({ ...o, [item.id]: !expanded }))}
          >
            {inner}
          </button>
        ) : item.href ? (
          <a href={item.href} {...common} aria-current={item.id === current ? "page" : undefined} onClick={pick(item)}>
            {inner}
          </a>
        ) : (
          <button
            type="button"
            {...common}
            aria-current={item.id === current ? "page" : undefined}
            onClick={pick(item)}
          >
            {inner}
          </button>
        )}
        {kids && expanded && !mini ? <ul className="navc-kids">{kids.map(sub)}</ul> : null}
      </li>
    )
  }

  return (
    <nav
      ref={ref}
      aria-label={label}
      data-slot="nav-card"
      data-mini={mini || undefined}
      className={cn("navc", className)}
    >
      {head}
      <div className="navc-scroll">
        {sections.map((s, i) => (
          <div key={s.label ?? i} className="navc-section">
            {s.label ? <h2 className="navc-label">{s.label}</h2> : null}
            <ul className="navc-list">{s.items.map(row)}</ul>
          </div>
        ))}
        {recents?.length && !mini ? (
          <div className="navc-section">
            <button
              type="button"
              className="navc-label navc-recents-head"
              aria-expanded={recentOpen}
              onClick={() => setRecentOpen(!recentOpen)}
            >
              Recent filters
              <ChevronRight aria-hidden="true" strokeWidth={2} />
            </button>
            {recentOpen ? (
              <div className="navc-chips">
                {recents.map((r) => (
                  <button key={r.label} type="button" className="navc-chip" onClick={r.onSelect}>
                    {r.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="navc-foot">
        {back}
        <button
          type="button"
          className="navc-fold"
          aria-pressed={mini}
          aria-label={mini ? "Expand the menu" : "Collapse the menu"}
          title={mini ? "Expand" : "Collapse"}
          onClick={fold}
        >
          {mini ? (
            <PanelLeftOpen aria-hidden="true" strokeWidth={2} />
          ) : (
            <PanelLeftClose aria-hidden="true" strokeWidth={2} />
          )}
        </button>
      </div>
      {account ? <div className="navc-account-wrap">{account}</div> : null}
    </nav>
  )
}

/** The top: AiMY's mark and the product, which opens the product switcher, and the actions at the right. */
export function NavCardHead({
  product,
  onSwitch,
  actions,
}: {
  product: string
  onSwitch?: () => void
  actions?: React.ReactNode
}) {
  return (
    <div className="navc-head">
      <button
        type="button"
        className="navc-prod"
        onClick={onSwitch}
        aria-label={`${product}, switch product`}
        title={product}
      >
        <AimyMark title="" className="navc-prod-mark" />
        <span className="navc-prod-name">{product}</span>
        <ChevronsUpDown aria-hidden="true" strokeWidth={2} className="navc-prod-ud" />
      </button>
      {actions ? <div className="navc-acts">{actions}</div> : null}
    </div>
  )
}

/** A 34px action in the head: the theme, the bell. A dot says something new waits behind it. */
export function NavCardAction({
  label,
  icon,
  dot,
  onClick,
}: {
  label: string
  icon: React.ReactNode
  dot?: boolean
  onClick?: () => void
}) {
  return (
    <button type="button" className="navc-act" aria-label={label} title={label} onClick={onClick}>
      {icon}
      {dot ? <i className="navc-act-dot" aria-hidden="true" /> : null}
    </button>
  )
}

/** The foot row beside the fold button: the way back to chat. */
export function NavCardBack({
  icon,
  children,
  onClick,
  href,
}: {
  icon: React.ReactNode
  children: string
  onClick?: () => void
  href?: string
}) {
  const inner = (
    <>
      <span className="navc-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="navc-back-name">{children}</span>
    </>
  )
  return href ? (
    <a className="navc-back" href={href} onClick={onClick} title={children}>
      {inner}
    </a>
  ) : (
    <button type="button" className="navc-back" onClick={onClick} title={children}>
      {inner}
    </button>
  )
}

/** The account at the foot: the photo (or initials), the name and the role; it opens the account menu. */
export function NavCardAccount({
  name,
  role,
  avatar,
  onClick,
}: {
  name: string
  role?: string
  avatar: React.ReactNode
  onClick?: () => void
}) {
  return (
    <button type="button" className="navc-account" onClick={onClick} title={name}>
      <span className="navc-avatar" aria-hidden="true">
        {avatar}
      </span>
      <span className="navc-who">
        <span className="navc-who-name">{name}</span>
        {role ? <span className="navc-who-role">{role}</span> : null}
      </span>
      <ChevronDown aria-hidden="true" strokeWidth={2} className="navc-account-chev" />
    </button>
  )
}
