"use client"

import { CircleCheck, CircleDashed } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/button"
import { cn } from "@/lib/utils"

// Whether each thing AiMY says was checked, and by what: AiMY's own word, a
// tool that checked it, or a person. Showing sources and checks cuts reliance
// on wrong answers, where an explanation alone raises it, so a claim that
// matters says which it is, in words and colour, right after it. An
// unchecked claim can offer the check in one click. AnswerPart says where a
// part came from; Claim says whether it was checked.
//
//   <Claim check="tool" by="the CRM">Kestrel's contract ends on 31 December.</Claim>
//   <Claim check="person" by="Lina Farouk">Same-terms renewals need no approval.</Claim>
//   <Claim check="none" onCheck={checkInCrm}>They are likely to renew.</Claim>

export type ClaimCheckKind = "none" | "tool" | "person"

type ClaimProps = {
  /** none: only AiMY's word. tool: a tool checked it. person: a person checked it. */
  check: ClaimCheckKind
  /** What checked it: "the CRM", "Lina Farouk". */
  by?: string
  /** For an unchecked claim: check it now. */
  onCheck?: () => void
  children: ReactNode
  className?: string
}

const said = (check: ClaimCheckKind, by?: string) =>
  check === "none" ? "AiMY's word, not checked" : `Checked by ${by ?? (check === "tool" ? "a tool" : "a person")}`

export function Claim({ check, by, onCheck, children, className }: ClaimProps) {
  const ok = check !== "none"
  const Icon = ok ? CircleCheck : CircleDashed
  return (
    <span data-slot="claim" data-check={check} className={cn("inline", className)}>
      <span className="text-ink">{children}</span>{" "}
      <span className={cn("inline-flex items-baseline gap-1 text-xs font-semibold whitespace-nowrap", ok ? "text-ok-text" : "text-warn-text")}>
        <Icon className="size-3 shrink-0 translate-y-[0.1em]" aria-hidden="true" />
        {said(check, by)}
      </span>
      {!ok && onCheck ? (
        <>
          {" "}
          <Button size="sm" variant="text" onClick={onCheck} className="h-auto py-0 align-baseline">
            Check it
          </Button>
        </>
      ) : null}
    </span>
  )
}
