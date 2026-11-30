"use client"

import { ExternalLink } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

// A link in AiMY's reply, shown as what it is (Tool UI's Link Preview): the
// page's title, a line about it, the site it is on, and its image when it has
// one. The whole card is the link, with its title as the name; it opens in a
// new tab and says so. The site is always shown, so nobody follows a link
// without knowing where it goes.
//
//   <LinkPreview url="https://kestrel.example/pricing" title="Kestrel pricing" description="Plans and what they include" />

type LinkPreviewProps = {
  url: string
  title: string
  description?: string
  /** The site's name; the address's host when left out. */
  site?: string
  image?: string
  className?: string
}

/** Whether an address may be followed: http, https or mailto only. */
export function isSafeLink(url: string) {
  try {
    return ["http:", "https:", "mailto:"].includes(new URL(url).protocol)
  } catch {
    return false
  }
}

export function LinkPreview({ url, title, description, site, image, className }: LinkPreviewProps) {
  const [broken, setBroken] = useState(false)
  // Only web and mail addresses become links: an agent's javascript: or data: link never runs.
  const safe = isSafeLink(url)
  let host = site
  if (!host) {
    try {
      host = new URL(url).host.replace(/^www\./, "")
    } catch {
      host = url
    }
  }
  return (
    <a
      data-slot="link-preview"
      href={safe ? url : undefined}
      target={safe ? "_blank" : undefined}
      rel="noopener noreferrer"
      className={cn(
        "group flex items-stretch overflow-hidden rounded-lg border border-edge bg-card transition-[border-color,background-color] duration-(--t-fast) ease-out hover:border-edge-hover hover:bg-w03",
        className
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 px-3 py-2.5">
        <span className="text-xs font-semibold text-ink underline-offset-2 group-hover:underline [overflow-wrap:anywhere]">{title.trim() || host}</span>
        {description ? <span className="text-xs text-ink-secondary [overflow-wrap:anywhere]">{description}</span> : null}
        <span className="mt-0.5 flex items-center gap-1 text-2xs font-semibold text-ink-secondary">
          {host}
          {safe ? (
            <>
              <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </>
          ) : null}
        </span>
      </span>
      {image && !broken ? <img src={image} alt="" className="w-24 shrink-0 object-cover" loading="lazy" onError={() => setBroken(true)} /> : null}
    </a>
  )
}
