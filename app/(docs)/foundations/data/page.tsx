import type { Metadata } from "next"
import Link from "next/link"
import { BandFitTableDemo } from "@/components/docs/band-fit-demos"
import { DoDont, PageHeader, Section, ThemePair } from "@/components/docs/page"

export const metadata: Metadata = { title: "Data" }

// Which part answers which question. Each line: the question the reader is asking, the part, and when not to.
const PICK: { q: string; parts: [string, string][]; note: string }[] = [
  {
    q: "What state is it in?",
    parts: [["Tag", "/components/tag/"]],
    note: "The state's name in words and its tone. One per cell; never a coloured dot or a coloured row on its own.",
  },
  {
    q: "Is it inside the range someone set, and how far off?",
    parts: [["Band fit", "/components/band-fit/"]],
    note: "The state, an arrow and the share past the edge: ↑ 5% above band. The band and the sum open on hover, focus or tap.",
  },
  {
    q: "How far toward a target are we, and are we on pace?",
    parts: [["Progress to target", "/components/target-bar/"]],
    note: "The figure of its target, the share in words, today's pace as a tick. Use Progress for a task's own steps, not a business target.",
  },
  {
    q: "What is the one figure, and is it good?",
    parts: [
      ["Stat tiles", "/components/stat-tile/"],
      ["KPI widget", "/components/kpi-widget/"],
    ],
    note: "The figure with what it is against and the word for how that is going. The KPI widget adds the trend and the goal line.",
  },
  {
    q: "Which way is it moving?",
    parts: [
      ["Sparkline", "/components/sparkline/"],
      ["Trend chart", "/components/trend-chart/"],
    ],
    note: "A sparkline beside a figure or in a row; a trend chart only when the shape over time is the point of the screen.",
  },
  {
    q: "What is it made of?",
    parts: [
      ["Donut", "/components/donut/"],
      ["Bar list", "/components/bar-list/"],
    ],
    note: "A donut for two to five parts of one whole; a bar list for more, sorted, so the biggest reads first.",
  },
  {
    q: "Who or what is ahead?",
    parts: [
      ["Leaderboard", "/components/leaderboard/"],
      ["Ranked list", "/components/ranked-list/"],
      ["Bar list", "/components/bar-list/"],
    ],
    note: "A leaderboard for people; a ranked list in a chat reply when the reason for each place matters; a bar list for anything else.",
  },
  {
    q: "Where do people drop out?",
    parts: [["Funnel", "/components/funnel/"]],
    note: "Stages in order, each with what reached it and what was lost on the way.",
  },
  {
    q: "When does it happen?",
    parts: [["Heatmap", "/components/heatmap/"]],
    note: "Day by hour, or day by week, with the scale named in words.",
  },
  {
    q: "How good a match is it?",
    parts: [
      ["Confidence & score", "/components/confidence/"],
      ["Score tile", "/components/score-tile/"],
    ],
    note: "Every fit score is the Fit badge; a score tile when one score leads a page.",
  },
  {
    q: "How was this number worked out?",
    parts: [["Formula", "/components/formula/"]],
    note: "The result, =, each quantity with the person's own figure. Never a paragraph of subtract, multiply, divide.",
  },
  {
    q: "What exactly are the values?",
    parts: [
      ["Data table", "/components/data-table/"],
      ["Chat table", "/components/chat-table/"],
    ],
    note: "When people look up or compare exact figures, a table, not a chart. Tags and band fits go in its cells.",
  },
]

export default function DataPage() {
  return (
    <>
      <PageHeader
        title="Data"
        lead="Every number on an AiMY screen says what it means, against something someone set, with the action that uses it beside it. Pick the visual by the question the reader is asking, not by the shape of the data."
      />
      <Section title="The rules">
        <ul data-ai="ul" className="flex max-w-[46rem] list-disc flex-col gap-2 pl-5 text-body text-ink-secondary">
          <li>
            A number says what it is against: a target, a band or a limit someone actually set, the last period, or a
            usual day. Never invent a target or a plan to compare with. With nothing set, say so in words (No band set,
            No target set), never 0 or a blank.
          </li>
          <li>
            Put the action that uses the number beside it: a lever on the process behind it where it drops, not a
            message to a person.
          </li>
          <li>
            A state is words and colour, never colour alone: a Tag, or a Band fit when how far off matters. The tone
            says whether it is a problem for us: ok, warn, err.
          </li>
          <li>
            A direction is an arrow and words that agree: ↑ 5% above band, ↓ 3 fewer than last week. Never an arrow, a
            colour or a bare +5% on its own.
          </li>
          <li>
            Use a chart only when its shape tells more than the figure; one or two values are words or a Tag. Exact
            values to look up go in a table.
          </li>
          <li>
            Anything that explains a number opens on hover, keyboard focus and tap alike (a HoverCard), never on hover
            alone. A Tooltip holds only read-only words on a control that takes focus. How the number is worked out is a
            Formula.
          </li>
          <li>
            A hover card adds what the mark doesn't show (the band, the sum, a comparison, one action); it never only
            repeats the figure.
          </li>
          <li>
            Round to what the decision needs, keep the unit with the figure, and use tabular digits so columns line up.
          </li>
        </ul>
      </Section>
      <Section title="Pick the visual by the question">
        <ul data-ai="ul" className="flex max-w-[46rem] flex-col divide-y divide-hairline">
          {PICK.map((p) => (
            <li key={p.q} data-ai="li" className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
              <p className="text-body font-semibold text-ink">{p.q}</p>
              <p className="text-body text-ink-secondary">
                {p.parts.map(([label, href], i) => (
                  <span key={href}>
                    {i ? ", " : null}
                    <Link href={href} className="font-semibold text-ink-action underline-offset-[3px] hover:underline">
                      {label}
                    </Link>
                  </span>
                ))}
                . {p.note}
              </p>
            </li>
          ))}
        </ul>
      </Section>
      <Section
        title="A value against a band"
        lead="The first pattern. Today's In band, Below band and Above band say the state but not how far. Band fit adds the share past the edge and its direction, and opens the band and the sum on hover, focus or tap."
      >
        <ThemePair stack>
          <BandFitTableDemo />
        </ThemePair>
      </Section>
      <Section title="Side by side">
        <div className="flex flex-col gap-3">
          <DoDont
            doText="↑ 5% above band, with the band and the sum one hover, focus or tap away."
            dontText="A red Above band pill, or a red +5% with no word for what it is above."
          />
          <DoDont
            doText="64% of calls answered, against the 70% the contract promises, with See the missed calls beside it."
            dontText="64% calls answered, alone, or against a 75% goal nobody set."
          />
          <DoDont
            doText="No band set, in words, where the role has no band yet."
            dontText="0% or an empty cell where there is nothing to measure against."
          />
          <DoDont
            doText="A bar list of eight reasons, sorted, the biggest first."
            dontText="A donut with eight slices in eight colours."
          />
        </div>
      </Section>
    </>
  )
}
