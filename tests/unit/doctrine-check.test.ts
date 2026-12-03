import { Linter } from "eslint"
import { describe, expect, it } from "vitest"
import aimy from "@/package/eslint-plugin/index.js"
import { allowsIn, blankComments, checkSource, isLibraryCopy } from "@/server/doctrine-rules.mjs"

const rulesIn = (code: string, file = "App.tsx") => checkSource(code, file).map((p) => p.rule)

// The probe the audit used (2 Dec 2026): check_code then caught none of these.
const PROBE = `import { Sparkles } from "lucide-react"
import { FaBeer } from "react-icons/fa"
export function Probe({ html }) {
  {/* <select> and transition-all named in a comment are fine */}
  const save = () => toast("Your changes to the renewal email have been saved successfully")
  if (window.confirm("Are you sure?")) save()
  return (
    <div className="border-s-4 border-warn p-[7px] text-[13px] ml-2 opacity-50">
      <span className="animate-pulse rounded-full px-2 bg-ok-bg">Live</span>
      <Sparkles />
      <div style={{ transition: "opacity 200ms ease-in-out" }} dangerouslySetInnerHTML={{ __html: html }} />
      <Button onClick={() => save()}>Approve</Button>
      <div role="dialog" className="text-left
        transition-all" />
    </div>
  )
}`

describe("check_code's rules", () => {
  it("catch every break in the audit's probe, and nothing in its comment", () => {
    const found = new Set(rulesIn(PROBE))
    for (const id of [
      "sparkles",
      "other-icons",
      "long-toast",
      "plain-confirm",
      "left-stripe",
      "arbitrary-size",
      "physical-side",
      "muted-text",
      "pulse",
      "raw-control",
      "raw-motion",
      "raw-html",
      "vague-button",
      "hand-built-overlay",
      "transition-all",
    ])
      expect(found, id).toContain(id)
    expect(checkSource(PROBE, "App.tsx").some((p) => p.line === 4)).toBe(false)
  })

  it("see a class list that runs over two lines", () => {
    const p = checkSource(PROBE, "App.tsx").find((x) => x.rule === "transition-all")
    expect(p?.line).toBe(14)
  })

  it("say what to use instead", () => {
    const [p] = checkSource(`<select name="stage" />`, "App.tsx")
    expect(p?.use).toMatch(/Select \(@aimy\/select\)/)
    expect(p?.why).not.toMatch(/Dropdown/)
  })

  it("honour a marked exception with its reason, and report one without", () => {
    const ok = `<i style={{ color: "#fff" }} /> // aimy-allow raw-colour: the brand mark's own white`
    expect(rulesIn(ok)).toEqual([])
    const above = `{/* aimy-allow raw-colour: the brand mark's own white */}\n<i style={{ color: "#fff" }} />`
    expect(rulesIn(above)).toEqual([])
    expect(rulesIn(`<i style={{ color: "#fff" }} /> // aimy-allow raw-colour`)).toEqual(["bad-allow", "raw-colour"])
    expect(rulesIn(`<i /> // aimy-allow made-up-rule: because I said so`)).toEqual(["bad-allow"])
    expect(allowsIn(ok)).toEqual([{ line: 1, rule: "raw-colour", reason: "the brand mark's own white" }])
  })

  it("read a copy of a library file as library code: no app rules, its exemptions kept", () => {
    expect(isLibraryCopy("src/components/button.tsx")).toBe(true)
    expect(isLibraryCopy("src/features/button.tsx")).toBe(false)
    expect(rulesIn(`<button className="ml-2" />`, "src/components/button.tsx")).toEqual([])
    expect(rulesIn(`<button className="ml-2" />`, "src/screens/deal.tsx")).toEqual(["raw-control", "physical-side"])
    expect(rulesIn(`const blue = "#1f6feb"`, "src/components/aimy-mark.tsx")).toEqual([])
  })

  it("let a disabled control fade, and nothing else", () => {
    expect(rulesIn(`disabled && "opacity-[0.38]"`)).toEqual([])
    expect(rulesIn(`<p className="opacity-60">Draft</p>`)).toEqual(["muted-text"])
  })

  it("flag AI in a side sheet only when the sheet holds AI parts", () => {
    expect(rulesIn(`<Sheet><Settings /></Sheet>`)).toEqual([])
    expect(rulesIn(`<Sheet>\n<Message speaker="aimy" />\n</Sheet>`)).toEqual(["ai-in-sheet"])
  })

  it("keep line numbers when blanking comments, and keep URLs and regex literals", () => {
    const src = `const a = 1 // note\n/* two\nlines */ const url = "https://x.y"\nconst r = /\\/\\//g`
    const out = blankComments(src)
    expect(out.length).toBe(src.length)
    expect(out.split("\n")).toHaveLength(4)
    expect(out).toContain('"https://x.y"')
    expect(out).toContain("/\\/\\//g")
    expect(out).not.toContain("note")
  })

  it("run as ESLint rules with the same messages", () => {
    const linter = new Linter({ configType: "flat" })
    const messages = linter.verify(
      `export const A = () => <select><option>One</option></select>\n// aimy-allow pulse\n`,
      [{ ...aimy.configs.recommended, languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } }],
      "App.jsx"
    )
    expect(messages.map((m) => m.ruleId).sort()).toEqual(["aimy/bad-allow", "aimy/native-select"])
    expect(messages.find((m) => m.ruleId === "aimy/native-select")?.message).toMatch(/Use: Select/)
  })
})
