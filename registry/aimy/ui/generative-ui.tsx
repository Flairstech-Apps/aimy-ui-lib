"use client"

import { BarChart3, Calendar, FileText, LayoutGrid, type LucideIcon, Table2, Users, Wallet } from "lucide-react"
import { Component, type ReactNode, useEffect, useMemo } from "react"
import { ActionReview } from "@/components/action-review"
import { Button } from "@/components/button"
import { CandidateCards } from "@/components/candidate-card"
import { DataTable } from "@/components/data-table"
import { DescriptionList } from "@/components/description-list"
import { Field, FieldRow } from "@/components/field"
import { Input } from "@/components/input"
import { Donut } from "@/components/donut"
import { KpiWidget } from "@/components/kpi-widget"
import { Notice } from "@/components/notice"
import { OptionList } from "@/components/option-list"
import { RankedList } from "@/components/ranked-list"
import { Select, SelectItem } from "@/components/select"
import { StatTile, StatTiles } from "@/components/stat-tile"
import { Tag } from "@/components/tag"
import { TargetBar } from "@/components/target-bar"
import { Textarea } from "@/components/textarea"
import { TrendChart } from "@/components/trend-chart"
import { WidgetFrame } from "@/components/widget-frame"
// Relative on purpose: shadcn add points "@/lib/generative-ui" at the component of the same name.
import { type UiCatalog, type UiNode, checkUi, parsePartialJson } from "../lib/generative-ui"
import { cn } from "@/lib/utils"

// AiMY's answer as interface: a spec from the model, drawn only with library
// parts, so it is on brand and accessible by construction and no model code
// runs. Pass spec (a finished answer) or stream (the JSON so far): a
// streaming answer draws each part as soon as it is whole. Anything the
// catalogue doesn't allow is left out and handed to onProblems, to send back
// to the model. Buttons in an answer call onAction; nothing acts by itself.

const ICONS: Record<string, LucideIcon> = { chart: BarChart3, table: Table2, people: Users, calendar: Calendar, document: FileText, money: Wallet, grid: LayoutGrid }
import { AIMY_UI } from "@/components/generative-ui-catalog"
export { AIMY_UI, ICON_NAMES } from "@/components/generative-ui-catalog"

type P = Record<string, unknown>
type Ctx = {
  onAction?: (action: string, payload?: string) => void
  /** Whether a prop is bound to a data model (an A2UI surface's): then the part shows that value and writes back to it. */
  bound: (prop: string) => boolean
  /** The person changed a bound value. */
  set: (prop: string, value: unknown) => void
}
type Renderer = (props: P, children: ReactNode, ctx: Ctx) => ReactNode

const fmt = (unit: unknown) => (n: number) =>
  unit === "percent" ? `${Math.round(n)}%` : unit === "money" ? new Intl.NumberFormat("en", { notation: "compact", style: "currency", currency: "USD" }).format(n) : new Intl.NumberFormat("en").format(n)

/** How each catalogue part is drawn. */
export const AIMY_UI_RENDER: Record<string, Renderer> = {
  Stack: (p, c) => <div className={cn("flex flex-col", p.gap === "tight" ? "gap-2" : "gap-4")}>{c}</div>,
  // On the room the answer has (a chat drawer is narrow on a wide screen), not the window's.
  Columns: (p, c) => (
    <div className="@container">
      <div className={cn("grid gap-3", p.count === 3 ? "@min-[44rem]:grid-cols-3 @min-[30rem]:grid-cols-2" : "@min-[30rem]:grid-cols-2")}>{c}</div>
    </div>
  ),
  Widget: (p, c) => {
    const Icon = ICONS[String(p.icon ?? "grid")] ?? LayoutGrid
    return (
      <WidgetFrame icon={<Icon aria-hidden="true" strokeWidth={2} />} title={String(p.title)} meta={p.meta as string | undefined}>
        <div className="flex flex-col gap-4">{c}</div>
      </WidgetFrame>
    )
  },
  Heading: (p) => <h3 className="text-base font-semibold text-ink">{String(p.text)}</h3>,
  Text: (p) => <p className="text-base text-ink">{String(p.text)}</p>,
  Notice: (p) => (
    <Notice tone={p.tone as "info" | undefined} title={p.title as string | undefined}>
      {String(p.text)}
    </Notice>
  ),
  StatTiles: (p) => (
    <StatTiles>
      {(p.items as P[]).map((t, i) => (
        <StatTile key={i} label={String(t.label)} value={String(t.value)} sub={t.sub as string} tone={t.tone as "ok" | undefined} />
      ))}
    </StatTiles>
  ),
  Facts: (p) => (
    <DescriptionList
      form={p.form as "beside" | undefined}
      items={(p.items as P[]).map((f) => ({ term: String(f.term), detail: f.detail as string | undefined, note: f.note as string | undefined, tone: f.tone as "ok" | undefined }))}
    />
  ),
  Table: (p) => {
    const rows = (p.rows as Record<string, string | number>[]).map((r, i) => ({ ...r, __row: String(i) }))
    const columns = (p.columns as P[]).map((c) => ({ key: String(c.key), header: String(c.header), end: !!c.end, cell: (r: Record<string, string | number>) => r[String(c.key)] ?? "" }))
    return <DataTable label={String(p.label)} rows={rows} columns={columns} rowKey={(r) => String(r.__row)} form="table" />
  },
  Ranked: (p) => <RankedList label={String(p.label)} items={(p.items as P[]).map((i) => ({ id: String(i.id), title: String(i.title), details: i.details as string, reason: i.reason as string, match: i.match as number }))} />,
  Donut: (p) => <Donut label={String(p.label)} parts={p.parts as never} center={p.center as never} />,
  Kpi: (p) => (
    <KpiWidget
      label={String(p.label)}
      value={String(p.value)}
      sub={p.sub as string | undefined}
      state={p.state as never}
      series={p.series as number[]}
      goal={p.goal as never}
      summary={String(p.summary)}
    />
  ),
  Trend: (p) => {
    const labels = p.labels as string[]
    const values = (p.values as number[]).slice(0, labels.length)
    return <TrendChart title={p.title as string | undefined} goal={p.goal as never} format={fmt(p.unit)} ranges={[{ key: "all", label: "All", labels: labels.slice(0, values.length), scores: values, prev: p.previous as number[] | undefined }]} />
  },
  Target: (p) => <TargetBar value={Number(p.value)} target={Number(p.target)} forecast={p.forecast as number | undefined} format={fmt(p.unit)} />,
  Tags: (p) => (
    <div className="flex flex-wrap gap-1.5">
      {(p.items as P[]).map((t, i) => (
        <Tag key={i} tone={(t.tone as "ok" | undefined) ?? "neutral"}>
          {String(t.text)}
        </Tag>
      ))}
    </div>
  ),
  Fields: (_p, c) => <FieldRow>{c}</FieldRow>,
  TextField: (p, _c, ctx) => {
    const value = p.value === undefined ? "" : String(p.value)
    const box = ctx.bound("value") ? { value, onChange: (e: { target: { value: string } }) => ctx.set("value", e.target.value) } : { defaultValue: value }
    return (
      <Field label={String(p.label)} help={p.help as string | undefined}>
        {p.multiline ? <Textarea {...box} /> : <Input {...box} />}
      </Field>
    )
  },
  NumberField: (p, _c, ctx) => {
    const value = p.value === undefined ? "" : String(p.value)
    return (
      <Field label={String(p.label)} help={p.help as string | undefined}>
        {ctx.bound("value") ? (
          <Input
            inputMode="decimal"
            value={value}
            onChange={(e) => ctx.set("value", e.target.value.trim() !== "" && Number.isFinite(Number(e.target.value)) ? Number(e.target.value) : e.target.value)}
          />
        ) : (
          <Input inputMode="decimal" defaultValue={value} />
        )}
      </Field>
    )
  },
  Choice: (p, _c, ctx) => (
    <Field label={String(p.label)}>
      <Select {...(ctx.bound("value") ? { value: String(p.value ?? "") } : { defaultValue: p.value as string | undefined })} onValueChange={(v) => ctx.set("value", v)}>
        {(p.options as P[]).map((o) => (
          <SelectItem key={String(o.value)} value={String(o.value)}>
            {String(o.label)}
          </SelectItem>
        ))}
      </Select>
    </Field>
  ),
  Options: (p, _c, ctx) => (
    <OptionList
      question={p.question as string | undefined}
      options={(p.options as P[]).map((o) => ({ value: String(o.value), label: String(o.label), ...(o.description ? { description: String(o.description) } : {}) }))}
      onPick={(values) => ctx.onAction?.(String(p.action), values.join(","))}
    />
  ),
  Review: (p, _c, ctx) => (
    <ActionReview
      actions={[{ name: String(p.action), title: String(p.title), verb: String(p.verb), args: (p.values as Record<string, unknown> | undefined) ?? {}, allowed: ["approve", "reject"] }]}
      onSubmit={([d]) => d && ctx.onAction?.(String(p.action), d.type === "reject" && d.message ? `reject: ${d.message}` : d.type)}
    />
  ),
  People: (p, _c, ctx) => (
    <CandidateCards
      candidates={(p.items as P[]).map((i) => ({
        id: String(i.id),
        name: String(i.name),
        ...(i.role ? { role: String(i.role) } : {}),
        ...(i.company ? { company: String(i.company) } : {}),
        ...(i.location ? { location: String(i.location) } : {}),
        ...(typeof i.match === "number" ? { match: i.match } : {}),
      }))}
      {...(p.action ? { onView: (c: { id: string }) => ctx.onAction?.(String(p.action), c.id) } : {})}
    />
  ),
  Actions: (p, _c, ctx) => (
    <div className="flex flex-wrap justify-end gap-2">
      {(p.buttons as P[]).map((b, i) => (
        <Button key={i} size="sm" variant={b.primary ? "brand" : undefined} onClick={() => ctx.onAction?.(String(b.action), b.payload as string | undefined)}>
          {String(b.label)}
        </Button>
      ))}
    </div>
  ),
}

// One part that throws (data the catalogue allowed but the part can't
// draw) is left out; the rest of the answer still shows.
class PartBoundary extends Component<{ children: ReactNode; onError: (e: Error) => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: Error) {
    this.props.onError(e)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

type GenerativeUIProps = {
  /** A finished answer: the spec as an object or JSON text. */
  spec?: unknown
  /** An answer still arriving: the JSON text so far. Parts draw as soon as they are whole. */
  stream?: string
  catalog?: UiCatalog
  render?: Record<string, Renderer>
  /** What a button in the answer does. */
  onAction?: (action: string, payload?: string) => void
  /** What was left out, as sentences to send back to the model. Called when the answer is finished. */
  onProblems?: (problems: string[]) => void
  /** The person changed a bound value (an input whose value is bound to a data model): its path and the new value. */
  onBind?: (path: string, value: unknown) => void
  className?: string
}

export function GenerativeUI({ spec, stream, catalog = AIMY_UI, render = AIMY_UI_RENDER, onAction, onProblems, onBind, className }: GenerativeUIProps) {
  const streaming = stream !== undefined
  const raw = useMemo(() => (streaming ? parsePartialJson(stream) : typeof spec === "string" ? parsePartialJson(spec) : spec), [streaming, stream, spec])
  const checked = useMemo(() => checkUi(raw, catalog, { partial: streaming }), [raw, catalog, streaming])
  const problemsKey = checked.problems.join("\n")
  useEffect(() => {
    if (!streaming) onProblems?.(problemsKey ? problemsKey.split("\n") : [])
  }, [streaming, problemsKey, onProblems])

  const draw = (n: UiNode, key: string): ReactNode => {
    const r = Object.hasOwn(render, n.type) ? render[n.type] : undefined
    if (!r) return null
    const kids = n.children?.map((c, i) => draw(c, `${key}.${i}`))
    return (
      <PartBoundary key={key} onError={(e) => onProblems?.([`${n.type}: couldn't be drawn (${e.message})`])}>
        <div
          data-part={n.type}
          className="flex min-w-0 flex-col transition-[opacity,translate] duration-(--t-slow) ease-out motion-reduce:transition-none starting:translate-y-1.5 starting:opacity-0 [&>*]:flex-1"
        >
          {r(n.props, kids, {
            onAction,
            bound: (prop) => Boolean(n.bind?.[prop]),
            set: (prop, value) => {
              const path = n.bind?.[prop]
              if (path) onBind?.(path, value)
            },
          })}
        </div>
      </PartBoundary>
    )
  }

  return (
    <div data-slot="generative-ui" aria-busy={streaming || undefined} className={cn("flex flex-col gap-4", className)}>
      {checked.node ? draw(checked.node, "0") : null}
    </div>
  )
}
