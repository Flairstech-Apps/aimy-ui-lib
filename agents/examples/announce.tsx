import { announce } from "@/lib/announce"

// One live region for the whole page: say what changed, politely; assertive only for a run that failed.
export function saved(count: number) {
  announce(`${count} contacts saved`)
}
export function runFailed() {
  announce("AiMY couldn't finish the renewal", "assertive")
}
