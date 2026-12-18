// From AiMY UI (@aimy/notice). To update: npx shadcn@latest add @aimy/notice --overwrite
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

// A notice in the flow of the page: Knowledge's document notice (.dv-notice:
// expired, replaced), its settings notes (.set2-note) and sync alerts
// (.set2-dc-alert with Try again), Sales' outcome callout (.b-state). Never a
// coloured stripe on the left edge. Errors are announced at once; the rest politely.
// The refresh (REFRESH-LOG 1.19): the card's ground and edge, no shadow; the title in the primary ink, the
// explanation in the secondary; only the mark carries the tone's colour, except an error, whose words take
// it too. The 16px mark sits on the first line, so a title that wraps keeps it beside its start.
const TONES = {
  neutral: { mark: "text-ink-secondary", title: "text-ink", Icon: Info },
  info: { mark: "text-link", title: "text-ink", Icon: Info },
  ok: { mark: "text-ok", title: "text-ink", Icon: CircleCheck },
  warn: { mark: "text-warn", title: "text-ink", Icon: TriangleAlert },
  err: { mark: "text-err-text", title: "text-err-text", Icon: CircleAlert },
} as const

type NoticeProps = {
  tone?: keyof typeof TONES
  title?: React.ReactNode
  children: React.ReactNode
  /** A button or link that resolves it: "Try again", "Open the new version". */
  action?: React.ReactNode
  className?: string
}

export function Notice({ tone = "neutral", title, children, action, className }: NoticeProps) {
  const t = TONES[tone]
  return (
    <div
      data-slot="notice"
      data-tone={tone}
      role={tone === "err" ? "alert" : "status"}
      className={cn("flex items-start gap-3 rounded-lg border border-edge bg-card px-4 py-[0.6875rem] text-meta leading-[1.4] text-ink-secondary", className)}
    >
      <t.Icon aria-hidden="true" strokeWidth={2} className={cn("mt-[0.1125rem] size-4 shrink-0", t.mark)} />
      <div className={cn("min-w-0 flex-1 [overflow-wrap:anywhere]", tone === "err" && "text-err-text")}>
        {title ? <p className={cn("font-bold", t.title)}>{title}</p> : null}
        <div className={cn(title && "mt-0.5")}>{children}</div>
      </div>
      {action ? <div className="shrink-0 self-start">{action}</div> : null}
    </div>
  )
}
