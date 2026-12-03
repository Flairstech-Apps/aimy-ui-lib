import { createStore, reducedMotion, tokenMs } from "@/lib/behaviors"

// The plain-TypeScript core the parts are built on: a tiny store, and the motion tokens read from CSS.
const store = createStore({ open: false })
export function toggle() {
  store.set({ open: !store.get().open })
}
export const fadeMs = () => (reducedMotion() ? 0 : tokenMs("--t-base", 200))
