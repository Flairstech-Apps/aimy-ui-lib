"use client"

import { Bug } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"

// An error with where it happened (AI Elements' Stack Trace), for developer
// products and AiMY's own tool failures: the error's kind and message first,
// then the frames, with the project's own code shown and the frames inside
// libraries (node_modules, the runtime) folded to a line that counts them.
// Each frame names the function and the file and line, which an editor link
// can open. Never shown to people who aren't developers: they get a
// RecoveryState that says what happened and what to do.
//
//   <StackTrace error={err} openFile={(file, line) => openInEditor(file, line)} />

export type Frame = { fn: string; file: string; line?: number; column?: number; library: boolean }

/** V8 and Firefox stack lines as frames. Lines that aren't frames are left out. */
export function parseStack(stack: string): Frame[] {
  const out: Frame[] = []
  for (const raw of stack.split("\n")) {
    const l = raw.trim()
    const v8 = l.match(/^at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?$/)
    const ff = l.match(/^(.*?)@(.+?):(\d+):(\d+)$/)
    const m = v8 ?? ff
    if (!m) continue
    const file = m[2]!
    out.push({
      fn: (m[1] || "anonymous").trim(),
      file,
      line: Number(m[3]),
      column: Number(m[4]),
      library: /node_modules|node:internal|^node:|<anonymous>|\(native\)/.test(file),
    })
  }
  return out
}

type StackTraceProps = {
  error: Error | string | { name?: string; message?: string; stack?: string }
  /** Opens a frame's file (in an editor, a repo). Shown as a link on each of the project's frames. */
  openFile?: (file: string, line?: number) => void
  className?: string
}

export function StackTrace({ error, openFile, className }: StackTraceProps) {
  const given = typeof error === "string" ? { name: "Error", message: error.split("\n")[0], stack: error } : error
  const e = { name: given.name || "Error", message: given.message?.trim() || "No message came with this error.", stack: given.stack }
  const frames = parseStack(e.stack ?? "")
  const [showAll, setShowAll] = useState(false)
  const own = frames.filter((f) => !f.library)
  const shown = showAll ? frames : own.length ? own : frames.slice(0, 5)
  const hidden = frames.length - shown.length
  return (
    <figure data-slot="stack-trace" className={cn("overflow-hidden rounded-lg border border-edge bg-card text-xs", className)}>
      <figcaption className="flex items-start gap-2 bg-err-bg px-3 py-2">
        <span className="flex h-[1lh] shrink-0 items-center">
          <Bug className="size-3.5 text-err-text" aria-hidden="true" />
        </span>
        <span className="min-w-0 [overflow-wrap:anywhere]">
          <span className="font-semibold text-err-text">{e.name || "Error"}: </span>
          <span className="font-mono text-ink">{e.message}</span>
        </span>
      </figcaption>
      {frames.length ? (
        <ol className="flex flex-col gap-1 px-3 py-2 font-mono text-2xs">
          {shown.map((f, i) => (
            <li key={i} className="flex flex-wrap gap-x-2 [overflow-wrap:anywhere]">
              <span className={cn("font-semibold", f.library ? "text-ink-secondary" : "text-ink")}>{f.fn}</span>
              {openFile && !f.library ? (
                <button type="button" className="text-ink-action underline underline-offset-2" onClick={() => openFile(f.file, f.line)}>
                  {f.file}:{f.line}
                </button>
              ) : (
                <span className="text-ink-secondary">
                  {f.file}:{f.line}
                </span>
              )}
            </li>
          ))}
        </ol>
      ) : null}
      {hidden > 0 ? (
        <div className="border-t border-hairline px-3 py-1.5">
          <Button size="sm" variant="text" onClick={() => setShowAll(true)}>
            Show {hidden} more {hidden === 1 ? "frame" : "frames"} from libraries
          </Button>
        </div>
      ) : null}
    </figure>
  )
}
