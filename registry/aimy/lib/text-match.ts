// Forgiving search and the parts of a result that matched (Vercel UI SDK's
// text-match): "kstrl" finds "Kestrel Logistics", whole words and starts of
// words count most, and matchRanges says which letters to highlight so a
// person sees why a result is there. Case and accents are ignored.
//
//   const hits = items.map((i) => ({ i, score: fuzzyScore(query, i.name) })).filter((h) => h.score > 0).sort((a, b) => b.score - a.score)
//   <Highlight text={i.name} query={query} />

const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()

/** Where each letter of the query lands in the text, in order; null if they don't all appear. */
function positions(query: string, text: string): number[] | null {
  const q = fold(query).replace(/\s+/g, "")
  const t = fold(text)
  if (!q) return []
  // Prefer a whole-substring match: it reads as the obvious one.
  const at = t.indexOf(q)
  if (at >= 0) return Array.from({ length: q.length }, (_, i) => at + i)
  const out: number[] = []
  let from = 0
  for (const ch of q) {
    const i = t.indexOf(ch, from)
    if (i < 0) return null
    out.push(i)
    from = i + 1
  }
  return out
}

/**
 * How well the query fits the text: 0 when it doesn't, higher is better. A
 * whole substring beats scattered letters; letters at the start of words and
 * next to each other count more; shorter texts win ties.
 */
export function fuzzyScore(query: string, text: string): number {
  const pos = positions(query, text)
  if (!pos) return 0
  if (!pos.length) return 1
  const t = fold(text)
  let score = 0
  pos.forEach((p, i) => {
    score += 1
    if (p === 0 || /[\s\-_/.(]/.test(t[p - 1] ?? "")) score += 3
    if (i > 0 && p === pos[i - 1]! + 1) score += 2
  })
  if (t.includes(fold(query).trim())) score += 10
  return score + 1 / (1 + t.length)
}

/** The matched letters as [start, end) ranges, merged, for highlighting. */
export function matchRanges(query: string, text: string): [number, number][] {
  const pos = positions(query, text)
  if (!pos?.length) return []
  const out: [number, number][] = []
  for (const p of pos) {
    const last = out.at(-1)
    if (last && last[1] === p) last[1] = p + 1
    else out.push([p, p + 1])
  }
  return out
}

/** The text cut into plain and matched pieces. */
export function matchSegments(query: string, text: string): { text: string; match: boolean }[] {
  const ranges = matchRanges(query, text)
  const out: { text: string; match: boolean }[] = []
  let at = 0
  for (const [a, b] of ranges) {
    if (a > at) out.push({ text: text.slice(at, a), match: false })
    out.push({ text: text.slice(a, b), match: true })
    at = b
  }
  if (at < text.length) out.push({ text: text.slice(at), match: false })
  return out
}
