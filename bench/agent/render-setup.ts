// What jsdom lacks and a browser has, so an answer is judged on its code, not on the test DOM.
import { allowScriptedApprovals } from "../../registry/aimy/lib/agent-run"

class Observer {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
const g = globalThis as unknown as Record<string, unknown>
g.ResizeObserver ??= Observer
g.IntersectionObserver ??= Observer
if (typeof window !== "undefined") {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
  Element.prototype.scrollIntoView ??= function () {}
}
allowScriptedApprovals(true)
