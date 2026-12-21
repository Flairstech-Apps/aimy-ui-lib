// From AiMY UI (@aimy/nav-card). To update: npx shadcn@latest add @aimy/nav-card --overwrite
"use client"

import { ChevronDown, ChevronRight, ChevronsUpDown, PanelLeft, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { AimyMark } from "@/components/aimy-mark"
import { useShell } from "@/components/app-shell"
import { Avatar } from "@/components/avatar"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/menu"
import { cn } from "@/lib/utils"

// The side nav as a floating card, the visual-identity refresh's Knowledge console nav (Nour's direction B, shell B;
// aimy-refresh-review/REFRESH-LOG.md 1.23), measured from the review build itself. The card holds the whole chrome:
// AiMY's mark and the product (its switcher) with the theme and bell at the top, the pages, the way back and the fold
// button on a hairline, and the account at the foot.
//
// Pages are a quiet list: a 16px icon and the name on one line, a quiet note at the right. A page AiMY noticed
// something on carries AiMY's mark at the right instead; pointing at the row or reaching it with the keyboard shows
// the words ("10 waiting") in a small bubble under the mark, so the name is never covered. An error is said on a line under the name in the error ink. A group opens from its own row; its
// pages hang under it at the group's name edge, each with its state under its name, and an AiMY fix as a link.
//
// Folding makes it a 56px strip (remembered): the mark, the actions and the icons stay, centred; names are still read;
// pointing at an icon shows a peek beside it, a bubble whose tail points at the icon: the name, and where AiMY noticed
// something, its words and "Open <name>", which does what the row does; what needs someone is a 6px dot on its icon; section labels are 20px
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
  /** On a document page (the review's Knowledge): the nav steps aside to two small cards, the switcher with its
      actions at the top left and the person at the foot, and the page starts 80px in. */
  docked?: boolean
  label?: string
  className?: string
}

const PREF_EVENT = "aimy-nav-card-pref"
/** A remembered on/off choice (localStorage), read as an external store so the server render and the browser agree. */
export function useRememberedFlag(key: string) {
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
  docked,
  label = "Pages",
  className,
}: NavCardProps) {
  const [folded, setMini] = useRememberedFlag(foldKey)
  const [recentOpen, setRecentOpen] = useRememberedFlag(`${foldKey}-recents`)
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const ref = useRef<HTMLElement>(null)
  // Below 1040px of the shell (the review's Knowledge): the card is a drawer, opened from a small card at the page's
  // top left that holds the head; folding is for the column only.
  const narrow = useShellNarrow(ref)
  const { railOpen: drawer, setRailOpen: setDrawer } = useShell()
  const mini = folded && !narrow && !docked
  const navId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const peek = useNavPeek(ref, mini)
  useEffect(() => {
    if (!narrow) return
    const nav = ref.current
    if (drawer) nav?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus()
    else if (nav?.contains(document.activeElement)) toggleRef.current?.focus()
  }, [drawer, narrow])
  const beside = useRef<DOMRect | null>(null)

  const fold = () => {
    // In the drawer the foot's button closes it: the collapse button's place is the foot, open or narrow.
    if (narrow) return setDrawer(false)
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
    if (narrow) setDrawer(false)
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
      "data-insight": need?.tone === "aimy" ? need.text : undefined,
      "data-peek-name": item.label,
      "data-peek-line": need?.text,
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

  if (docked && !narrow)
    return (
      <nav aria-label={label} data-slot="nav-card" data-docked="true" className={cn("navc-docked", className)}>
        {head}
        {account ? <div className="navc-account-wrap">{account}</div> : null}
      </nav>
    )

  return (
    <>
      {narrow ? (
        <>
          <div className={cn("rail-scrim", drawer && "is-open")} aria-hidden="true" onClick={() => setDrawer(false)} />
          <div className={cn("rail-float for-nav", drawer && "is-open")} data-slot="nav-card-head">
            <button
              ref={toggleRef}
              type="button"
              className="rail-float-toggle"
              aria-controls={navId}
              aria-expanded={drawer}
              aria-label={drawer ? "Close the menu" : "Open the menu"}
              title={drawer ? "Close" : "Open the menu"}
              onClick={() => setDrawer(!drawer)}
            >
              <PanelLeft aria-hidden="true" strokeWidth={2} />
            </button>
            {head}
          </div>
        </>
      ) : null}
      <nav
        ref={ref}
        id={navId}
        aria-label={label}
        data-slot="nav-card"
        data-mini={mini || undefined}
        data-narrow={narrow || undefined}
        data-open={(narrow && drawer) || undefined}
        inert={narrow && !drawer}
        className={cn("navc", className)}
      >
        {narrow ? null : head}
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
            aria-pressed={narrow ? undefined : mini}
            aria-label={narrow ? "Close the menu" : mini ? "Expand the menu" : "Collapse the menu"}
            title={narrow ? "Close" : mini ? "Expand" : "Collapse"}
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
        {peek}
      </nav>
    </>
  )
}

export type NavCardProduct = {
  label: string
  href?: string
  icon?: React.ReactNode
  current?: boolean
  /** Not open to this person yet: shown, not pressable, with this short word beside it ("soon"). */
  soon?: string
  onSelect?: () => void
}

/** The top: AiMY's mark and the product, which opens the product switcher (products, as the top bar's menu did, or
    onSwitch), and the actions at the right. */
export function NavCardHead({
  product,
  products,
  onSwitch,
  actions,
}: {
  product: string
  products?: NavCardProduct[]
  onSwitch?: () => void
  actions?: React.ReactNode
}) {
  const inner = (
    <>
      <AimyMark title="" className="navc-prod-mark" />
      <span className="navc-prod-name">{product}</span>
      <ChevronsUpDown aria-hidden="true" strokeWidth={2} className="navc-prod-ud" />
    </>
  )
  return (
    <div className="navc-head">
      {products?.length ? (
        <Menu>
          <MenuTrigger className="navc-prod" aria-label={`${product}, switch product`} title={product}>
            {inner}
          </MenuTrigger>
          <MenuContent align="start">
            {products.map((p) => (
              <MenuItem
                key={p.label}
                aria-current={p.current ? "page" : undefined}
                disabled={!!p.soon}
                leading={p.icon}
                description={p.soon}
                onSelect={() => {
                  if (p.current) return
                  if (p.onSelect) p.onSelect()
                  else if (p.href) window.location.assign(p.href)
                }}
              >
                {p.label}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      ) : (
        <button
          type="button"
          className="navc-prod"
          onClick={onSwitch}
          aria-label={`${product}, switch product`}
          title={product}
        >
          {inner}
        </button>
      )}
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
  hideInSmallCard,
}: {
  label: string
  icon: React.ReactNode
  dot?: boolean
  onClick?: () => void
  /** Left out of the small card a narrow screen shows while the drawer is shut (the theme, in the review). */
  hideInSmallCard?: boolean
}) {
  return (
    <button
      type="button"
      className="navc-act"
      aria-label={label}
      title={label}
      onClick={onClick}
      data-small-hide={hideInSmallCard || undefined}
    >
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

/** The account at the foot: the photo (or initials), the name and the role. With children (MenuItem rows: Settings,
    Sign out) it opens the account menu above it, as UserMenu did in the top bar. */
export function NavCardAccount({
  name,
  role,
  avatar,
  src,
  onClick,
  action,
  children,
}: {
  name: string
  role?: string
  /** Drawn in place of Avatar: initials or an <img>. */
  avatar?: React.ReactNode
  /** The person's photo, for Avatar. */
  src?: string
  onClick?: () => void
  /** A control at the right of the person, one click: the theme (ThemeToggle or a NavCardAction). It moved here from
      the head to leave the head its room (Nour, 21 Dec). */
  action?: React.ReactNode
  children?: React.ReactNode
}) {
  const inner = (
    <>
      {avatar != null ? (
        <span className="navc-avatar" aria-hidden="true">
          {avatar}
        </span>
      ) : (
        <Avatar name={name} src={src} size="sm" />
      )}
      <span className="navc-who" aria-hidden={children ? true : undefined}>
        <span className="navc-who-name">{name}</span>
        {role ? <span className="navc-who-role">{role}</span> : null}
      </span>
      <ChevronDown aria-hidden="true" strokeWidth={2} className="navc-account-chev" />
    </>
  )
  const person = children ? (
    <Menu>
      <MenuTrigger className="navc-account" aria-label={`Account: ${name}`} title={name}>
        {inner}
      </MenuTrigger>
      <MenuContent side="top" align="start">
        {children}
      </MenuContent>
    </Menu>
  ) : (
    <button type="button" className="navc-account" onClick={onClick} title={name}>
      {inner}
    </button>
  )
  if (!action) return person
  return (
    <div className="navc-account-row">
      {person}
      <span className="navc-account-act">{action}</span>
    </div>
  )
}

/**
 * The folded strip's peek (the review's rf-nav.js): pointing at a row's icon, or reaching it with the keyboard, shows a
 * bubble to its right, its tail on the icon: the row's name (data-peek-name) and, where AiMY noticed something there
 * (data-peek-line), the words and "Open <name>", which presses the row. The pointer can move into the bubble; it goes
 * 160ms after the pointer leaves both, on Escape, on a scroll or a press elsewhere. Fixed controls have no peek.
 */
export function useNavPeek(navRef: React.RefObject<HTMLElement | null>, on: boolean) {
  const [peek, setPeek] = useState<{ row: HTMLElement; top: number; left: number; name: string; line?: string } | null>(
    null
  )
  const hideT = useRef(0)
  useEffect(() => {
    const nav = navRef.current
    if (!on || !nav) return
    const show = (row: HTMLElement) => {
      window.clearTimeout(hideT.current)
      const nr = nav.getBoundingClientRect()
      const r = row.getBoundingClientRect()
      setPeek((p) =>
        p?.row === row
          ? p
          : {
              row,
              top: r.top - nr.top + r.height / 2,
              left: r.right - nr.left + 14,
              name: row.dataset.peekName ?? "",
              line: row.dataset.peekLine,
            }
      )
    }
    const hide = () => {
      window.clearTimeout(hideT.current)
      setPeek(null)
    }
    const later = () => {
      window.clearTimeout(hideT.current)
      hideT.current = window.setTimeout(() => setPeek(null), 160)
    }
    const rowOf = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>("[data-peek-name]") : null)
    const over = (e: PointerEvent) => {
      const row = rowOf(e.target)
      if (row) return show(row)
      if (e.target instanceof Element && e.target.closest(".navc-peek")) return window.clearTimeout(hideT.current)
      later()
    }
    const focus = (e: FocusEvent) => {
      const row = rowOf(e.target)
      if (row && row.matches(":focus-visible")) show(row)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide()
    }
    const press = (e: PointerEvent) => {
      if (!(e.target instanceof Element && e.target.closest(".navc-peek"))) hide()
    }
    nav.addEventListener("pointerover", over)
    nav.addEventListener("pointerleave", later)
    nav.addEventListener("focusin", focus)
    nav.addEventListener("focusout", later)
    document.addEventListener("keydown", key)
    document.addEventListener("scroll", hide, true)
    document.addEventListener("pointerdown", press, true)
    return () => {
      window.clearTimeout(hideT.current)
      nav.removeEventListener("pointerover", over)
      nav.removeEventListener("pointerleave", later)
      nav.removeEventListener("focusin", focus)
      nav.removeEventListener("focusout", later)
      document.removeEventListener("keydown", key)
      document.removeEventListener("scroll", hide, true)
      document.removeEventListener("pointerdown", press, true)
    }
  }, [navRef, on])
  if (!on || !peek) return null
  return (
    <div className="navc-peek" role="tooltip" style={{ top: peek.top, left: peek.left }}>
      <b>{peek.name}</b>
      {peek.line ? (
        <>
          <span className="navc-peek-line">{peek.line}</span>
          <button
            type="button"
            className="navc-peek-act"
            onClick={() => {
              const row = peek.row
              setPeek(null)
              row.click()
            }}
          >
            Open {peek.name}
          </button>
        </>
      ) : null}
    </div>
  )
}

/** True while the shell is 1040px or narrower, where the rail is a drawer. Outside a shell, never. */
export function useShellNarrow(ref: React.RefObject<HTMLElement | null>) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const host = ref.current?.closest<HTMLElement>(".app-shell")
      if (!host || typeof ResizeObserver === "undefined") return () => {}
      const ro = new ResizeObserver(onChange)
      ro.observe(host)
      return () => ro.disconnect()
    },
    [ref]
  )
  return useSyncExternalStore(
    subscribe,
    () => {
      const host = ref.current?.closest<HTMLElement>(".app-shell")
      return host ? host.clientWidth <= 1040 : false
    },
    () => false
  )
}
