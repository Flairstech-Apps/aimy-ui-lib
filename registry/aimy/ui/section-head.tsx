import { cn } from "@/lib/utils"

// A page section's heading (Origin's plan, 10 Dec 2026; any page with more
// than one list: "Needs you", "Your projects"). A real heading at the title
// step, with how many it holds in words after it ("Needs you · 8"), an
// optional line under it, and the section's one action at the end. Give the
// section aria-labelledby the same id, so it is named by its heading.
//
//   <section aria-labelledby="needs">
//     <SectionHead id="needs" title="Needs you" count={8} lead="Oldest first" action={<Button size="sm">Show all</Button>} />
//     …
//   </section>

type SectionHeadProps = {
  title: React.ReactNode
  /** How many the section holds: a number, or words such as "at least 8". */
  count?: React.ReactNode
  /** One line under the heading: what the section is, or how it is ordered. */
  lead?: React.ReactNode
  /** The section's one action, at the end of the heading's line. */
  action?: React.ReactNode
  /** The heading's level in the page. Default 2. */
  level?: 2 | 3 | 4
  /** The heading's id, for the section's aria-labelledby. */
  id?: string
  className?: string
}

export function SectionHead({ title, count, lead, action, level = 2, id, className }: SectionHeadProps) {
  const H = `h${level}` as "h2" | "h3" | "h4"
  return (
    <div data-slot="section-head" className={cn("flex flex-wrap items-baseline gap-x-4 gap-y-1", className)}>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <H id={id} className="text-title font-semibold text-ink [overflow-wrap:anywhere] text-balance">
          {title}
          {count != null && count !== "" ? <span className="font-medium text-ink-secondary"> · {count}</span> : null}
        </H>
        {lead ? <p className="text-meta text-ink-secondary">{lead}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
    </div>
  )
}
