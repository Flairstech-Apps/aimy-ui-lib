"use client"

import {
  Archive,
  Bell,
  Bot,
  CalendarClock,
  FileText,
  Inbox,
  Lightbulb,
  MessageSquare,
  Network,
  Plug,
  Sun,
  Webhook,
} from "lucide-react"
import { useState } from "react"
import { AppShell, Page, PageHead } from "@/registry/aimy/ui/app-shell"
import { Segmented } from "@/registry/aimy/ui/segmented"
import { StatTile, StatTiles } from "@/registry/aimy/ui/stat-tile"
import { toast } from "@/registry/aimy/ui/toast"
import {
  NavCard,
  NavCardAccount,
  NavCardAction,
  NavCardBack,
  NavCardHead,
  type NavCardSection,
} from "@/registry/aimy/ui/nav-card"

// The Knowledge console's nav, as the refresh review draws it.
const SECTIONS: NavCardSection[] = [
  {
    label: "Knowledge",
    items: [
      { id: "review", label: "Review", icon: <Inbox />, need: { text: "10 waiting" } },
      { id: "archived", label: "Archived", icon: <Archive />, note: "2 archived" },
    ],
  },
  {
    label: "Sources",
    items: [
      {
        id: "sources",
        label: "Sources",
        icon: <Plug />,
        need: { text: "2,105 queued to delete" },
        children: [
          { id: "sync", label: "Sync", note: "Set up" },
          {
            id: "retention",
            label: "Retention",
            need: { text: "2,105 queued to delete", tone: "warn" },
            fix: { label: "Review what would go", onSelect: () => {} },
          },
        ],
      },
      { id: "webhooks", label: "Webhooks", icon: <Webhook />, note: "none set up" },
    ],
  },
  {
    label: "Team",
    items: [
      {
        id: "agents",
        label: "Agents",
        icon: <Bot />,
        need: { text: "2 not applying" },
        children: [{ id: "agent-list", label: "All agents", note: "6" }],
      },
    ],
  },
  {
    label: "Graph Studio",
    items: [
      { id: "graphs", label: "Knowledge graphs", icon: <Network /> },
      { id: "rules", label: "Learned rules", icon: <Lightbulb /> },
    ],
  },
  {
    label: "After hours",
    items: [
      { id: "oncall", label: "On call", icon: <CalendarClock />, need: { text: "Sat 7 has nobody" } },
      { id: "files", label: "Product files", icon: <FileText />, need: { text: "2 with no file" } },
    ],
  },
]

const ALL = SECTIONS.flatMap((s) => s.items.flatMap((i) => [i, ...(i.children ?? [])]))

export function NavCardDemo() {
  const [current, setCurrent] = useState("review")
  return (
    <div className="flex h-[54rem] rounded-xl border border-edge bg-body">
      <NavCard
        sections={SECTIONS}
        current={current}
        onSelect={setCurrent}
        foldKey="aimy-docs-nav-card"
        head={
          <NavCardHead
            product="Console"
            onSwitch={() => {}}
            actions={<NavCardAction label="Notifications" icon={<Bell />} dot />}
          />
        }
        recents={[
          { label: "Client: Kestrel", onSelect: () => {} },
          { label: "Out of date", onSelect: () => {} },
          { label: "Owner: A. Mahfouz", onSelect: () => {} },
        ]}
        back={
          <NavCardBack icon={<MessageSquare />} onClick={() => {}}>
            Back to chat
          </NavCardBack>
        }
        account={
          <NavCardAccount
            name="Nour Wael"
            role="Product Design"
            avatar="NW"
            action={<NavCardAction label="Switch the theme" icon={<Sun />} />}
          />
        }
      />
      <div className="flex-1 p-6 text-sm text-ink-secondary">
        <p className="font-bold text-ink">{ALL.find((i) => i.id === current)?.label}</p>
        <p className="mt-2">Hover Review to read what AiMY noticed. Fold the card from its foot; it remembers.</p>
      </div>
    </div>
  )
}

const WIDTHS = [
  { value: "100%", label: "Full" },
  { value: "1000px", label: "1000" },
  { value: "390px", label: "390" },
]

/** The card in the shell: a column when there is room; below 1040px a small card at the top left opens it as a drawer. */
export function NavCardShellDemo() {
  const [w, setW] = useState("100%")
  const [current, setCurrent] = useState("review")
  return (
    <div className="flex flex-col gap-4">
      <Segmented label="Shell width" options={WIDTHS} value={w} onValueChange={setW} />
      <div
        className="overflow-hidden rounded-xl border border-edge"
        style={{ width: w, maxWidth: "100%", ["--shell-h" as string]: "46rem" }}
      >
        <AppShell
          nav={
            <NavCard
              sections={SECTIONS}
              current={current}
              onSelect={setCurrent}
              foldKey="aimy-docs-nav-card-shell"
              head={
                <NavCardHead
                  product="Console"
                  onSwitch={() => toast("Opens the products")}
                  actions={<NavCardAction label="Notifications" icon={<Bell />} dot />}
                />
              }
              back={
                <NavCardBack icon={<MessageSquare />} onClick={() => toast("Opens the chat")}>
                  Back to chat
                </NavCardBack>
              }
              account={
                <NavCardAccount
                  name="Nour Wael"
                  role="Product Design"
                  avatar="NW"
                  action={<NavCardAction label="Switch the theme" icon={<Sun />} />}
                />
              }
            />
          }
        >
          <Page>
            <PageHead title={ALL.find((i) => i.id === current)?.label ?? "Review"} stamp="Read 09:12" />
            <StatTiles>
              <StatTile label="Waiting" value="10" tone="warn" sub="documents for you to review" />
              <StatTile label="Out of date" value="4" sub="their source stopped syncing" />
            </StatTiles>
          </Page>
        </AppShell>
      </div>
    </div>
  )
}
