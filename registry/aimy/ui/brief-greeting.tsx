"use client"

import { CalendarDays, Headphones, Square } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Orb } from "@/components/orb"
import { cn } from "@/lib/utils"

// The head of a home brief, shared by both products (the visual-identity refresh; aimy-refresh-review/REFRESH-LOG.md
// 1.15 and 1.16): a date line (a calendar, then the day and time, in the secondary ink) over the greeting ("Good
// morning, Engy."), and AiMY's orb beside them, centred on both lines. The brief follows in the secondary ink and its
// actions as one row, the first primary. Only the home brief gets the greeting.
//
// The orb is the control: a 104px round button, "Listen to brief", that reads the brief aloud and becomes "Stop
// listening". At rest it is listening with no voice; reading, it speaks. Its label shows on hover, keyboard focus and
// while reading. It stops off screen and draws one still frame under reduced motion (Orb's own behaviour). Under
// 760px of room the orb moves under the brief at 56px, its label beside it, always shown.
//
//   <BriefGreeting date="Friday 18 December · 9:12" greeting="Good morning, Engy." read={briefText}>
//     <BriefLines lines={lines} />
//     <BriefActions>…</BriefActions>
//   </BriefGreeting>
type BriefGreetingProps = {
  date: React.ReactNode
  greeting: React.ReactNode
  /** The words the orb reads aloud. Without them there is no orb. */
  read?: string
  /** The brief and its actions. */
  children?: React.ReactNode
  className?: string
}

export function BriefGreeting({ date, greeting, read, children, className }: BriefGreetingProps) {
  return (
    <div data-slot="brief-greeting" className={cn("brief-greet", className)}>
      <div className="brief-greet-grid">
        <div className="brief-greet-text">
          <p className="brief-greet-date">
            <CalendarDays aria-hidden="true" strokeWidth={2} />
            {date}
          </p>
          <h1 className="brief-greet-hello">{greeting}</h1>
        </div>
        {read ? <ListenOrb text={read} /> : null}
        {children ? <div className="brief-greet-body">{children}</div> : null}
      </div>
    </div>
  )
}

type ListenOrbProps = {
  /** What it reads aloud. */
  text: string
  label?: string
  stopLabel?: string
  className?: string
}

/** AiMY's orb as the button that reads a brief aloud with the browser's own voice. */
export function ListenOrb({
  text,
  label = "Listen to brief",
  stopLabel = "Stop listening",
  className,
}: ListenOrbProps) {
  const [on, setOn] = useState(false)
  const said = useRef<SpeechSynthesisUtterance | null>(null)
  const speech = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null)
  useEffect(() => () => void (said.current && speech()?.cancel()), [])
  const toggle = () => {
    const s = speech()
    if (!s) return
    if (on) {
      s.cancel()
      setOn(false)
      return
    }
    const u = new SpeechSynthesisUtterance(text)
    u.onend = u.onerror = () => setOn(false)
    said.current = u
    s.cancel()
    s.speak(u)
    setOn(true)
  }
  return (
    <button
      type="button"
      data-slot="listen-orb"
      data-on={on || undefined}
      aria-pressed={on}
      onClick={toggle}
      className={cn("listen-orb", className)}
    >
      <span className="listen-orb-canvas">
        <Orb phase={on ? "speaking" : "listening"} />
      </span>
      <span className="listen-orb-label">
        {on ? <Square aria-hidden="true" strokeWidth={2} /> : <Headphones aria-hidden="true" strokeWidth={2} />}
        {on ? stopLabel : label}
      </span>
    </button>
  )
}
