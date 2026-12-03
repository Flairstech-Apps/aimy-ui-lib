// From AiMY UI (@aimy/use-on-screen). To update: npx shadcn@latest add @aimy/use-on-screen --overwrite
"use client"

import { useEffect, useState } from "react"

/**
 * Whether an element is worth animating: on screen (or within `margin` of it) and in a tab the person
 * can see. Canvas and frame loops (the voice orb, the think-mark, the pets) stop when it turns false,
 * so a long thread of finished answers, or a page left in a background tab, costs no frames.
 * Starts true, so the first frame draws before anything is measured; pass startOn false for something
 * that should not even be drawn until it is near the screen (a page of pets). Without
 * IntersectionObserver (an old browser, a test) it is true.
 */
export function useOnScreen(ref: React.RefObject<Element | null>, margin = "160px", startOn = true) {
  const [inView, setInView] = useState(startOn)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(([e]) => e && setInView(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  useEffect(() => {
    if (typeof document === "undefined") return
    const sync = () => setVisible(!document.hidden)
    sync()
    document.addEventListener("visibilitychange", sync)
    return () => document.removeEventListener("visibilitychange", sync)
  }, [])
  return inView && visible
}
