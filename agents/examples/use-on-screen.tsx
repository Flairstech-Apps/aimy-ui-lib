import { useRef } from "react"
import { useOnScreen } from "@/lib/use-on-screen"

// Whether an element is on screen: start a chart's entrance, or load a section, only once it's seen.
export function Section({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useOnScreen(ref, "0px 0px -20% 0px")
  return <div ref={ref}>{seen ? children : null}</div>
}
