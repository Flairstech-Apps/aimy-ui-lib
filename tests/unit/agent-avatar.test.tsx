import { createHash } from "node:crypto"
import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { AgentAvatar } from "@/registry/aimy/brand/agent-avatar"
import { AIMY_AGENTS, agentAvatarSvg, agentOutlineSvg } from "@/registry/aimy/lib/agent-avatars"
import { a11yViolations } from "../a11y"

// Each file's hash as the AiMY agent avatars sheet (9 Dec 2026) exports it, with the mark's path set
// aside: the sheet spells two of its numbers with a trailing zero (3.670), MARK_ICON doesn't; the
// shape is the same, number for number.
const SHEET: Record<string, string> = {
  "aimy.glass": "3584f7ffdf9fc0fe",
  "aimy.chrome": "09627e58d1212f4a",
  "sales.glass": "282d20f4e9b27a96",
  "sales.chrome": "f24ccbcfbdbf8d2c",
  "talent.glass": "b8806be92e92475b",
  "talent.chrome": "9c2c22dc8e9e81f8",
  "knowledge.glass": "ac599002faddd6b4",
  "knowledge.chrome": "d8502f1a8e7714ee",
  "qa.glass": "39781dfe06b87430",
  "qa.chrome": "6bbcc72a31b1eb13",
  "voice.glass": "25ff0e870d3b0762",
  "voice.chrome": "4248a09fb49f96d8",
  outline: "1efdbb62b4ffed79",
}
const hash = (svg: string) =>
  createHash("sha256")
    .update(svg.replace(/ d="[^"]{200,}"/g, ' d="MARK"'))
    .digest("hex")
    .slice(0, 16)

describe("agentAvatarSvg", () => {
  it("draws every agent's glass and chrome file exactly as the sheet exports it", () => {
    for (const a of AIMY_AGENTS)
      for (const look of ["glass", "chrome"] as const) expect(hash(agentAvatarSvg(a.id, look)), `${a.id} ${look}`).toBe(SHEET[`${a.id}.${look}`])
    expect(hash(agentOutlineSvg())).toBe(SHEET.outline)
  })

  it("sizes the file and clips round and tile shapes", () => {
    expect(agentAvatarSvg("qa", "glass", { px: 648 })).toContain('width="648" height="648"')
    expect(agentAvatarSvg("qa", "glass", { shape: "round" })).toContain('<circle cx="100" cy="100" r="100"/>')
    expect(agentAvatarSvg("qa", "glass", { shape: "tile" })).toContain('rx="46"')
  })
})

describe("AgentAvatar", () => {
  it("is an image named for the agent's sender name, or hidden beside its written name", () => {
    render(
      <>
        <AgentAvatar agent="sales" />
        <AgentAvatar agent="qa" label="" />
      </>
    )
    expect(screen.getByRole("img", { name: "AiMY Sales" })).toBeTruthy()
    expect(screen.queryByRole("img", { name: /QA/ })).toBeNull()
  })

  it("draws both looks to follow the theme, or the one it is given", () => {
    const { container } = render(
      <>
        <AgentAvatar agent="voice" />
        <AgentAvatar agent="voice" look="glass" />
      </>
    )
    const [auto, fixed] = container.querySelectorAll("[data-slot=agent-avatar]")
    expect([...auto!.querySelectorAll("svg")].map((s) => s.dataset.look)).toEqual(["chrome", "glass"])
    expect([...fixed!.querySelectorAll("svg")].map((s) => s.dataset.look)).toEqual(["glass"])
  })

  it("gives every tile on a page its own ids", () => {
    const { container } = render(
      <>
        <AgentAvatar agent="aimy" />
        <AgentAvatar agent="aimy" />
      </>
    )
    const ids = [...container.querySelectorAll("[id]")].map((n) => n.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("has no accessibility violations", async () => {
    const { container } = render(<AgentAvatar agent="talent" shape="tile" />)
    expect(await a11yViolations(container)).toEqual([])
  })
})
