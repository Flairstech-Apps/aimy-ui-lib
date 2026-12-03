import { readdirSync, readFileSync } from "node:fs"
import { Linter } from "eslint"
import { describe, expect, it } from "vitest"
import aimy from "@/package/eslint-plugin/index.js"
import { allowsIn, blankComments, checkSource, isLibraryCopy, libraryHeader } from "@/server/doctrine-rules.mjs"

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

  it("know a library copy by what it holds, never by its name: no app rules, its exemptions kept", () => {
    const header = libraryHeader("button")
    // The registry's header line, or the exact current source (however the app's tooling wrote it).
    expect(isLibraryCopy("src/components/button.tsx", `${header}\n<button className="ml-2" />`)).toBe(true)
    const real = readFileSync("registry/aimy/ui/button.tsx", "utf8")
    expect(isLibraryCopy("src/components/ui/button.tsx", real.replace(/^"use client"\n+/, "").replace(/\n/g, "\r\n"))).toBe(true)
    // An app's own file named like a library file is the app's code: every app rule applies.
    expect(isLibraryCopy("src/components/button.tsx", `<button className="ml-2" />`)).toBe(false)
    expect(isLibraryCopy("src/components/button.tsx")).toBe(false)
    expect(rulesIn(`<button className="ml-2" />`, "app/components/card.tsx")).toEqual(["raw-control", "physical-side"])
    expect(rulesIn(`${header}\n<button className="ml-2" />`, "src/components/button.tsx")).toEqual([])
    expect(rulesIn(`${libraryHeader("aimy-mark")}\nconst blue = "#1f6feb"`, "src/components/aimy-mark.tsx")).toEqual([])
    expect(rulesIn(`const blue = "#1f6feb"`, "src/components/aimy-mark.tsx")).toEqual(["raw-colour"])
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

// The 2 Dec and 3 Dec audits' probe, kept as an adversarial fixture: each case is code written to break the
// checker, with the rules it must find on each line (and nothing else). A clean result after a blind spot is
// worse than no check, so a lexer or rule change must keep every one of these.
describe("check_code against the audit's adversarial probe", () => {
  const found = (src: string, file = "app/page.tsx") =>
    checkSource(src, file)
      .map((p) => `${p.line}:${p.rule}`)
      .sort()
  const cases: [string, string, string[], string?][] = [
    ["an apostrophe, then a JSX comment on the next line", `export const A = () => (\n  <p>Don't do it</p>\n)\nconst x = <div>{/* <select> was here, and #fff */}</div>\n`, []],
    ["an apostrophe and a JSX comment on one line", `const a = <p>Don't</p> {/* bg-[#fff] <select> */}\n`, []],
    ["a // in JSX text", `const a = <p>Use a // b</p>\nconst b = <div className="ml-2 border-s-4" />`, ["2:left-stripe", "2:physical-side"]],
    ["a glob /* in JSX text", `const a = <code>src/*.tsx</code>\nconst b = <div className="ml-2 border-s-4 text-[#fff] animate-pulse" />\nconst c = <select />\n`, ["2:left-stripe", "2:physical-side", "2:pulse", "2:raw-colour", "3:native-select"]],
    ["an escaped /* in a regex after return", String.raw`function f(s){ return /\/\*/.test(s) }` + "\nconst b = <div className=\"p-7\" />", ["2:off-scale-space"]],
    ["a JSX line after another JSX statement", `<div className="p-7" />\n<i style={{ color: "#fff" }} /> // aimy-allow raw-colour: the brand mark's own white`, ["1:off-scale-space"]],
    ["an unescaped /* in a regex class after return", "function f(s){ return /[/*]/.test(s) }\nconst b = <div className=\"p-7\" />", ["2:off-scale-space"]],
    ["a quote in a regex after return", "function f(s){ return /'/.test(s) }\nconst b = <div className=\"p-7\" />", ["2:off-scale-space"]],
    ["nested template literals", "const a = `x ${ y ? `p-7 ${z}` : \"}\" } ml-2`\nconst b = <div className={`gap-9 ${a}`} />", ["1:off-scale-space", "1:physical-side", "2:off-scale-space"]],
    ["division, then comments", "const r = a / b // p-7\nconst q = c / d /* ml-2 */\n", []],
    ["an issue number in JSX text", `const t = <p>Ticket #1234 and PR #abc fixed</p>`, []],
    ["anchor links", `const t = <><a href="#add">Add</a><a href="#deadbeef">x</a></>`, []],
    ["Radix Slot", `import { Slot } from "@radix-ui/react-slot"`, []],
    ["a hidden input", `<form><input type="hidden" name="id" value={id} /></form>`, []],
    ["centring", `<div className="absolute left-1/2 -translate-x-1/2" />`, []],
    ["an API's confirm()", `await api.confirm(orderId)`, []],
    ["a faded image", `<img className="opacity-60" src={logo} alt="" />`, []],
    ["hover opacity", `<div className="hover:opacity-80 group-hover:opacity-100" />`, []],
    ["a Sparkline", `import { Sparkline } from "@/components/sparkline"\nconst s = <Sparkline before={[1]} after={[2]} />`, []],
    ["Sparkle in a string", `const product = "Sparkle Water"`, []],
    ["a toast's title in an object", `toast({ title: "Your changes to the forecast have been saved successfully now" })`, ["1:long-toast"]],
    ["a sub after t()", `toast(t("saved"), { sub: "The forecast was saved to the CRM, and the team will see it from tomorrow" })`, ["1:long-toast"]],
    ["a template title with ${}", "toast(`Saved the forecast for ${team} and sent it to everyone in the group`)", ["1:long-toast"]],
    ["Approve in braces, and over lines", `const a = <Button onClick={go}>{"Approve"}</Button>\nconst b = <Button>\n  Approve\n</Button>`, ["1:vague-button", "2:vague-button"]],
    ["Approve after a handler with >", `const a = <Button onClick={() => n > 2 && go()}>Approve</Button>`, ["1:vague-button"]],
    ["half steps", `<div className="gap-2.5 p-1.5 p-3.5" />`, []],
    ["WAAPI easing", `el.animate(frames, { duration: 300, easing: "ease-in-out" })`, ["1:raw-motion"]],
    ["motion tokens", `<div style={{ transition: "opacity var(--t-base) var(--ease-out)" }} />`, []],
    ["a CSS file", `.a { margin-left: 8px; color: #fff; transition: all 0.2s; border-left: 4px solid red; }\n/* <select> */`, ["1:left-stripe", "1:physical-side", "1:raw-colour", "1:raw-motion", "1:transition-all"], "app/x.css"],
    ["an ESLint exception with its reason", `// eslint-disable-next-line aimy/raw-colour -- the brand mark's own colour\nconst c = "#123456"`, []],
    ["an exception inside a string", `const s = "aimy-allow raw-colour: because I can say so"; const c = "#123456"`, ["1:raw-colour"]],
    ["disabled as some other prop's value", `<p className="opacity-50" data-x={disabled}>Words</p>`, ["1:muted-text"]],
    ["a hairline and a bare border-l", `<div className="border-l-[1px] border-l" />`, ["1:physical-side"]],
    ["a menu item role", `<div role="menuitem" />`, []],
    ["help text that asks", `const help = <p>Are you sure the CRM is connected? Check settings.</p>`, []],
    ["a real Are you sure", `const ask = <p>Are you sure you want to delete it?</p>`, ["1:plain-confirm"]],
    ["clsx's object form", `cn({ "ml-2": a, "text-[13px]": b })`, ["1:arbitrary-size", "1:physical-side"]],
    ["an app's own file named like a library one", `<button className="ml-2">x</button>`, ["1:physical-side", "1:raw-control"], "src/components/button.tsx"],
    ["…in a ui folder", `<button className="ml-2">x</button>`, ["1:physical-side", "1:raw-control"], "src/components/ui/button.tsx"],
    ["a URL in JSX text", `const a = <p>see https://x.y/a</p>\nconst b = <div className="p-7" />`, ["2:off-scale-space"]],
    ["a lone \" in JSX text", `const a = <p>5" screen</p> {/* <select> */}\nconst b = <div className="p-7" />`, ["2:off-scale-space"]],
    ["a generic call is not JSX", `const [a] = useState<string>("")\nconst b = <div className="p-7" />`, ["2:off-scale-space"]],
    ["a .ts file's type assertion", `const x = <Foo>bar // ml-2\nconst y = "p-7"`, ["2:off-scale-space"], "src/x.ts"],
  ]
  for (const [name, src, want, file] of cases) it(name, () => expect(found(src, file)).toEqual(want))
})

describe("the ESLint plugin, through the real parsers", () => {
  const lint = (code: string, file: string) =>
    new Linter({ configType: "flat" })
      .verify(code, [...aimy.configs.recommended], file)
      .map((m) => (m.fatal ? `fatal: ${m.message}` : `${m.line}:${m.ruleId}`))
      .sort()
  it("reads JSX text as text, from the parser's own comments", () => {
    expect(lint(`export const A = () => <><code>src/*.tsx</code><div className="ml-2" /></>\n`, "src/A.tsx")).toEqual(["1:aimy/physical-side"])
    expect(lint(`export const B = () => <p>Don't {/* <select> */}</p>\n`, "src/B.tsx")).toEqual([])
  })
  it("lints CSS through @eslint/css", () => {
    expect(lint(`.a { margin-left: 8px; color: #fff; }\n/* transition: all */\n`, "src/a.css")).toEqual(["1:aimy/physical-side", "1:aimy/raw-colour"])
  })
})

describe("the rules added in round 2, each with its near miss", () => {
  const cases: [string, string, boolean][] = [
    ["raw-table", `<table><tbody /></table>`, true],
    ["raw-table", `<DataTable rows={rows} columns={cols} />`, false],
    ["raw-json", `<p>{JSON.stringify(deal)}</p>`, true],
    ["raw-json", `<CodeBlock what="the payload">{JSON.stringify(deal, null, 2)}</CodeBlock>`, false],
    ["icon-stroke", `<Check strokeWidth={3} />`, true],
    ["icon-stroke", `<Check strokeWidth={2} />`, false],
    ["mark-in-message", `<Message speaker="aimy">\n  <AimyMark />\n  Hello\n</Message>`, true],
    ["mark-in-message", `<header><AimyMark /></header>\n<Message speaker="aimy">Hello</Message>`, false],
    ["deck-truncate", `import { Slide } from "@/components/deck"\n<h2 className="truncate">Q3</h2>`, true],
    ["deck-truncate", `<h2 className="truncate">Q3</h2>`, false],
    ["own-live-region", `<p aria-live="polite">{status}</p>`, true],
    ["own-live-region", `announce("Saved")`, false],
    ["own-key-listener", `window.addEventListener("keydown", onKey)`, true],
    ["own-key-listener", `useShortcut("mod+k", open)`, false],
    ["hand-built-overlay", `<dialog open>Hi</dialog>`, true],
    ["hand-built-overlay", `<div popover="auto">Hi</div>`, true],
    ["hand-built-overlay", `<input role="combobox" />`, true],
    ["hand-built-overlay", `<p>A popover is a small panel you can click into.</p>`, false],
    ["arbitrary-size", `<div className="h-[38px] top-[3px]" />`, true],
    ["arbitrary-size", `<div className="max-w-[46rem] w-[calc(100%-46px)]" />`, false],
  ]
  for (const [rule, code, hit] of cases) it(`${rule} ${hit ? "catches" : "passes"}: ${code.split("\n")[0]}`, () => expect(rulesIn(code)).toEqual(hit ? expect.arrayContaining([rule]) : expect.not.arrayContaining([rule])))
})
