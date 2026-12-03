import { useEffect, useState } from "react"
import { A2uiSurfaceView, useA2ui } from "@/components/a2ui-surface"
import { AIMY_CATALOG_ID } from "@/lib/a2ui"

// What the renewals agent sent, as A2UI 1.0 messages (from its event stream in the real app).
const FROM_AGENT: unknown[] = [
  { version: "1.0", createSurface: { surfaceId: "kestrel-renewal", catalogId: AIMY_CATALOG_ID } },
  {
    version: "1.0",
    updateComponents: {
      surfaceId: "kestrel-renewal",
      components: [
        { id: "root", component: "Stack", children: ["title", "figures", "next"] },
        { id: "title", component: "Heading", text: "Kestrel Logistics renewal" },
        {
          id: "figures",
          component: "StatTiles",
          items: [
            { label: "Contract value", value: "£48,000", sub: "£4,000 more than last year's £44,000", tone: "ok" },
            { label: "Seats in use", value: "120 of 150", sub: "30 unused; offer a smaller plan or a rollout", tone: "warn" },
            { label: "Renews in", value: "21 days", sub: "By 31 December; the email goes out a month ahead", tone: "warn" },
          ],
        },
        {
          id: "next",
          component: "Actions",
          buttons: [{ label: "Draft the renewal email", action: "draft_renewal_email", payload: "kestrel", primary: true }],
        },
      ],
    },
  },
]

type Sent = { action: { name: string } }

export default function Screen() {
  const a2ui = useA2ui()
  const [sent, setSent] = useState<string | null>(null)
  const { apply } = a2ui
  useEffect(() => {
    for (const m of FROM_AGENT) apply(m)
  }, [apply])
  // In the real app this goes back over the same channel the surface came in on.
  const send = (message: Sent) => setSent(message.action.name)
  return (
    <main className="flex flex-col gap-4 p-6">
      <A2uiSurfaceView surfaces={a2ui.surfaces} surfaceId="kestrel-renewal" onSend={send} />
      <p role="status" className="text-sm text-ink-secondary">
        {sent ? "Sent to the renewals agent: draft the renewal email." : ""}
      </p>
    </main>
  )
}
