import { execFileSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { call } from "@/server/mcp.mjs"

// The server reads the build (out/). A small one, from the generated public/ files and the registry.
const SITE = "https://aimy-ui-lib.aimy.flairstech.com"
let root = ""
const ctx = () => ({ root, origin: "https://example.test", baked: SITE, version: "test" })
const tool = (name: string, args: Record<string, unknown> = {}) =>
  call(ctx(), "tools/call", { name, arguments: args }) as Promise<{ content: { text: string }[]; isError?: boolean; structuredContent?: Record<string, unknown> }>

beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), "aimy-mcp-"))
  cpSync("public/agents", path.join(root, "agents"), { recursive: true })
  cpSync("public/skills", path.join(root, "skills"), { recursive: true })
  cpSync("public/AGENTS.md", path.join(root, "AGENTS.md"))
  mkdirSync(path.join(root, "r"))
  const registry = JSON.parse(readFileSync("registry.json", "utf8")) as { items: { name: string; title: string; description: string; files?: { path: string }[]; registryDependencies?: string[] }[] }
  for (const name of ["button", "agent-mock", "action-review"]) {
    const item = registry.items.find((i) => i.name === name)!
    writeFileSync(path.join(root, "r", `${name}.json`), JSON.stringify({ ...item, files: (item.files ?? []).map((f) => ({ ...f, content: readFileSync(f.path, "utf8") })) }))
  }
  process.env.AIMY_MCP_LOG = path.join(root, "usage.jsonl")
})
afterAll(() => {
  delete process.env.AIMY_MCP_LOG
})

describe("the MCP server", () => {
  it("accepts the current protocol revision and says every tool is read-only", async () => {
    const init = (await call(ctx(), "initialize", { protocolVersion: "2025-11-25" })) as { protocolVersion: string }
    expect(init.protocolVersion).toBe("2025-11-25")
    const { tools } = (await call(ctx(), "tools/list", {})) as { tools: { name: string; annotations?: { readOnlyHint?: boolean } }[] }
    for (const t of tools) expect(t.annotations?.readOnlyHint, t.name).toBe(true)
  })

  it("finds every registry item, the best match with its props, and words people use", async () => {
    expect((await tool("search_components", { query: "mock stream" })).content[0]!.text).toMatch(/^- agent-mock:/m)
    expect((await tool("search_components", { query: "dropdown" })).content[0]!.text).toMatch(/Best match: Select/)
    expect((await tool("search_components", { query: "pill" })).content[0]!.text).toMatch(/^- tag:/m)
  })

  it("gives a part's props and example by default, and caps its source", async () => {
    const r = (await tool("get_component", { name: "action-review" })).content[0]!.text
    expect(r).toMatch(/<ActionReview>/)
    expect(r).toMatch(/onSubmit: \(decisions: ReviewDecision\[\]\) => void/)
    expect(r).not.toMatch(/## Source/)
    const src = (await tool("get_component", { name: "action-review", source: true })).content[0]!.text
    expect(src.length).toBeLessThan(72 * 1024)
    expect((await tool("get_component", { name: "buton" })).isError).toBe(true)
  })

  it("ranks the right part first for the queries agents actually write (golden queries)", async () => {
    const golden: [string, string][] = [
      ["checkbox", "checkbox"],
      ["ag-ui", "ag-ui"],
      ["the run is stuck", "run-status"],
      ["dropdown", "select"],
      ["ask before acting", "action-review"],
      ["approve", "action-review"],
      ["fields side by side", "field"],
      ["toast with undo", "toast"],
      ["table that sorts", "data-table"],
      ["date range", "date-picker"],
      ["mock stream", "agent-mock"],
    ]
    for (const [query, top] of golden) expect((await tool("search_components", { query })).content[0]!.text, query).toMatch(new RegExp(`^\\d+ match(es)? for "[^"]*":\\n\\n- ${top}:`))
    // Short words are kept only when a part's name uses them, and a query of nothing usable says so.
    expect((await tool("search_components", { query: "AI" })).content[0]!.text).not.toMatch(/^19\d components/)
    for (const query of ["a", "UX"]) expect((await tool("search_components", { query })).content[0]!.text, query).toMatch(/too short or too general/)
    const log = readFileSync(process.env.AIMY_MCP_LOG!, "utf8").trim().split("\n").map((l) => JSON.parse(l) as { tool: string; hits?: number })
    for (const l of log.filter((x) => x.tool === "search_components")) expect(Number.isFinite(l.hits)).toBe(true)
  })

  it("says when an import or a prop is invented, and where the real one is", async () => {
    const content = [
      'import { SourceList } from "@/components/citation"',
      'import { ActionReview } from "@/components/action-review"',
      'import { useA2ui } from "@/lib/a2ui"',
      'import { DealCard } from "@/components/deal-card"',
      "export const A = () => <ActionReview actions={[]} onSubmit={() => {}} onAprove={() => {}} data-x aria-label=\"x\" />",
    ].join("\n")
    const r = await tool("check_code", { files: [{ path: "Screen.tsx", content }] })
    const breaks = (r.structuredContent?.breaks ?? []) as { rule: string; line: number; use: string }[]
    const named = breaks.filter((b) => b.rule.startsWith("unknown"))
    expect(named.map((b) => `${b.line}:${b.rule}`)).toEqual(["1:unknown-name", "3:unknown-name", "5:unknown-prop"])
    expect(named[0]!.use).toMatch(/@\/components\/source-list/)
    expect(named[1]!.use).toMatch(/@\/components\/a2ui-surface/)
    expect(named[2]!.use).toMatch(/onStopAsking|onSubmit/)
  })

  it("takes several needs at once, each with its own short list", async () => {
    const t = (await tool("search_components", { queries: ["ask before acting", "the run is stuck"] })).content[0]!.text
    expect(t).toMatch(/## ask before acting\n\n- action-review:/)
    expect(t).toMatch(/## the run is stuck\n\n- run-status:/)
  })

  it("takes a part by the names the rules use: export names, spaces, @aimy/, and topic titles", async () => {
    for (const name of ["ActionReview", "action review", "@aimy/action-review", "action-review.tsx"]) {
      const r = await tool("get_component", { name })
      expect(r.isError, name).toBeFalsy()
      expect(r.content[0]!.text, name).toMatch(/^# .*\(`action-review`\)/)
    }
    expect((await tool("get_component", { name: "ActionReview" })).content[0]!.text).not.toMatch(/is part of/)
    const shown = await tool("show_component", { name: "@aimy/Button" })
    expect(shown.structuredContent?.name).toBe("button")
    expect(shown.structuredContent?.docs).toMatch(/\/components\/button\//)
    const lib = await tool("show_component", { name: "useMockStream" })
    expect(lib.structuredContent?.name).toBe("agent-mock")
    expect(lib.structuredContent).not.toHaveProperty("docs", `https://example.test/components/agent-mock/`)
    expect((await tool("get_rules", { topic: "An agent at work" })).content[0]!.text).toMatch(/agent/i)
    expect((await tool("get_rules", { topic: "AI: actions" })).isError).toBeFalsy()
    expect((await tool("get_rules", { topic: "Containers & navigation" })).isError).toBeFalsy()
    expect((await tool("get_rules", { topic: "rules-phones" })).isError).toBeFalsy()
    const none = await tool("get_rules", { topic: "unicorns" })
    expect(none.isError).toBe(true)
    expect(none.content[0]!.text).toMatch(/The topics: .*rules-phones/)
  })

  it("checks code with what to use instead, and says what it can't see when clean", async () => {
    const bad = await tool("check_code", { files: [{ path: "App.tsx", content: '<select name="x" />' }] })
    expect(bad.structuredContent).toMatchObject({ clean: false, breaks: [{ rule: "native-select" }] })
    expect(bad.content[0]!.text).toMatch(/Use: Select/)
    const good = await tool("check_code", { files: [{ path: "App.tsx", content: "export const A = 1" }] })
    expect(good.structuredContent?.clean).toBe(true)
    expect(good.content[0]!.text).toMatch(/Not checked/)
  })

  it("answers an unknown tool as a tool error the model can correct", async () => {
    const r = await tool("make_it_pretty")
    expect(r.isError).toBe(true)
    expect(r.content[0]!.text).toMatch(/The tools: show_component, search_components/)
  })

  it("serves the skills (from their own front matter) and rule topics as resources", async () => {
    const { resources } = (await call(ctx(), "resources/list", {})) as { resources: { uri: string; description?: string }[] }
    const uris = resources.map((r) => r.uri)
    expect(uris).toContain("skill://aimy-ui/aimy-ui-build")
    expect(uris).toContain("skill://aimy-ui/aimy-ui-presentations")
    expect(uris.some((u) => u.startsWith("aimy-ui://rules/rules-"))).toBe(true)
    const read = (await call(ctx(), "resources/read", { uri: "skill://aimy-ui/aimy-ui-review" })) as { contents: { text: string }[] }
    expect(read.contents[0]!.text).toMatch(/^---\nname: aimy-ui-review/)
    const { prompts } = (await call(ctx(), "prompts/list", {})) as { prompts: { name: string; description: string }[] }
    expect(prompts.find((p) => p.name === "aimy-ui-build")?.description).toMatch(/Build/)
  })

  it("logs what was asked, never code, when the log is on", async () => {
    await tool("search_components", { query: "qqzx vvkw" })
    await tool("check_code", { files: [{ path: "secret/App.tsx", content: 'const key = "#ff0000"' }] })
    const log = readFileSync(process.env.AIMY_MCP_LOG!, "utf8")
    expect(log).toMatch(/"query":"qqzx vvkw","hits":0/)
    expect(log).toMatch(/"rules":\{"raw-colour":1\}/)
    expect(log).not.toMatch(/secret|#ff0000/)
    const summary = execFileSync(process.execPath, ["scripts/mcp-log-summary.mjs", process.env.AIMY_MCP_LOG!], { encoding: "utf8" })
    expect(summary).toMatch(/1× "qqzx vvkw"/)
  })
})

describe("the agent files", () => {
  it("are current: every generated file matches its source", () => {
    expect(() => execFileSync(process.execPath, ["scripts/agent-files.mjs", "--check"], { encoding: "utf8", stdio: "pipe" })).not.toThrow()
  }, 60_000)
})
