"use client"

import { Download } from "lucide-react"
import { Button } from "@/registry/aimy/ui/button"
import { AgentAvatar } from "@/registry/aimy/brand/agent-avatar"
import {
  AGENT_PHOTO_SIZES,
  AIMY_AGENTS,
  agentAvatarSvg,
  agentOutlineSvg,
  type AgentId,
  type AgentLook,
} from "@/registry/aimy/lib/agent-avatars"

function save(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const svgBlob = (svg: string) => new Blob([svg], { type: "image/svg+xml" })

/** Draws the glass SVG onto a canvas at the channel's size, square and full-bleed, and saves it as PNG. */
async function savePng(agent: AgentId, px: number, name: string) {
  const url = URL.createObjectURL(svgBlob(agentAvatarSvg(agent, "glass", { px })))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement("canvas")
    canvas.width = px
    canvas.height = px
    canvas.getContext("2d")?.drawImage(img, 0, 0, px, px)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"))
    if (blob) save(name, blob)
  } finally {
    URL.revokeObjectURL(url)
  }
}

const PHOTOS = [
  { label: "Outlook", px: AGENT_PHOTO_SIZES.outlook },
  { label: "WhatsApp", px: AGENT_PHOTO_SIZES.whatsapp },
  { label: "Teams", px: AGENT_PHOTO_SIZES.teamsColour },
] as const

/** One row per agent: the two SVG looks, then the profile photos each channel takes, as PNG at its size. */
export function AgentAvatarDownloads() {
  return (
    <div className="flex flex-col divide-y divide-hairline rounded-xl border border-edge">
      {AIMY_AGENTS.map((a) => (
        <div key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <span className="flex min-w-40 items-center gap-3">
            <AgentAvatar agent={a.id} label="" />
            <span className="text-body font-semibold text-ink">{a.senderName}</span>
          </span>
          <span className="flex flex-wrap items-center gap-1">
            {(["glass", "chrome"] as AgentLook[]).map((look) => (
              <Button
                key={look}
                size="sm"
                aria-label={`${a.senderName}, ${look} SVG`}
                onClick={() => save(`${a.id}-${look === "glass" ? "light" : "dark"}.svg`, svgBlob(agentAvatarSvg(a.id, look)))}
              >
                <Download aria-hidden="true" />
                {look === "glass" ? "Glass SVG" : "Chrome SVG"}
              </Button>
            ))}
            {PHOTOS.map((p) => (
              <Button
                key={p.label}
                size="sm"
                aria-label={`${a.senderName}, ${p.label} photo, ${p.px} pixels`}
                onClick={() => void savePng(a.id, p.px, `${a.id}-${p.label.toLowerCase()}-${p.px}.png`)}
              >
                <Download aria-hidden="true" />
                {p.label} {p.px}
              </Button>
            ))}
          </span>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <span className="flex min-w-40 items-center gap-3">
          <span className="text-body font-semibold text-ink">Teams outline icon</span>
        </span>
        <Button size="sm" onClick={() => save("aimy-outline.svg", svgBlob(agentOutlineSvg()))}>
          <Download aria-hidden="true" />
          Outline SVG {AGENT_PHOTO_SIZES.teamsOutline}
        </Button>
      </div>
    </div>
  )
}
