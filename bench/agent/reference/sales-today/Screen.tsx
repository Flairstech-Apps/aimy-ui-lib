import { Button } from "@/components/button"
import { KpiWidget } from "@/components/kpi-widget"
import { StatTile, StatTiles } from "@/components/stat-tile"
import { toast, Toaster } from "@/components/toast"
import { TrendChart } from "@/components/trend-chart"

// Open pipeline, £k, over the last 8 weeks.
const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"]
const PIPELINE = [410, 432, 455, 448, 470, 462, 441, 428]

export default function Screen() {
  const open = (what: string) => toast(`Opened ${what}`)
  return (
    <main className="flex flex-col gap-8 p-6">
      <h1 className="text-xl font-semibold text-ink">Today, Wednesday 3 December</h1>
      <StatTiles>
        <StatTile
          label="Calls made"
          value="96"
          tone="warn"
          sub="44 fewer than a usual day by now. Show the 38 callable now"
          onClick={() => open("the 38 callable contacts")}
        />
        <StatTile
          label="Meetings booked"
          value="7 of 12"
          sub="5 to go for the target Mariam set. Show the 9 who said maybe"
          onClick={() => open("the 9 who said maybe")}
        />
        <StatTile
          label="Open pipeline"
          value="£428k"
          tone="warn"
          sub="£42k less than at its peak in week 5. Show the 4 stalled deals"
          onClick={() => open("the 4 stalled deals")}
        />
      </StatTiles>
      <h2 className="text-lg font-semibold text-ink">This week</h2>
      <KpiWidget
        label="Meetings booked this week"
        value="7"
        sub="0 on Monday · 12 is the target Mariam set"
        state={{ word: "behind", tone: "warn" }}
        series={[0, 2, 4, 7, null]}
        goal={{ value: 12, label: "Target" }}
        pointName={(i) => ["Mon", "Tue", "Wed", "Thu", "Fri"][i] ?? ""}
        start="Monday"
        keyLabel="Today"
        summary="Meetings booked this week: 0 on Monday, 7 by Wednesday, against a target of 12."
        note={
          <Button size="sm" onClick={() => open("the 9 who said maybe")}>
            Call the 9 who said maybe
          </Button>
        }
      />
      <h2 className="text-lg font-semibold text-ink">Pipeline</h2>
      <TrendChart
        title="Open pipeline, £k"
        ranges={[{ key: "8w", label: "8 weeks", labels: WEEKS, scores: PIPELINE, flags: [6, 7] }]}
        format={(v) => `£${v}k`}
        pointNote={(_, i) => (i >= 6 ? "Fell as 4 deals stalled" : undefined)}
        actions={
          <Button size="sm" onClick={() => open("the 4 stalled deals")}>
            Review the 4 stalled deals
          </Button>
        }
      />
      <Toaster />
    </main>
  )
}
