"use client"

import { Check, SquareTerminal, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/button"
import { CopyButton } from "@/components/copy-button"
import { cn } from "@/lib/utils"

// A command AiMY ran and what it printed (AI Elements' Terminal): the command
// on the head with Copy, where it stands in words (Running, Finished, Failed
// with its exit code), and the output in the mono face. Output wraps and
// never scrolls sideways; a long one is held to a height and scrolls down,
// following new lines while it runs. Colour codes in the output are removed;
// the words carry the meaning.
//
//   <TerminalOutput command="pnpm test" output={log} status="failed" exitCode={1} />

type TerminalOutputProps = {
  command: string
  output: string
  status: "running" | "finished" | "failed"
  exitCode?: number
  className?: string
}

/** Lines shown before "Show all". */
const TAIL = 200

// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g

export function TerminalOutput({ command, output, status, exitCode, className }: TerminalOutputProps) {
  const [all, setAll] = useState(false)
  const pre = useRef<HTMLPreElement>(null)
  const lines = output.replace(ANSI, "").split("\n")
  // A long log shows its end, where the result is; the rest is one press away.
  const hidden = all ? 0 : Math.max(0, lines.length - TAIL)
  const text = (hidden ? lines.slice(-TAIL) : lines).join("\n")
  // While it runs, follow new lines, unless the person has scrolled up to read.
  useEffect(() => {
    const el = pre.current
    if (!el || status !== "running") return
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 48) el.scrollTop = el.scrollHeight
  }, [text, status])
  return (
    <figure data-slot="terminal-output" data-status={status} className={cn("overflow-hidden rounded-lg border border-edge bg-card", className)}>
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-hairline bg-w03 px-3 py-1.5 text-xs">
        <span className="flex min-w-0 flex-[1_1_14rem] items-center gap-1.5 font-mono font-semibold text-ink [overflow-wrap:anywhere]">
          <SquareTerminal className="size-3.5 shrink-0 text-ink-secondary" aria-hidden="true" />
          {command}
        </span>
        <span
          role="status"
          className={cn(
            "flex items-center gap-1 font-semibold",
            status === "failed" ? "text-err-text" : status === "finished" ? "text-ok-text" : "text-ink-secondary"
          )}
        >
          {status === "running" ? (
            <span className="mini-spin" aria-hidden="true" />
          ) : status === "failed" ? (
            <X className="size-3.5" strokeWidth={3} aria-hidden="true" />
          ) : (
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
          )}
          {status === "running" ? "Running" : status === "failed" ? `Failed${exitCode !== undefined ? `, exit code ${exitCode}` : ""}` : "Finished"}
        </span>
        <CopyButton value={command} what="the command" />
      </figcaption>
      {hidden ? (
        <div className="border-b border-hairline px-3 py-1.5">
          <Button size="sm" variant="text" onClick={() => setAll(true)}>
            Show the first {hidden.toLocaleString("en-GB")} {hidden === 1 ? "line" : "lines"} too
          </Button>
        </div>
      ) : null}
      <pre
        ref={pre}
        tabIndex={0}
        aria-label={`Output of ${command}`}
        className="max-h-72 overflow-y-auto px-3 py-2 font-mono text-2xs leading-relaxed whitespace-pre-wrap text-ink [overflow-wrap:anywhere]"
      >
        {text || (status === "running" ? "Waiting for output." : "No output.")}
      </pre>
    </figure>
  )
}
