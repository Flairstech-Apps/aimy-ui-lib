"use client"

// AiMY's agents in the page: the AiMY mark on the agent's own gradient, liquid glass in the light
// theme and holographic chrome in the dark one. The data, the drawing and the standalone files
// (agentAvatarSvg, agentOutlineSvg) are in @/lib/agent-avatars, so a server component can use them.
// A client component so each avatar gets its own ids, even when a server renders the same one twice.
import { createElement, useId, type ReactNode } from "react"
import { agentById, agentTile, type AgentId, type AgentLook, type AgentShape, type SvgNode } from "@/lib/agent-avatars"
import { cn } from "@/lib/utils"

const toReact = ([tag, attrs, ...children]: SvgNode, key?: number): ReactNode => createElement(tag, { ...attrs, key }, ...children.map((c, i) => toReact(c, i)))

// The same steps as Avatar, so an agent and a person sit on one line at one size. The colour tells
// agents apart down to 16px, the mark reads from 24px, chrome reads best from 32px.
const SIZES = { xs: "size-6", sm: "size-7", md: "size-8", lg: "size-11", xl: "size-16" } as const

type AgentAvatarProps = {
  agent: AgentId
  size?: keyof typeof SIZES
  /** round in lists, chats and senders; tile beside a product name and in app icons. */
  shape?: Exclude<AgentShape, "square">
  /** Follows the nearest theme by default (glass in light, chrome in dark). Set one to fix it. */
  look?: AgentLook
  /** Accessible name; the agent's sender name by default. Pass "" when the name is written beside it. */
  label?: string
  className?: string
}

export function AgentAvatar({ agent, size = "md", shape = "round", look, label, className }: AgentAvatarProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const a = agentById(agent)
  const name = label ?? a.senderName
  const draw = (l: AgentLook, cls?: string) => (
    <svg
      key={l}
      viewBox="0 0 200 200"
      aria-hidden="true"
      focusable="false"
      data-look={l}
      className={cn("size-full", cls)}
    >
      {agentTile(a, l, shape, `${id}${l[0]}`).map((n, i) => toReact(n, i))}
    </svg>
  )
  return (
    <span
      data-slot="agent-avatar"
      data-agent={a.id}
      role={name ? "img" : undefined}
      aria-label={name || undefined}
      aria-hidden={name ? undefined : true}
      className={cn("inline-block shrink-0", SIZES[size], className)}
    >
      {look
        ? draw(look)
        : [
            // Chrome unless the nearest theme is light; a dark panel inside a light page is chrome again.
            draw("chrome", "block [[data-theme=light]_&]:hidden [[data-theme=light]_[data-theme=dark]_&]:block"),
            draw("glass", "hidden [[data-theme=light]_&]:block [[data-theme=light]_[data-theme=dark]_&]:hidden"),
          ]}
    </span>
  )
}
