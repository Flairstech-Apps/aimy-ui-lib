import { ConflictPair } from "@/components/conflict-pair"

// Two sources that disagree, side by side, so the person picks the one that's right.
export function RefundConflict({ review }: { review: (title: string) => void }) {
  return (
    <ConflictPair
      sides={[
        { source: { id: "a", title: "Refund policy 2025", status: "outdated" }, says: "Refunds within 14 days.", meta: "Confluence · used 14 times in 90 days" },
        { source: { id: "b", title: "Refund policy 2026", status: "current" }, says: "Refunds within 30 days.", meta: "Zendesk · used twice" },
      ]}
      onPick={(side) => review(side.source.title)}
    />
  )
}
