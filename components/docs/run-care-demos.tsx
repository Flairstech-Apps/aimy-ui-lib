"use client"

import { useState } from "react"
import { ActionReview } from "@/registry/aimy/ui/action-review"
import { Claim } from "@/registry/aimy/ui/claim-check"
import { Message } from "@/registry/aimy/ui/message"
import { RunProblem } from "@/registry/aimy/ui/run-problem"
import { RunRecap } from "@/registry/aimy/ui/run-recap"
import { toast } from "@/registry/aimy/ui/toast"
import { approvedInARow, stopAsking, type ActionRule, type Answered, type ReviewAction } from "@/registry/aimy/lib/agent-run"

export function RunProblemDemo() {
  const [stage, setStage] = useState("Won")
  return (
    <div className="flex flex-col gap-4">
      <RunProblem
        kind="stopped"
        task="Kestrel's renewal"
        reason="The CRM didn't answer when AiMY asked for the contract's end date."
        done={[{ label: "Read the last three emails with Dana Whitfield" }]}
        kept={<p>Dana asked for the same terms, with invoices sent monthly.</p>}
        onRetry={() => toast("Trying the CRM again")}
        onRetryDifferently={() => toast("AiMY will ask the contracts folder instead")}
        onTakeOver={() => toast("Opened the contract for you")}
      />
      <RunProblem
        kind="wrong"
        task="Kestrel's renewal"
        reason="AiMY moved Harbour Foods instead of Kestrel Logistics."
        done={[
          { label: `Moved Harbour Foods to ${stage}`, undo: () => setStage("Proposal") },
          { label: "Sent the stage change to Youssef Amin" },
        ]}
        onRetryDifferently={() => toast("AiMY will check the deal's name first")}
      />
    </div>
  )
}

export function RunRecapDemo() {
  const [moved, setMoved] = useState(true)
  const [ended] = useState(() => Date.now() - 42 * 60000)
  return (
    <RunRecap
      task="Kestrel's renewal"
      ended="finished"
      at={ended}
      irreversible={["Sent the renewal email to Dana Whitfield"]}
      changes={moved ? [{ label: "Moved Kestrel Logistics to Proposal", undo: () => setMoved(false) }, { label: "Set the renewal date to 31 December" }] : [{ label: "Set the renewal date to 31 December" }]}
      waiting={{ label: "a discount of £650, over your £500 limit", onOpen: () => toast("Opened the review") }}
      checked={["The contract end date, against the CRM", "Same-terms renewals need no approval, from the Renewals policy"]}
      onOpen={() => toast("Opened the run")}
    />
  )
}

export function ClaimDemo() {
  const [checked, setChecked] = useState(false)
  return (
    <Message speaker="aimy">
      <p>
        <Claim check="tool" by="the CRM">
          Kestrel&apos;s contract ends on 31 December.
        </Claim>{" "}
        <Claim check="person" by="Lina Farouk">
          Same-terms renewals need no approval.
        </Claim>{" "}
        {checked ? (
          <Claim check="tool" by="the usage report">
            Their usage grew 18% this quarter.
          </Claim>
        ) : (
          <Claim check="none" onCheck={() => setChecked(true)}>
            Their usage grew 18% this quarter.
          </Claim>
        )}
      </p>
    </Message>
  )
}

const SEND: ReviewAction[] = [
  { name: "send_follow_up", title: "Send the follow-up to Youssef Amin?", verb: "Send the follow-up", args: { to: "Youssef Amin", when: "Today, 16:00" }, allowed: ["approve", "edit", "reject"] },
]

export function StopAskingDemo() {
  const [rules, setRules] = useState<ActionRule[]>([{ name: "send_follow_up", label: "Send a follow-up after a call", level: "ask" }])
  const [answered] = useState<Answered[]>(Array.from({ length: 8 }, () => ({ name: "send_follow_up", decision: "approve" as const })))
  const level = rules.find((r) => r.name === "send_follow_up")?.level
  return (
    <div className="flex flex-col gap-3">
      <ActionReview
        actions={SEND}
        onSubmit={() => {}}
        approvedInARow={(a) => approvedInARow(answered, a.name)}
        onStopAsking={(a) => {
          const was = rules
          setRules(stopAsking(rules, a.name))
          return () => setRules(was)
        }}
      />
      <p className="text-xs text-ink">AiMY {level === "ask" ? "asks before" : "does it, then tells you, for"}: sending a follow-up after a call.</p>
    </div>
  )
}
