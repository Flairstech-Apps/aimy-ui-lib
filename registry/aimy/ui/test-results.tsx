"use client"

import { Check, ChevronDown, MinusCircle, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"

// What a test run found (AI Elements' Test Results): a head that says it in
// words ("1 failed, 41 passed, 2 skipped") with what to do, failures first and
// open with their message, then the suites that passed, folded. Each test says
// passed, failed or skipped in words beside its mark, never colour alone.
//
//   <TestResults suites={[{ name: "checkout.test.ts", tests: [{ name: "adds VAT", status: "failed", message: "Expected 120, got 100" }] }]} />

export type TestCase = { name: string; status: "passed" | "failed" | "skipped"; duration?: number; message?: string }
export type TestSuite = { name: string; tests: TestCase[] }

const MARK = {
  passed: { Icon: Check, ink: "text-ok-text", word: "passed" },
  failed: { Icon: X, ink: "text-err-text", word: "failed" },
  skipped: { Icon: MinusCircle, ink: "text-ink-secondary", word: "skipped" },
} as const

export function TestResults({ suites, className }: { suites: TestSuite[]; className?: string }) {
  const all = suites.flatMap((s) => s.tests)
  const count = (k: TestCase["status"]) => all.filter((t) => t.status === k).length
  const failed = count("failed")
  const passed = count("passed")
  const skipped = count("skipped")
  // What ran, in words. "Everything passed" only when something passed and nothing failed.
  const summary = !all.length
    ? "No tests ran"
    : !failed && !passed
      ? `Nothing ran: ${skipped} skipped`
      : [failed ? `${failed} failed` : "", `${passed} passed`, skipped ? `${skipped} skipped` : ""].filter(Boolean).join(", ")
  const next = failed
    ? `. Fix the ${failed === 1 ? "failure" : "failures"} below first.`
    : !passed
      ? ". Check why nothing ran."
      : skipped
        ? ". Everything that ran passed."
        : ". Everything passed."
  const ordered = [...suites].sort((a, b) => Number(b.tests.some((t) => t.status === "failed")) - Number(a.tests.some((t) => t.status === "failed")))
  return (
    <section data-slot="test-results" aria-label="Test results" className={cn("flex flex-col gap-2", className)}>
      <p className={cn("text-meta font-semibold", failed ? "text-err-text" : passed ? "text-ok-text" : "text-warn-text")} role="status">
        {summary}
        <span className="font-medium text-ink">{next}</span>
      </p>
      <ul className="flex flex-col gap-1.5">
        {ordered.map((s) => (
          <Suite key={s.name} suite={s} />
        ))}
      </ul>
    </section>
  )
}

function suiteWords(suite: TestSuite) {
  const n = (k: TestCase["status"]) => suite.tests.filter((t) => t.status === k).length
  if (!suite.tests.length) return "No tests"
  if (n("failed")) return `${n("failed")} failed`
  if (!n("passed")) return `${n("skipped")} skipped`
  return `${n("passed")} passed${n("skipped") ? `, ${n("skipped")} skipped` : ""}`
}

/** In a big suite the failures are listed and the rest wait behind one button. */
const SHOWN = 20

function Suite({ suite }: { suite: TestSuite }) {
  const failing = suite.tests.filter((t) => t.status === "failed").length
  const [open, setOpen] = useState(failing > 0)
  const [all, setAll] = useState(false)
  const ordered = [...suite.tests].sort((x, y) => Number(y.status === "failed") - Number(x.status === "failed"))
  const list = all ? ordered : ordered.slice(0, Math.max(SHOWN, failing))
  const rest = ordered.length - list.length
  return (
    <li className="rounded-lg border border-edge bg-card">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-start text-xs transition-[background-color] duration-(--t-fast) ease-out hover:bg-w03"
      >
        <span className="flex h-[1lh] shrink-0 items-center">
          {failing ? <X className="size-3.5 text-err-text" strokeWidth={3} aria-hidden="true" /> : <Check className="size-3.5 text-ok-text" strokeWidth={3} aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1 font-mono font-semibold text-ink [overflow-wrap:anywhere]">{suite.name}</span>
        <span className={cn("font-semibold", failing ? "text-err-text" : "text-ink-secondary")}>
          {suiteWords(suite)}
        </span>
        <span className="flex h-[1lh] shrink-0 items-center">
          <ChevronDown className={cn("size-3.5 text-ink-secondary transition-[rotate] duration-(--t-base) ease-out", open && "rotate-180")} aria-hidden="true" />
        </span>
      </button>
      {open ? (
        <ol className="flex flex-col gap-1 px-3 pb-3 ps-8 text-xs">
          {list.map((t, i) => {
            const m = MARK[t.status]
            return (
              <li key={i} className="flex flex-col">
                <span className="flex items-start gap-1.5">
                  <span className="flex h-[1lh] shrink-0 items-center">
                    <m.Icon className={cn("size-3", m.ink)} strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-ink [overflow-wrap:anywhere]">
                    {t.name}
                    <span className={cn("font-semibold", m.ink)}> · {m.word}</span>
                  </span>
                  {t.duration !== undefined ? <span className="text-ink-secondary tabular-nums">{t.duration} ms</span> : null}
                </span>
                {t.message && t.status === "failed" ? (
                  <pre className="mt-1 rounded-md bg-err-bg px-2 py-1.5 font-mono text-2xs whitespace-pre-wrap text-ink [overflow-wrap:anywhere]">{t.message}</pre>
                ) : null}
              </li>
            )
          })}
        </ol>
      ) : null}
      {open && rest > 0 ? (
        <div className="px-3 pb-3 ps-8">
          <Button size="sm" variant="text" onClick={() => setAll(true)}>
            Show {rest.toLocaleString("en-GB")} more {rest === 1 ? "test" : "tests"}
          </Button>
        </div>
      ) : null}
    </li>
  )
}
