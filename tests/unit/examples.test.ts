import { readdirSync } from "node:fs"
import path from "node:path"
import ts from "typescript"
import { describe, expect, it } from "vitest"
import { ROOT, TS_PATHS } from "@/bench/agent/paths.mjs"

// The examples agents are given for items whose docs have none (agents/examples/, read into the manifest)
// compile as an app's code does: imports from @/components, @/lib and @/hooks resolve to the library.
describe("the examples in agents/examples", () => {
  it("type-check as an app that copied AiMY UI in", () => {
    const dir = path.join(ROOT, "agents/examples")
    const roots = readdirSync(dir)
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => path.join(dir, f))
    expect(roots.length).toBeGreaterThan(20)
    const program = ts.createProgram(roots, {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      jsx: ts.JsxEmit.ReactJSX,
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      baseUrl: ROOT,
      paths: TS_PATHS,
      lib: ["lib.dom.d.ts", "lib.dom.iterable.d.ts", "lib.esnext.d.ts"],
    })
    const errors = ts
      .getPreEmitDiagnostics(program)
      .filter((d) => d.file?.fileName.replace(/\\/g, "/").includes("/agents/examples/"))
      .map((d) => `${path.basename(d.file!.fileName)}:${d.file!.getLineAndCharacterOfPosition(d.start ?? 0).line + 1} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`)
    expect(errors).toEqual([])
  }, 120_000)
})
