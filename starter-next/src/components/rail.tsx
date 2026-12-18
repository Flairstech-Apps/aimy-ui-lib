// From AiMY UI (@aimy/rail). To update: npx shadcn@latest add @aimy/rail --overwrite
"use client"

import { ChevronRight, Clock, PanelLeft, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react"
import { useShell } from "@/components/app-shell"
import { useNavPeek, useRememberedFlag } from "@/components/nav-card"
import { cn } from "@/lib/utils"

// The rail: Sales' left column (.app-rail), the standing facts beside every
// page. Above 1040 of the shell it is a column; below, Knowledge's drawer,
// over the page with a scrim behind it, opened from the topnav's toggle,
// closed by the scrim, the toggle or Escape. Opening it moves focus in and
// closing it hands focus back to the toggle. The gutter for its scrollbar is
// always kept, so nothing reflows when the column grows a scrollbar.
//
// Its cards are Sales' doors (.b-door): a standing fact and the page it
// opens, the diary for today, Financials against target, the year a client
// has left. Each is a button that opens its page, never a panel hanging off
// the rail. RailLink is Sales' foot row (Console).
//
//   <Rail foot={<RailLink icon={<Settings />} href="/console">Console</RailLink>}>
//     <RailDoors>
//       <RailDoor cap="Diary" fig="10:30" who="Dana Whitfield" kind="Demo" go="Open" onClick={…} />
//       <RailDoor cap="Financials" fig="€182k" of="gained" bar={{ value: 182, target: 300 }} say="61% reached" go="Open the report" onClick={…} />
//     </RailDoors>
//   </Rail>

type RailProps = {
  /** Names the rail for screen readers. */
  label?: string
  /** At the foot, under everything: RailLink rows. With foldKey or account they sit in a card. */
  foot?: React.ReactNode
  /** The top: a card with NavCardHead (AiMY's mark, the product switcher, the call, theme and bell), where the top
      bar was (the refresh: no top bar). */
  head?: React.ReactNode
  /** The person, under the foot row: NavCardAccount. */
  account?: React.ReactNode
  /** Folding: a button in the foot folds the rail to 88px (56px cards of icons) and is remembered under this key. */
  foldKey?: string
  className?: string
  children: React.ReactNode
}

export function Rail({ label = "Briefing", foot, head, account, foldKey, className, children }: RailProps) {
  const { railOpen, setRailOpen, railId } = useShell()
  const ref = useRef<HTMLElement>(null)
  const [folded, setFolded] = useRememberedFlag(foldKey ?? "aimy-rail-mini")
  const narrow = useShellNarrow(ref)
  // Folding is for the column; below 1040px of the shell the rail is a drawer and opens whole.
  const mini = !!foldKey && folded && !narrow
  const peek = useNavPeek(ref, mini)
  // The page beside it slides from where it was once the width has changed (transform only), as NavCard's fold.
  const beside = useRef<DOMRect | null>(null)
  const fold = () => {
    beside.current = ref.current?.nextElementSibling?.getBoundingClientRect() ?? null
    setFolded(!mini)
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
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const drawer = getComputedStyle(el).position === "absolute"
    if (railOpen && drawer) el.focus()
    if (!railOpen && el.contains(document.activeElement))
      document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(railId)}"]`)?.focus()
  }, [railOpen, railId])
  return (
    <>
      <div className={cn("rail-scrim", railOpen && "is-open")} aria-hidden="true" onClick={() => setRailOpen(false)} />
      {/* No top bar (the refresh): below 1040px the head is a small card at the page's top left, with the button that
          opens the rail as a drawer; open, it sits across the drawer's top. */}
      {narrow && head ? (
        <div className={cn("rail-float", railOpen && "is-open")} data-slot="rail-head">
          <button
            type="button"
            className="rail-float-toggle"
            aria-controls={railId}
            aria-expanded={railOpen}
            aria-label={railOpen ? "Close what is here" : "Open what is here"}
            title={railOpen ? "Close" : "Open what is here"}
            onClick={() => setRailOpen(!railOpen)}
          >
            <PanelLeft aria-hidden="true" strokeWidth={2} />
          </button>
          {head}
        </div>
      ) : null}
      <aside
        ref={ref}
        id={railId}
        className={cn("app-rail", railOpen && "is-open", className)}
        aria-label={label}
        tabIndex={-1}
        data-slot="rail"
        data-mini={mini || undefined}
      >
        {head && !narrow ? <div className="rail-head">{head}</div> : null}
        {children}
        {foldKey || account ? (
          <div className="rail-foot is-card">
            <div className="rail-foot-row">
              {foot}
              {foldKey ? (
                <button
                  type="button"
                  className="rail-fold"
                  aria-pressed={mini}
                  aria-label={mini ? "Expand the rail" : "Collapse the rail"}
                  title={mini ? "Expand" : "Collapse"}
                  onClick={fold}
                >
                  {mini ? (
                    <PanelLeftOpen aria-hidden="true" strokeWidth={2} />
                  ) : (
                    <PanelLeftClose aria-hidden="true" strokeWidth={2} />
                  )}
                </button>
              ) : null}
            </div>
            {account}
          </div>
        ) : foot ? (
          <div className="rail-foot">{foot}</div>
        ) : null}
        {peek}
      </aside>
    </>
  )
}

/** Sales' foot row: an icon and a name, a link to somewhere else. */
export function RailLink({
  icon,
  href,
  onClick,
  children,
}: {
  icon?: React.ReactNode
  href?: string
  onClick?: () => void
  children: React.ReactNode
}) {
  const inner = (
    <>
      {icon}
      <span className="rail-console-name">{children}</span>
    </>
  )
  return href ? (
    <a
      className="rail-console"
      href={href}
      onClick={onClick}
      title={typeof children === "string" ? children : undefined}
    >
      {inner}
    </a>
  ) : (
    <button
      type="button"
      className="rail-console"
      onClick={onClick}
      title={typeof children === "string" ? children : undefined}
    >
      {inner}
    </button>
  )
}

export function RailDoors({ children }: { children: React.ReactNode }) {
  return <div className="rail-doors">{children}</div>
}

type RailDoorProps = {
  /** What it is: "Today", "Financials", "Your journey". */
  cap: string
  /** The standing figure: a time, an amount, days left. */
  fig?: React.ReactNode
  /** After the figure: "gained", "signed", "days left". */
  of?: React.ReactNode
  /** The figure is a time: a clock before it. */
  clock?: boolean
  /** Who or what it is about, and a word for its kind. */
  who?: React.ReactNode
  kind?: React.ReactNode
  /** A bar of the figure against its target: what is in, what is open, the target mark. */
  bar?: { value: number; open?: number; target: number }
  /** One sentence, which may hold a part in the error ink (RailDoorMiss). */
  say?: React.ReactNode
  /** Where it opens: "Open" when the caption already names the page (Diary), otherwise in words: "Open the report". */
  go: string
  onClick: () => void
  /** The folded rail's icon for the door (Diary: CalendarClock). */
  icon?: React.ReactNode
  /** Something here went wrong (calls to you unanswered): a red dot on the folded icon. */
  urgent?: boolean
  /** What the folded peek says under the name: "18 calls to you went unanswered". */
  line?: string
}

export function RailDoor({ cap, fig, of, clock, who, kind, bar, say, go, onClick, icon, urgent, line }: RailDoorProps) {
  // Sales' scale: the target plus a fifth, or what is in if that is more.
  const scale = bar ? Math.max(bar.target * 1.2, bar.value + (bar.open ?? 0)) || 1 : 1
  const pc = (v: number) => `${Math.max(0, Math.min(100, (v / scale) * 100)).toFixed(1)}%`
  return (
    <button
      type="button"
      className="b-door"
      onClick={onClick}
      data-slot="rail-door"
      data-urgent={urgent || undefined}
      data-peek-name={cap}
      data-peek-line={line}
    >
      {icon ? (
        <span className="b-door-icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {/* Spaces between the parts keep the button's name readable aloud. */}
      <span className="b-door-cap">{cap}</span>{" "}
      {fig ? (
        <span className="b-door-fig">
          {clock ? (
            <span className="b-door-clock" aria-hidden="true">
              <Clock />
            </span>
          ) : null}
          {fig}
          {of ? <span className="b-door-of"> {of}</span> : null}
        </span>
      ) : null}{" "}
      {who ? (
        <span className="b-door-who">
          {who} {kind ? <span className="b-kind">{kind}</span> : null}
        </span>
      ) : null}{" "}
      {bar ? (
        <span className="b-door-bar" aria-hidden="true">
          <span className="b-door-seg is-won" style={{ width: pc(bar.value) }} />
          {bar.open ? <span className="b-door-seg is-open" style={{ width: pc(bar.open) }} /> : null}
          <span className="b-door-mark" style={{ left: pc(bar.target) }} />
        </span>
      ) : null}
      {say ? <span className="b-door-say">{say}</span> : null}{" "}
      <span className="b-door-go">
        {go}
        <ChevronRight aria-hidden="true" />
      </span>
    </button>
  )
}

/** The part of a door's sentence that is bad news, in the error ink. */
export function RailDoorMiss({ children }: { children: React.ReactNode }) {
  return <span className="b-door-miss">{children}</span>
}

/** True while the shell is 1040px or narrower, where the rail is a drawer. Outside a shell, never. */
function useShellNarrow(ref: React.RefObject<HTMLElement | null>) {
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
