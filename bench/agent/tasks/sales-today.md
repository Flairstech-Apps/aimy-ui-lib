---
id: sales-today
type: new-screen
area: dashboard
expect: [StatTiles|StatTile, TrendChart|KpiWidget]
avoid:
  - pattern: "<svg|<polyline|<path[\\s>]"
    why: charts and figures come from the library, never hand-drawn SVG
  - pattern: "from [\"'](?:recharts|chart\\.js|react-chartjs-2|victory|@nivo/|@visx/)"
    why: no second chart library
---

Build today's page for a sales team lead. It shows the calls the team has made so far against a usual
day (they average 140 by now; today it is 96), the meetings booked this week against the target of 12
that the sales director set (7 so far), and the open pipeline over the last 8 weeks. Each figure says
what it means for the team and sits beside the action that uses it.
