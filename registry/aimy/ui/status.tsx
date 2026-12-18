import { cn } from "@/lib/utils"

// .status-dot and .status-pill. The dot carries real state only (online,
// busy, away, offline), and never alone: StatusPill always says the state in
// words beside it. No pulse: the doctrine forbids pulsing decorative dots. The refresh (REFRESH-LOG 1.12):
// a 7px dot and the words in the primary ink, as on Tag.
const DOT = {
  online: "bg-ok",
  busy: "bg-err",
  away: "bg-warn",
  offline: "shadow-[inset_0_0_0_1.5px_var(--ink-secondary)]", // neutral is a hollow ring, as on Tag
} as const

type State = keyof typeof DOT

export function StatusDot({ state, className }: { state: State; className?: string }) {
  return <span data-slot="status-dot" aria-hidden="true" className={cn("inline-block size-[0.4375rem] shrink-0 rounded-pill", DOT[state], className)} />
}

type StatusPillProps = React.ComponentProps<"span"> & { state: State }

export function StatusPill({ state, className, children, ...props }: StatusPillProps) {
  return (
    <span
      data-slot="status-pill"
      data-state={state}
      className={cn("inline-flex items-center gap-1.5 text-xs font-semibold text-ink", className)}
      {...props}
    >
      <StatusDot state={state} />
      {children}
    </span>
  )
}
