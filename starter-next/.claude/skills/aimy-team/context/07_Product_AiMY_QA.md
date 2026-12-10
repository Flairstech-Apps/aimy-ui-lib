# AiMY QA — Product Context

## Overview

**Domain:** Quality Assurance and Performance Analytics
**Full name:** AiMY Quality Assurance
**Product accent color:** Pink/Magenta (QA-specific from logo system)
**Primary users:** QA analysts, QA managers, team leads, operations admins
**Design mode:** Both light and dark mode fully designed
**Scope note:** AiMY QA has absorbed the deprecated AiMY Analytics product. It is the primary analytics and reporting surface for the ecosystem.
**Figma files:** wm3ez9uRllns63omM08T2M (dedicated QA file), Mxh6Jlr7mPsIByKz02xXmE (node 8321:175 and 8321:1155)

AiMY QA audits agent interactions across phone calls, emails, chats, and tickets. It evaluates each interaction against a customizable checklist, generates data-backed performance scores, and surfaces AI-driven insights about trends, anomalies, and coaching opportunities — all at scale without manual review overhead.

---

## Key Screens

### 1. Main Dashboard — Overview Tab
The primary view. Layout in two rows of panels:

**Top row:**
- First Response Time metric card — average time, target benchmark, trend vs. last week, "Optimize Response Times" CTA
- Resolution Time metric card — same structure as above
- Sentiment Analysis panel — Positive/Neutral/Negative counts with percentage change indicators
- Tickets Evaluation panel — pass percentage and fail percentage shown as a donut chart

**Tab navigation below top row:** Overview | Agent Performance | Quality Analysis | Reports

**Bottom section (two columns):**

Left column:
- AI Insights panel — "Your AI assistant is monitoring performance and identifying trends"
  - List of proactive AI-generated alerts with severity icons
  - "View All Alerts & AI Recommendations" CTA
  - "View All Alerts & AI Recommendations" secondary CTA

Right column:
- Areas of Improvement (KPIs) — horizontal bar chart per behavioral KPI dimension
  - Each bar labeled (e.g. "Did the agent promote the product?")
  - Percentage score per KPI
  - "Optimize Response Times" CTA
- Performance Overview panel — Total Audit count, Average Score, Failed KPIs Score, Average Sentiment label

**Full-width bottom:**
- Quality Score line chart — monthly trend over the year with "Highest in the year" annotation
- Filter chips: Company, Product, Period, Type
- Conversational input at very bottom: "Filter audits by product or time... e.g. Show me the latest tickets from QA"

### 2. Main Dashboard — Agent Performance Tab
- Per-agent breakdown showing individual scores, KPI compliance rates, pass/fail
- Identifies agents below quality threshold
- Grouped by team or product
- Light mode: clean table layout with color-coded score badges
- Dark mode: same data in dark surface

### 3. Agent Detail Performance Screen
A dedicated screen showing one agent's full performance profile:
- Response time metrics
- Individual KPI scores with bar charts
- Sentiment breakdown for that agent
- Quality Score trend over time (per-agent)
- Ticket/call volume

### 4. Quality Analysis Tab
- Breakdown of scored interactions by category
- Checklist pass/fail rates per step
- Pattern detection (recurring failures, common missed steps)

### 5. Reports Tab
- Export and scheduled reporting
- Time period selector
- Report format options

### 6. Personal Dashboard Variant (Greeting View)
A personalized variant with:
- Greeting: "Hello, [Name]" or "Hello, Albeir — How can I help you today?" in display text
- Date shown below greeting
- Same metrics but with a right-side AiMY chat panel for natural language data queries
- Quick action cards: "Learn", "Leave", "Leave" (placeholder labels in current design)
- This variant makes QA feel like an AI assistant rather than a traditional dashboard

### 7. Light Mode vs Dark Mode
Both are fully designed. The light mode uses white/gray surfaces with blue accents. The dark mode uses Deep dark backgrounds with purple/teal accents for data visualization.

---

## AI Insights System

The AI Insights panel proactively generates and surfaces:

| Insight Type | Icon | Example |
|---|---|---|
| Anomaly alert | Warning triangle (red) | "Dispute System detected anomalies in agent behavior" |
| Performance warning | Warning triangle (orange) | "5 agents have slipped below the quality threshold this week" |
| Systemic issue | Info circle | "Quality issues are repeating, another 5 agents are under expected standards" |
| SLA risk | Warning | "Response times are falling behind targets. Average first response is 45 minutes" |
| Positive trend | Checkmark (green) | "Your team's resolution rate improved by 8% this week" |
| Pattern detection | Info | "3 agents handling technical support tickets are consistently getting lower CSAT scores" |

Each insight is actionable and links to the relevant data or agent. The system is designed to eliminate the need for managers to hunt for problems manually.

---

## Data Visualization Patterns

From the Figma files, QA uses these chart types:

- **Line chart** — Quality Score over time (monthly), with annotation for peaks
- **Donut chart** — Pass/fail split for ticket evaluation
- **Horizontal bar chart** — KPI compliance per behavioral dimension, per agent
- **Grouped/stacked bar chart** — Agent performance comparison (Agent Performance tab)
- **Gauge/radial chart** — Used in some dark mode variants for score visualization
- **Table** — Agent list with score badges, status, and drill-down links

Color coding for data:
- Success/passing: Success palette (green)
- Warning/at-risk: Warning palette (yellow/orange)
- Failure/critical: Error palette (red)
- Neutral: Gray
- Brand data highlights: Primary blue (#3369FF) or purple

---

## Key Flows

**Daily review flow:**
Manager opens QA → reads AI Insights for alerts → checks Overview metrics → drills into Agent Performance for specific agents → uses conversational input for custom queries ("Show me SLA breaches this week")

**Audit investigation flow:**
Manager flags an interaction → views full checklist with AiMY comments on what passed/failed → exports or shares with agent for coaching session

**Custom reporting flow:**
Manager types query in conversational input → AiMY returns precise data-driven answer → Manager exports as report for any time period

**Agent coaching flow:**
AI identifies underperforming agents → Manager reviews KPI breakdowns → Recommends coaching programs based on AI suggestions → Tracks improvement over time

---

## UI Patterns Specific to QA

- The conversational input at the bottom of a data dashboard is the defining pattern of QA — it transforms a static dashboard into an AI assistant
- Filter chips (Company, Product, Period, Type) appear consistently on both charts and the conversational input — always in the same position
- AI Insights items must use icons to communicate severity clearly — visual hierarchy matters since multiple alerts appear simultaneously
- The donut chart for pass/fail is intentionally simple — a quick health indicator, not a detailed breakdown
- Metric cards always show: current value, target/benchmark, trend vs. previous period, and a CTA — this four-part structure should be consistent across all metric cards
- The "Optimize [metric]" CTA on each metric card links to AI recommendations — it should always be present on actionable metrics

---

## Design Considerations and Open Areas

- Light and dark mode need to be fully reconciled — some screens exist only in one mode. Decision needed on which is the primary.
- The personal dashboard variant (greeting + AiMY chat) is the strongest UX direction and should be developed as the primary entry point
- The conversational input needs to be more prominent and its scope made clearer to users — what can they actually ask?
- Agent Performance and Quality Analysis tabs need more design depth — Overview is the most developed tab
- Drill-down from an AI Insight to the specific interaction that triggered it is a critical flow that needs design
- Integration with AiMY Connect is essential — QA scores should link directly to specific Connect tickets
- The "Quick action cards" (Learn, Leave) in the personal variant are placeholder — this needs proper design thinking

---

## Figma File Key Reference
- Dedicated QA file: wm3ez9uRllns63omM08T2M
- QA in Knowledge file: Mxh6Jlr7mPsIByKz02xXmE
  - Albeir's screens: node 8321:175
  - Section 1 (newer QA screens): node 8321:1155
