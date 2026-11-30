<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI components: Charts

Install any with `npx shadcn@latest add @aimy/<name>` (or `https://aimy-ui-lib.aimy.flairstech.com/r/<name>.json`), or import it from `@flairstech-aimy/ui`. Each page is also Markdown: add .md to its address.

- **KPI widget** (`@aimy/kpi-widget`): Sales' floor widget: one measure over time against what was promised. https://aimy-ui-lib.aimy.flairstech.com/components/kpi-widget/
- **Progress to target** (`@aimy/target-bar`): Sales' attainment bar: the figure of its target and the share in words, then one bar with what is in (solid accent), what AiMY expects could still come (hatched), the target crossing the bar and today's pace as a tick inside it. https://aimy-ui-lib.aimy.flairstech.com/components/target-bar/
- **Bar list** (`@aimy/bar-list`): A bar per category, as QA's audit panel and the operations hub draw them. https://aimy-ui-lib.aimy.flairstech.com/components/bar-list/
- **Funnel** (`@aimy/funnel`): Sales' funnel: a name, a pill bar and a right-aligned count a row. https://aimy-ui-lib.aimy.flairstech.com/components/funnel/
- **Sparkline** (`@aimy/sparkline`): Knowledge's before-and-after line: the line before a change in the reading ink, after it in the brand, the change a dashed line in the action ink, named underneath. https://aimy-ui-lib.aimy.flairstech.com/components/sparkline/
- **Score tile** (`@aimy/score-tile`): QA's quality-score summary: the score in its tone, how far from the goal, how it moved with a Lucide arrow, and a small curve of the period that is also the button opening the full trend (aria-expanded, aria-controls), with the data's source under it. https://aimy-ui-lib.aimy.flairstech.com/components/score-tile/
- **Trend chart** (`@aimy/trend-chart`): QA's quality-score trend: ranges (Segmented), Compare (Chip), average/peak/low figures, a smooth accent curve over a fading area, the previous period dashed, a dashed goal with its pill, peak/low/latest written at their points, flagged dips banded in red, and a pointer or arrow-key readout. https://aimy-ui-lib.aimy.flairstech.com/components/trend-chart/
- **Donut** (`@aimy/donut`): QA's pass/borderline/fail ring: contiguous arcs from twelve o'clock; pointing at a part or its key row (or focusing the row) thickens it with a glow, dims the rest and says it in the centre in its ink. https://aimy-ui-lib.aimy.flairstech.com/components/donut/
- **Heatmap** (`@aimy/heatmap`): QA's goal-by-week grid: a row per goal, a column per period, each cell its score tinted by band, a coaching dot with its note, 'none' where there is no score. https://aimy-ui-lib.aimy.flairstech.com/components/heatmap/
- **Leaderboard** (`@aimy/leaderboard`): QA's achievers list: ranked, no bars; a rank badge in medal inks for the first three, the name, and each measure labelled and right-aligned. https://aimy-ui-lib.aimy.flairstech.com/components/leaderboard/
