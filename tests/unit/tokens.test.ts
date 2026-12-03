import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { buildTokens } from "@/scripts/tokens-dtcg.mjs"
import { suggestToken, suggestionFor } from "@/server/suggest-token.mjs"

const index = JSON.parse(readFileSync("public/agents/tokens.json", "utf8"))

describe("the DTCG export", () => {
  it("is generated from the CSS, dark by default, with a light context in the resolver", () => {
    const t = buildTokens()
    expect(t.tokens.color.ink).toMatchObject({ $type: "color", $value: { colorSpace: "srgb", hex: "#f5f7fb" } })
    expect(t.tokens.color.ink.$extensions["com.aimy"]).toMatchObject({ cssVar: "--ink-primary", classes: ["text-ink"], for: ["text", "icon"] })
    expect(t.light.color.ink.$value.hex).toBe("#0f172a")
    expect(t.tokens.spacing["2-5"].$value).toEqual({ value: 10, unit: "px" })
    expect(t.resolver.modifiers.theme).toMatchObject({ default: "dark", contexts: { light: [{ $ref: "aimy.light.tokens.json" }] } })
    // Words never get the hairline inks.
    expect(t.tokens.color["ink-faint"].$extensions["com.aimy"].for).not.toContain("text")
  })
})

describe("suggest_token", () => {
  it("replaces an exact match, snaps spacing within 2px, and only suggests a colour, from the right kind", () => {
    expect(suggestToken("#f5f7fb", "color", index)).toMatchObject({ action: "replace", tokens: [expect.objectContaining({ class: "text-ink" })] })
    expect(suggestToken("13px", "padding", index)).toMatchObject({ action: "replace", tokens: [{ name: "3", class: "p-3" }] })
    expect(suggestToken("28px", "gap", index).action).toBe("suggest")
    const grey = suggestToken("#9aa4b2", "color", index)
    expect(grey.action).toBe("suggest")
    expect(grey.tokens[0]!.class).toMatch(/^text-ink/)
    // A ground is never offered a text token.
    const ground = suggestToken("#1b2330", "background-color", index)
    expect(ground.tokens.every((t: { class: string }) => t.class.startsWith("bg-"))).toBe(true)
  })

  it("names the replacement in check_code's messages", () => {
    expect(suggestionFor("off-scale-space", '<div className="p-7" />', index)).toBe(" For p-7: nearest p-6 or p-8.")
    expect(suggestionFor("raw-colour", 'style={{ color: "#f5f7fb" }}', index)).toMatch(/use text-ink/)
  })
})
