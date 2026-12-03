// From AiMY UI (@aimy/announce). To update: npx shadcn@latest add @aimy/announce --overwrite
import { useEffect, useRef } from "react"

// One polite and one assertive live region for the whole page, so screen
// readers hear AiMY's status once, in one place: a step finished, a run is
// waiting, something failed. Never the words of an answer as they stream
// (a message says aria-busy while it streams, and is read when it is done).
// This is the only announcer: the behaviours (behaviors-core) use it too, and
// no part keeps an aria-live region of its own.
//
//   announce("Counting support tickets: done")
//   announce("AiMY stopped: the CRM didn't answer", "assertive")   // only when a run stops
//   useAnnounce(`${done} of ${total} done`)                        // a part's status, said when it changes

const isBrowser = typeof window !== "undefined" && typeof document !== "undefined"
const regions: Partial<Record<"polite" | "assertive", HTMLElement>> = {}

function region(politeness: "polite" | "assertive") {
  const kept = regions[politeness]
  if (kept?.isConnected) return kept
  const found = document.querySelector<HTMLElement>(`[data-slot="announcer"][aria-live="${politeness}"]`)
  if (found) return (regions[politeness] = found)
  const el = document.createElement("div")
  el.setAttribute("aria-live", politeness)
  el.setAttribute("aria-atomic", "true")
  el.setAttribute("data-slot", "announcer")
  el.style.cssText =
    "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0"
  document.body.appendChild(el)
  return (regions[politeness] = el)
}

/** Says a message to screen readers without moving focus or showing anything. */
export function announce(message: string, politeness: "polite" | "assertive" = "polite") {
  if (!isBrowser || !message) return
  const el = region(politeness)
  // Clear first so the same words said twice are read twice.
  el.textContent = ""
  requestAnimationFrame(() => {
    el.textContent = message
  })
}

/** Reads the current text of the announcer (for tests). */
export function lastAnnouncement(politeness: "polite" | "assertive" = "polite"): string {
  return regions[politeness]?.textContent ?? ""
}

/**
 * Says a part's status when it changes, as an aria-live region on the part would, through the page's one
 * region instead. Not on first render: what is there when the page opens is read with the page.
 */
export function useAnnounce(message: string | null | undefined, politeness: "polite" | "assertive" = "polite") {
  const said = useRef(message)
  useEffect(() => {
    if (message && message !== said.current) announce(message, politeness)
    said.current = message
  }, [message, politeness])
}
