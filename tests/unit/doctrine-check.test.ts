import { readdirSync, readFileSync } from "node:fs"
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

  it("raise no false alarm on ordinary code (each rule's near misses)", () => {
    const clean: [string, string][] = [
      ["raw-colour", `<p>Order #1234 shipped</p>`],
      ["raw-colour", `<a href="#add">Add</a>`],
      ["raw-colour", `<p>&#123; and &#x7B;</p>`],
      ["raw-colour", `const id = "#1234"`],
      ["hand-built-overlay", `import { Slot } from "radix-ui"`],
      ["hand-built-overlay", `import { Label, VisuallyHidden } from "radix-ui"`],
      ["raw-control", `<input type="hidden" name="id" value={id} />`],
      ["physical-side", `<div className="absolute left-1/2 -translate-x-1/2" />`],
      ["plain-confirm", `onConfirm(); dialog.confirm(); props.confirm()`],
      ["plain-confirm", `function confirm(x) { return x }`],
      ["muted-text", `<img className="opacity-60" src={src} alt="" />`],
      ["muted-text", `<svg className="opacity-40" />`],
      ["sparkles", `const sparklesCount = 3; <p>No Sparkles here, only words</p>`],
      ["left-stripe", `<div className="border-s border-l-[1px]" />`],
    ]
    for (const [rule, code] of clean) expect(rulesIn(code), `${rule}: ${code}`).not.toContain(rule)
  })

  it("still catch the real break beside each near miss", () => {
    const bad: [string, string][] = [
      ["raw-colour", `<div className="bg-[#1a2b3c]" />`],
      ["raw-colour", `<div style={{ color: "#fff" }} />`],
      ["raw-colour", `<div style={{ border: "1px solid #000" }} />`],
      ["raw-colour", `<path fill="#e11d48" />`],
      ["hand-built-overlay", `import { Dialog } from "radix-ui"`],
      ["hand-built-overlay", `import * as Popover from "@radix-ui/react-popover"`],
      ["raw-control", `<input type="text" />`],
      ["physical-side", `<div className="absolute left-2" />`],
      ["plain-confirm", `if (confirm("Delete?")) go()`],
      ["plain-confirm", `if (window.confirm("Delete?")) go()`],
      ["muted-text", `<p className="opacity-50">Draft</p>`],
      ["sparkles", `import { Sparkles } from "lucide-react"`],
      ["sparkles", `<SparklesIcon />`],
      ["left-stripe", `<div className="border-l-[3px] border-warn" />`],
    ]
    for (const [rule, code] of bad) expect(rulesIn(code), `${rule}: ${code}`).toContain(rule)
  })

  it("let a fade pass only for the disabled attribute or flag, never a comment or the word", () => {
    expect(rulesIn(`<button disabled className="opacity-50">Send</button>`)).not.toContain("muted-text")
    expect(rulesIn(`<span className={cn(disabled && "opacity-50")}>Send</span>`)).not.toContain("muted-text")
    expect(rulesIn(`<p className="opacity-50">Disabled</p> {/* disabled */}`)).toContain("muted-text")
    expect(rulesIn(`<p className="opacity-50">This account is disabled now</p>`)).toContain("muted-text")
  })

  it("read an aimy-allow mark from a comment, never from a string", () => {
    expect(rulesIn(`const note = "aimy-allow physical-side: a string, not a mark"; <div className="ml-2" />`)).toContain("physical-side")
    expect(rulesIn(`<div className="ml-2" /> // aimy-allow physical-side: the chart's axis is drawn left to right`)).not.toContain("physical-side")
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

  it("lint a .tsx file through the recommended config as it ships, with the package's own version", () => {
    const linter = new Linter({ configType: "flat" })
    const tsx = `type Props = { name: string }\nexport function Hello({ name }: Props) {\n  return <p className="ml-2">Hello {name as string}</p>\n}\n`
    const messages = linter.verify(tsx, [...aimy.configs.recommended], "src/App.tsx")
    expect(messages.filter((m) => m.fatal)).toEqual([])
    expect(messages.map((m) => m.ruleId)).toEqual(["aimy/physical-side"])
    expect(aimy.meta?.version).toBe(JSON.parse(readFileSync("package/eslint-plugin/package.json", "utf8")).version)
  })

  it("run as ESLint rules with the same messages", () => {
    const linter = new Linter({ configType: "flat" })
    const messages = linter.verify(`export const A = () => <select><option>One</option></select>\n// aimy-allow pulse\n`, [...aimy.configs.recommended], "App.jsx")
    expect(messages.map((m) => m.ruleId).sort()).toEqual(["aimy/bad-allow", "aimy/native-select"])
    expect(messages.find((m) => m.ruleId === "aimy/native-select")?.message).toMatch(/Use: Select/)
  })
})

describe("the examples agents are given", () => {
  it("every manifest example passes check_code, so a bad example can't teach a break", () => {
    const dir = "public/agents/manifest"
    const found: string[] = []
    for (const f of readdirSync(dir)) {
      const m = JSON.parse(readFileSync(`${dir}/${f}`, "utf8")) as { name: string; examples?: string[] }
      ;(m.examples ?? []).forEach((ex, i) => {
        for (const p of checkSource(ex, "Example.tsx")) found.push(`${m.name} example ${i + 1}, line ${p.line}: [${p.rule}] ${p.code}`)
      })
    }
    expect(found).toEqual([])
  })
})
