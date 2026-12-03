// One polite and one assertive live region for the whole page, so screen
// readers hear AiMY's status once, in one place: a step finished, a run is
// waiting, something failed. Never the words of an answer as they stream
// (a message says aria-busy while it streams, and is read when it is done).
// The behaviours' announcer (behaviors-core) uses the same two regions.
//
//   announce("Counting support tickets: done")
//   announce("AiMY stopped: the CRM didn't answer", "assertive")   // only when a run stops

const isBrowser = typeof window !== "undefined" && typeof document !== "undefined"

function region(politeness: "polite" | "assertive") {
  const found = document.querySelector<HTMLElement>(`[data-slot="announcer"][aria-live="${politeness}"]`)
  if (found) return found
  const el = document.createElement("div")
  el.setAttribute("aria-live", politeness)
  el.setAttribute("aria-atomic", "true")
  el.setAttribute("data-slot", "announcer")
  el.style.cssText =
    "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0"
  document.body.appendChild(el)
  return el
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
