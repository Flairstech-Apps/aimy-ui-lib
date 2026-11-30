"use client"

import { useEffect } from "react"

// Keyboard shortcuts written once, read and shown right on every platform
// (Vercel UI SDK's matchesShortcut and formatShortcut). "mod" is Command on a
// Mac and Ctrl elsewhere. formatShortcut gives the words a person sees
// ("Ctrl K", "⌘K"), ariaKeyshortcuts the attribute screen readers announce,
// and matchesShortcut tests a key event. A shortcut never fires while the
// person is typing in a field unless it uses a modifier.
//
//   <Kbd>{formatShortcut("mod+k")}</Kbd>
//   <button aria-keyshortcuts={ariaKeyshortcuts("mod+k")}>Search</button>
//   useShortcut("mod+k", () => setOpen(true))

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

type Parsed = { mod: boolean; ctrl: boolean; alt: boolean; shift: boolean; meta: boolean; key: string }

function parse(shortcut: string): Parsed {
  const parts = shortcut.toLowerCase().split("+").map((p) => p.trim())
  const key = parts.pop() ?? ""
  return {
    mod: parts.includes("mod"),
    ctrl: parts.includes("ctrl"),
    alt: parts.includes("alt") || parts.includes("option"),
    shift: parts.includes("shift"),
    meta: parts.includes("meta") || parts.includes("cmd"),
    key,
  }
}

const KEY_WORDS: Record<string, string> = { escape: "Esc", enter: "Enter", arrowup: "↑", arrowdown: "↓", arrowleft: "←", arrowright: "→", " ": "Space", space: "Space", backspace: "Backspace", tab: "Tab" }

/** "mod+k" as a person reads it: "Ctrl K" on Windows and Linux, "⌘K" on a Mac. */
export function formatShortcut(shortcut: string, mac = isMac()): string {
  const p = parse(shortcut)
  const key = KEY_WORDS[p.key] ?? p.key.toUpperCase()
  if (mac) return `${p.ctrl ? "⌃" : ""}${p.alt ? "⌥" : ""}${p.shift ? "⇧" : ""}${p.mod || p.meta ? "⌘" : ""}${key}`
  return [p.mod || p.ctrl ? "Ctrl" : "", p.meta ? "Win" : "", p.alt ? "Alt" : "", p.shift ? "Shift" : "", key].filter(Boolean).join(" ")
}

/** The aria-keyshortcuts value: "Control+K" or "Meta+K". */
export function ariaKeyshortcuts(shortcut: string, mac = isMac()): string {
  const p = parse(shortcut)
  const key = p.key === " " || p.key === "space" ? "Space" : p.key.length === 1 ? p.key.toUpperCase() : p.key.charAt(0).toUpperCase() + p.key.slice(1)
  return [(p.mod && !mac) || p.ctrl ? "Control" : "", (p.mod && mac) || p.meta ? "Meta" : "", p.alt ? "Alt" : "", p.shift ? "Shift" : "", key].filter(Boolean).join("+")
}

/** Whether a key event is the shortcut. */
export function matchesShortcut(e: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">, shortcut: string, mac = isMac()): boolean {
  const p = parse(shortcut)
  const wantCtrl = p.ctrl || (p.mod && !mac)
  const wantMeta = p.meta || (p.mod && mac)
  const key = e.key.toLowerCase()
  return key === (p.key === "space" ? " " : p.key) && e.ctrlKey === wantCtrl && e.metaKey === wantMeta && e.altKey === p.alt && e.shiftKey === p.shift
}

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

/** Runs on the shortcut anywhere on the page. A shortcut without a modifier is skipped while the person types in a field. */
export function useShortcut(shortcut: string, run: (e: KeyboardEvent) => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return
    const p = parse(shortcut)
    const modified = p.mod || p.ctrl || p.meta || p.alt
    const on = (e: KeyboardEvent) => {
      if (!modified && typing(e.target)) return
      if (matchesShortcut(e, shortcut)) {
        e.preventDefault()
        run(e)
      }
    }
    window.addEventListener("keydown", on)
    return () => window.removeEventListener("keydown", on)
  }, [shortcut, run, enabled])
}

/**
 * Keeps what is fixed to the bottom of a phone's screen above the on-screen
 * keyboard (Vercel UI SDK's bindAvoidKeyboard): sets --keyboard-inset on the
 * page to the keyboard's height while it is open, 0 otherwise. Add it to the
 * offset of a float bar: bottom: calc(1rem + var(--safe-bottom) + var(--keyboard-inset, 0px)).
 */
export function useAvoidKeyboard() {
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null
    if (!vv) return
    const root = document.documentElement
    const update = () => {
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      root.style.setProperty("--keyboard-inset", `${Math.round(inset)}px`)
    }
    update()
    vv.addEventListener("resize", update)
    vv.addEventListener("scroll", update)
    return () => {
      vv.removeEventListener("resize", update)
      vv.removeEventListener("scroll", update)
      root.style.removeProperty("--keyboard-inset")
    }
  }, [])
}
