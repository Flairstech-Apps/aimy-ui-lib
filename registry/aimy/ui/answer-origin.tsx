import { BookOpen, Brain, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

// Where a part of AiMY's answer comes from, said where it is read: the
// person's own sources, a tool AiMY ran, or AiMY's general knowledge. Agent
// Lab's behaviour rule made visible: an answer never passes off background
// knowledge as if it came from a source, and says plainly when a source
// couldn't be reached. Knowledge reads in warn ink, because it may be out of
// date; the other two in secondary ink. Use the label before the paragraph it
// covers (AnswerPart), or on its own (AnswerOrigin). Sources keep their
// Citations; this says which kind of ground a passage stands on.
//
//   <AnswerPart origin="tool" detail="Salesforce">Kestrel's plan ends on 31 December.</AnswerPart>
//   <AnswerPart origin="knowledge">Annual plans usually renew 30 days ahead.</AnswerPart>
//   <AnswerOrigin origin="unreachable" detail="the CRM" />

export type Origin = "sources" | "tool" | "knowledge" | "unreachable"

const ORIGINS = {
  sources: { Icon: BookOpen, ink: "text-ink-secondary", say: (d?: string) => (d ? `From ${d}` : "From your sources") },
  tool: { Icon: Wrench, ink: "text-ink-secondary", say: (d?: string) => (d ? `From ${d}` : "From a tool AiMY ran") },
  knowledge: {
    Icon: Brain,
    ink: "text-warn-text",
    say: () => "From AiMY's general knowledge, not your sources. It may be out of date",
  },
  unreachable: {
    Icon: Wrench,
    ink: "text-warn-text",
    say: (d?: string) => `AiMY couldn't reach ${d ?? "the source"}, so this part isn't from it`,
  },
} as const

type AnswerOriginProps = {
  origin: Origin
  /** The source or tool by name: "Salesforce", "the Refunds policy". */
  detail?: string
  className?: string
}

export function AnswerOrigin({ origin, detail, className }: AnswerOriginProps) {
  const o = ORIGINS[origin]
  return (
    <p data-slot="answer-origin" data-origin={origin} className={cn("flex items-start gap-1.5 text-2xs font-semibold [overflow-wrap:anywhere]", o.ink, className)}>
      <span className="flex h-[1lh] shrink-0 items-center">
        <o.Icon className="size-3" aria-hidden="true" />
      </span>
      {o.say(detail)}
    </p>
  )
}

export function AnswerPart({ origin, detail, className, children }: AnswerOriginProps & { children: React.ReactNode }) {
  return (
    <div data-slot="answer-part" data-origin={origin} className={cn("flex flex-col gap-0.5", className)}>
      <AnswerOrigin origin={origin} detail={detail} />
      <div>{children}</div>
    </div>
  )
}
