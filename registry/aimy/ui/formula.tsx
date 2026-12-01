import { cn } from "@/lib/utils"

// How a number is worked out, written as an equation rather than a paragraph:
// the result, =, then each quantity with its operator between. Give each
// quantity the person's own figure and the equation becomes the worked
// example they can check; leave the figures out and it reads as the rule.
//
//   <Formula
//     result={{ label: "Take-home", value: "24,312.50" }}
//     parts={[{ label: "Gross", value: "30,000.00" }, "−", { label: "Employee insurance", value: "1,836.95" }, "−", { label: "Withholding", value: "3,850.55" }]}
//     rule="Rounded to two decimals."
//   />
//
// Every figure sits on one line, operators centred on it, labels above; a
// label that wraps grows upward, so the figures keep their shared baseline.
// A long equation wraps between quantities, never inside one. Screen readers
// hear it as a sentence: "Take-home, 24,312.50, equals Gross, 30,000.00, minus …".
// Formulas stacks several, one per row, with a hairline between.

export type FormulaTerm = {
  /** What the quantity is, in words: "Annual taxable income". */
  label: string
  /** The figure, formatted for reading ("30,000.00", "EGP 283,560", "12", "22.5%"). Leave out for the rule alone. */
  value?: React.ReactNode
}

/** A quantity, an operator, or a bracket. "-", "*" and "/" are drawn as −, × and ÷. */
export type FormulaToken = FormulaTerm | "+" | "-" | "−" | "*" | "×" | "/" | "÷" | "(" | ")"

const SAY: Record<string, [string, string]> = {
  "+": ["+", "plus"],
  "-": ["−", "minus"],
  "−": ["−", "minus"],
  "*": ["×", "times"],
  "×": ["×", "times"],
  "/": ["÷", "divided by"],
  "÷": ["÷", "divided by"],
  "(": ["(", "open bracket"],
  ")": [")", "close bracket"],
}

type FormulaProps = {
  /** What the equation works out. */
  result: FormulaTerm
  parts: FormulaToken[]
  /** A condition on the result, under the equation: "Rounded down to the nearest 10; never below zero." */
  rule?: React.ReactNode
  className?: string
}

function Term({ term, strong }: { term: FormulaTerm; strong?: boolean }) {
  const has = term.value !== undefined && term.value !== null && term.value !== ""
  return (
    // The figure centred under its label, so an operator sits midway between the quantities either side.
    // The result keeps the formula's left edge, so results line up down a list of formulas.
    // A label that can't break (a long compound) wraps anywhere; a figure never breaks, and always reads
    // left to right, so "−1,837.00" keeps its sign in front on a right-to-left page.
    <span data-slot="formula-term" className={cn("flex min-w-0 flex-col gap-0.5", has ? "max-w-[12rem]" : "max-w-full", has && !strong && "items-center text-center")}>
      {has ? <span className="text-xs text-balance text-ink-secondary [overflow-wrap:anywhere]">{term.label}</span> : null}
      <span
        dir={has ? "ltr" : undefined}
        className={cn("text-base leading-normal text-ink tabular-nums", has ? "whitespace-nowrap" : "[overflow-wrap:anywhere]", strong ? "font-semibold" : "font-medium")}
      >
        {has ? term.value : term.label}
      </span>
      {has ? <span className="sr-only">,</span> : null}
    </span>
  )
}

function Op({ sign, said }: { sign: string; said: string }) {
  return (
    <span data-slot="formula-op" className="text-base leading-normal font-medium text-ink-secondary">
      <span aria-hidden="true">{sign}</span>
      <span className="sr-only">{said}</span>
    </span>
  )
}

const dev = (() => {
  try {
    return process.env.NODE_ENV !== "production"
  } catch {
    return false
  }
})()

/**
 * What is wrong with an equation's parts, as sentences; empty when it reads right. A quantity and a
 * sign take turns, brackets open before they close and every one closes. Formula reports these in
 * development; call it in a test to keep a formula honest.
 */
export function formulaProblems(parts: FormulaToken[]): string[] {
  const out: string[] = []
  if (!parts.length) return ["It has nothing after the equals sign; give it the quantities it adds up."]
  let depth = 0
  // What came before: "start", a quantity, a sign, an opening or a closing bracket.
  let prev = "start" as "start" | "q" | "o" | "l" | "r"
  for (const [i, t] of parts.entries()) {
    const at = `part ${i + 1}`
    const kind = typeof t !== "string" ? "q" : t === "(" ? "l" : t === ")" ? "r" : "o"
    if (kind === "q" && (prev === "q" || prev === "r")) out.push(`Two quantities meet at ${at} with no sign between them.`)
    if (kind === "o" && (prev === "o" || prev === "l" || prev === "start")) out.push(`A sign at ${at} has no quantity before it.`)
    if (kind === "l" && (prev === "q" || prev === "r")) out.push(`A bracket opens at ${at} straight after a quantity, with no sign between.`)
    if (kind === "r") {
      if (prev === "o" || prev === "l" || prev === "start") out.push(`A bracket closes at ${at} with no quantity before it.`)
      if (--depth < 0) {
        out.push(`A bracket closes at ${at} that never opened.`)
        depth = 0
      }
    }
    if (kind === "l") depth++
    prev = kind
  }
  if (prev === "o" || prev === "l") out.push("It ends on a sign or an opening bracket.")
  if (depth > 0) out.push(`${depth} bracket${depth > 1 ? "s open" : " opens"} and never close${depth > 1 ? "" : "s"}.`)
  return out
}

const NEGATIVE = /^(\s*)[-−‒–]\s*/

/**
 * The parts with negative figures written as maths writes them: minus a negative is plus ("− −1,837"
 * becomes "+ 1,837"), plus a negative is minus, a negative after × or ÷ is bracketed ("× (−3)"), and
 * every minus is the real sign, not a hyphen. Only figures given as text are read.
 */
export function formulaSigns(parts: FormulaToken[]): FormulaToken[] {
  const out: FormulaToken[] = []
  for (const p of parts) {
    if (typeof p === "string" || typeof p.value !== "string" || !NEGATIVE.test(p.value)) {
      out.push(p)
      continue
    }
    const abs = p.value.replace(NEGATIVE, "$1")
    const prev = out[out.length - 1]
    if (prev === "-" || prev === "−") {
      out[out.length - 1] = "+"
      out.push({ ...p, value: abs })
    } else if (prev === "+") {
      out[out.length - 1] = "−"
      out.push({ ...p, value: abs })
    } else if (prev === "*" || prev === "×" || prev === "/" || prev === "÷") out.push({ ...p, value: `(−${abs})` })
    else out.push({ ...p, value: `−${abs}` })
  }
  return out
}

export function Formula({ result: givenResult, parts: given, rule, className }: FormulaProps) {
  const parts = formulaSigns(given)
  const result = typeof givenResult.value === "string" ? { ...givenResult, value: givenResult.value.replace(NEGATIVE, "$1−") } : givenResult
  if (dev) {
    const problems = formulaProblems(parts)
    if (problems.length) console.warn(`AiMY formula "${result.label}": ${problems.join(" ")}`)
  }
  // Nothing to explain: no dangling "Take-home =".
  if (!parts.some((p) => typeof p !== "string")) return null
  // A line breaks before a sign, as typeset maths does: each sign and opening bracket travels with the
  // quantity after it, a closing bracket with the one before, so no line ends on "−".
  const units: React.ReactNode[][] = [[<Term key="r" term={result} strong />]]
  let pending: React.ReactNode[] = [<Op key="eq" sign="=" said="equals" />]
  parts.forEach((p, i) => {
    if (typeof p !== "string") {
      units.push([...pending, <Term key={i} term={p} />])
      pending = []
      return
    }
    const [sign, said] = SAY[p] ?? [p, p]
    const op = <Op key={i} sign={sign} said={said} />
    if (p === ")" && !pending.length) units[units.length - 1]!.push(op)
    else pending.push(op)
  })
  if (pending.length) units[units.length - 1]!.push(...pending)
  return (
    <div data-slot="formula" className={cn("flex flex-col gap-2", className)}>
      <p className="flex flex-wrap items-end gap-x-2.5 gap-y-3">
        {units.map((u, i) => (
          <span key={i} className="flex items-end gap-x-2.5">
            {u}
          </span>
        ))}
      </p>
      {rule ? <p className="text-sm text-ink-secondary">{rule}</p> : null}
    </div>
  )
}

/** Several formulas, one per row, with a hairline between: how an estimate is worked out, step by step. */
export function Formulas({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div data-slot="formulas" className={cn("flex flex-col divide-y divide-hairline [&>*]:py-4 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0", className)}>{children}</div>
}
