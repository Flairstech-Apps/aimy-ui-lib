"use client"

import { Check, Copy } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { IconButton } from "@/registry/aimy/ui/icon-button"

// The landing's Copy as an icon alone (Nour, 23 Dec); the library's CopyButton keeps its word. The icon turns to a
// check for 1.4s. If the browser refuses, the text itself is selected (`from`, the element holding it) and the words
// say what to press, so a failure is never silent.
export function CopyIcon({
  value,
  what,
  from,
  className,
}: {
  value: string
  what: string
  from: string
  className?: string
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    let next: "copied" | "failed" = "copied"
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      next = "failed"
      const el = document.getElementById(from)
      if (el) window.getSelection()?.selectAllChildren(el)
    }
    setState(next)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState("idle"), next === "copied" ? 1400 : 4000)
  }

  return (
    <>
      <span role="status" className={state === "failed" ? "shrink-0 text-xs font-semibold text-ink" : "sr-only"}>
        {state === "copied" ? `Copied ${what}` : state === "failed" ? "Press Ctrl+C" : ""}
      </span>
      <IconButton label={`Copy ${what}`} onClick={copy} className={className}>
        <span className="t-icon-swap" data-state={state === "copied" ? "b" : "a"}>
          <Copy className="t-icon" data-icon="a" aria-hidden="true" />
          <Check className="t-icon text-ok-text" data-icon="b" aria-hidden="true" />
        </span>
      </IconButton>
    </>
  )
}
