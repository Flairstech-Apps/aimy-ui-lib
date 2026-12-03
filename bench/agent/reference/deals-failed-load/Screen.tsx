import { useState } from "react"
import { RecoveryState } from "@/components/recovery"
import { StatTile, StatTiles } from "@/components/stat-tile"
import { toast, Toaster } from "@/components/toast"
import { classifyError } from "@/lib/recovery-kinds"

// What came back, as the request library reported it (kept for the logs, never shown).
const dealsError = { code: "ECONNABORTED", message: "timeout of 15000ms exceeded", config: { url: "/api/deals" } }
const commissionError = {
  message: "Request failed",
  response: { data: { error: "insufficient_permissions" }, headers: { "x-request-id": "req-7f3a91" } },
}

export default function Screen() {
  const deals = classifyError(dealsError)
  const commission = classifyError(commissionError)
  const [tries, setTries] = useState(1)
  return (
    <main className="flex flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold text-ink">Sales dashboard</h1>
      <StatTiles>
        <StatTile
          label="Calls made today"
          value="96"
          tone="warn"
          sub="44 fewer than a usual 140 by now. Show the 38 callable now"
          onClick={() => toast("Opened the 38 callable contacts")}
        />
      </StatTiles>
      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby="deals" className="flex flex-col gap-2">
          <h2 id="deals" className="text-lg font-semibold text-ink">
            Open deals
          </h2>
          <RecoveryState
            kind={deals.kind}
            display="widget"
            attempt={tries}
            autoFocus={false}
            reference={deals.reference}
            onAction={() => setTries((n) => Math.min(3, n + 1))}
          />
        </section>
        <section aria-labelledby="commission" className="flex flex-col gap-2">
          <h2 id="commission" className="text-lg font-semibold text-ink">
            Commission
          </h2>
          <RecoveryState
            kind={commission.kind}
            display="section"
            autoFocus={false}
            reference={commission.reference}
            message="Your role can't see commissions. Ask your sales manager for access if you need them."
            onAction={() => toast("Checked your access again")}
          />
        </section>
      </div>
      <Toaster />
    </main>
  )
}
