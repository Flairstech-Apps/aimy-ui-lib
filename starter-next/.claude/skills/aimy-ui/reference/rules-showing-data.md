<!-- Written by scripts/agent-files.mjs from agents/rules.md and registry.json. Edit those, not this. -->

# AiMY UI rules: Showing data

Showing data (the Data page, /foundations/data/):

- Every number says what it is against: a target, band or limit someone actually set, the last period, or a usual day. Never invent a target or a plan to compare with; with nothing set, say so in words (`No band set`, `No target set`), never 0 or a blank. Put the action that uses the number beside it.
- Pick the visual by the question the reader asks: a state is a `Tag`; a value against a band or range is `BandFit`; progress to a target is `TargetBar`; one headline figure is `StatTile` or `KpiWidget`; movement is `Sparkline` (in a row or tile) or `TrendChart` (when the shape is the point); parts of a whole are `Donut` (two to five) or `BarList` (more, sorted); a ranking is `Leaderboard` (people), `RankedList` (in a reply, when the reason matters) or `BarList`; drop-off is `Funnel`; when it happens is `Heatmap`; exact values to look up are a `DataTable`. A chart only when its shape tells more than the figure; one or two values are words or a tag.
- A state is words and colour, never colour alone; its tone says whether it is a problem for us. A direction is an arrow and words that agree ("↑ 5% above band", "↓ 3 fewer than last week"), never an arrow, a colour or a bare "+5%" on its own.
- Whatever explains a number opens on hover, keyboard focus and tap alike (`HoverCard`), never on hover only; a `Tooltip` holds only read-only words on a control that takes focus. How the number is worked out goes in the card as a `Formula`.
