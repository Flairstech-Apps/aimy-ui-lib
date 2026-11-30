import { matchSegments } from "@/lib/text-match"
import { cn } from "@/lib/utils"

// The letters of a result that matched the search, marked: semibold in the
// text's own ink on the brand's dim ground, so the match reads without
// relying on colour alone and nothing gets fainter. Screen readers read the
// whole text as one; the marks are visual.
//
//   <Highlight text="Kestrel Logistics" query="kstrl" />

export function Highlight({ text, query, className }: { text: string; query: string; className?: string }) {
  const parts = matchSegments(query, text)
  if (!query.trim() || !parts.some((p) => p.match)) return <span className={className}>{text}</span>
  return (
    <span data-slot="highlight" className={cn(className)}>
      {parts.map((p, i) =>
        p.match ? (
          <mark key={i} className="rounded-xs bg-brand-dim font-semibold text-inherit">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        )
      )}
    </span>
  )
}

