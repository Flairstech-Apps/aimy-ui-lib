import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { corrections } from "@/scripts/agent-corrections.mjs"
import { template } from "@/scripts/code-connect.mjs"
import { mapToComponents } from "@/server/map-components.mjs"

describe("Code Connect templates from the manifest", () => {
  it("reads a component's variants as enums, its flags as booleans and its words as a Label", () => {
    const manifest = JSON.parse(readFileSync("public/agents/manifest/button.json", "utf8"))
    const t = template("Button", { url: "https://www.figma.com/design/abc/AiMY?node-id=1-2", item: "button", props: { variant: "Kind" } }, manifest)
    expect(t).toMatch(/^\/\/ url=https:\/\/www\.figma\.com\/design\/abc\/AiMY\?node-id=1-2/)
    expect(t).toMatch(/import figma from "figma"/)
    expect(t).toMatch(/instance\.getEnum\("Kind", \{.*"Brand":"brand"/)
    expect(t).toMatch(/instance\.getBoolean\("Loading"\)/)
    expect(t).toMatch(/instance\.getString\("Label"\)/)
    expect(t).not.toMatch(/asChild/)
  })
})

describe("map_to_components", () => {
  it("names the AiMY part for each element, and what has none", () => {
    const { outline, unplaced } = mapToComponents(`<div class="modal"><table></table><select><option>a</option></select><input type="date"><button aria-label="Close"><svg/></button><marquee>x</marquee></div>`)
    expect(outline.map((l) => l.replace(/^\s*- line \d+, /, "").split(" → ")[1]!.split(" (")[0])).toEqual(["Dialog", "DataTable", "Select", "DatePicker", "IconButton"])
    expect(unplaced).toEqual(["marquee"])
  })
})

describe("people's corrections to agent-built UI", () => {
  it("pairs an agent's change to a UI file with a person's change to it within the window", () => {
    const day = 86400
    const commits = [
      { hash: "a1", time: 0, agent: true, files: ["src/Deals.tsx"] },
      { hash: "p1", time: day, agent: false, files: ["src/Deals.tsx", "README.md"] },
      { hash: "p2", time: 5 * day, agent: false, files: ["src/Deals.tsx"] },
      { hash: "a2", time: 6 * day, agent: true, files: ["src/Other.tsx"] },
    ]
    expect(corrections(commits, 3)).toEqual([{ agent: "a1", person: "p1", file: "src/Deals.tsx", hours: 24 }])
  })
})
