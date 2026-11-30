import { FileCode } from "lucide-react"
import { cn } from "@/lib/utils"

// A change to a file, line by line (AI Elements' and Tool UI's code diff): what
// AiMY proposes to change in code or config, or what it changed. A head names
// the file and counts the lines added and removed in words; each line says
// added or removed with a sign and a tint (never colour alone), unchanged
// lines around a change stay for context and long unchanged runs fold to a
// line saying how many. It wraps, never scrolls sideways; line numbers on the
// side say where. For a wording change in prose, use Suggestion.
//
//   <CodeDiff file="src/config.ts" before={old} after={next} />

export type DiffLine = { kind: "same" | "add" | "del"; text: string; a?: number; b?: number }

/** A line diff by longest common subsequence. Fine for files of a few thousand lines. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = before.split("\n")
  const b = after.split("\n")
  const n = a.length
  const m = b.length
  const lcs: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) lcs[i]![j] = a[i] === b[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!)
  const out: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      out.push({ kind: "same", text: a[i]!, a: i + 1, b: j + 1 })
      i++
      j++
    } else if (lcs[i + 1]![j]! >= lcs[i]![j + 1]!) out.push({ kind: "del", text: a[i]!, a: ++i })
    else out.push({ kind: "add", text: b[j]!, b: ++j })
  }
  while (i < n) out.push({ kind: "del", text: a[i]!, a: ++i })
  while (j < m) out.push({ kind: "add", text: b[j]!, b: ++j })
  return out
}

type CodeDiffProps = {
  file: string
  before: string
  after: string
  /** Unchanged lines kept around each change. */
  context?: number
  className?: string
}

export function CodeDiff({ file, before, after, context = 3, className }: CodeDiffProps) {
  const lines = diffLines(before, after)
  const added = lines.filter((l) => l.kind === "add").length
  const removed = lines.filter((l) => l.kind === "del").length
  const near = new Set<number>()
  lines.forEach((l, i) => {
    if (l.kind !== "same") for (let k = i - context; k <= i + context; k++) near.add(k)
  })
  const rows: (DiffLine | { fold: number })[] = []
  let run = 0
  lines.forEach((l, i) => {
    if (l.kind === "same" && !near.has(i)) run++
    else {
      if (run) rows.push({ fold: run })
      run = 0
      rows.push(l)
    }
  })
  if (run) rows.push({ fold: run })
  const words = [added ? `${added} ${added === 1 ? "line" : "lines"} added` : "", removed ? `${removed} removed` : ""].filter(Boolean).join(", ") || "No changes"
  return (
    <figure data-slot="code-diff" className={cn("overflow-hidden rounded-lg border border-edge bg-card", className)}>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-hairline bg-w03 px-3 py-2 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 font-mono font-semibold text-ink [overflow-wrap:anywhere]">
          <FileCode className="size-3.5 shrink-0 text-ink-secondary" aria-hidden="true" />
          {file}
        </span>
        <span className="font-medium text-ink-secondary">{words}</span>
      </figcaption>
      <ol className="font-mono text-2xs leading-relaxed">
        {rows.map((r, i) =>
          "fold" in r ? (
            <li key={i} className="bg-w03 px-3 py-0.5 text-ink-secondary">
              {r.fold} unchanged {r.fold === 1 ? "line" : "lines"}
            </li>
          ) : (
            <li
              key={i}
              className={cn(
                "grid grid-cols-[3ch_3ch_1.5ch_minmax(0,1fr)] gap-x-2 px-3",
                r.kind === "add" && "bg-ok-bg text-ink",
                r.kind === "del" && "bg-err-bg text-ink",
                r.kind === "same" && "text-ink"
              )}
            >
              <span className="text-end text-ink-secondary tabular-nums" aria-hidden="true">
                {r.a ?? ""}
              </span>
              <span className="text-end text-ink-secondary tabular-nums" aria-hidden="true">
                {r.b ?? ""}
              </span>
              <span aria-hidden="true" className={cn("font-bold", r.kind === "add" ? "text-ok-text" : r.kind === "del" ? "text-err-text" : "text-ink-secondary")}>
                {r.kind === "add" ? "+" : r.kind === "del" ? "−" : " "}
              </span>
              <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                <span className="sr-only">{r.kind === "add" ? "Added: " : r.kind === "del" ? "Removed: " : ""}</span>
                {r.text || " "}
              </span>
            </li>
          )
        )}
      </ol>
    </figure>
  )
}
