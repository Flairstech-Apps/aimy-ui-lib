// Draws each answer's Screen (its default export, no props) and runs axe on it. Writes, per task:
// rendered (it drew something without throwing), the error if not, and axe's violations.

import { act, cleanup, render } from "@testing-library/react"
import { existsSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { it } from "vitest"
import axe from "axe-core"

// axe on the whole page (portals included), without the two rules jsdom or a lone screen can't meet: colour
// contrast needs real rendering, and "region" asks for landmarks the app's shell gives the screen.
async function violations(page: Element) {
  const r = await axe.run(page, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } })
  return r.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length} node(s))`)
}

const answers = process.env.BENCH_ANSWERS ?? ""
const out = process.env.BENCH_OUT ?? ""
const entryOf = (dir: string) => ["Screen.tsx", "screen.tsx", "Screen.ts"].map((f) => path.join(dir, f)).find((f) => existsSync(f))

it("renders every answer", async () => {
  const results: Record<string, { rendered: boolean; error?: string; axe: string[] }> = {}
  for (const id of existsSync(answers) ? readdirSync(answers) : []) {
    const entry = entryOf(path.join(answers, id))
    if (!entry) {
      results[id] = { rendered: false, error: "No Screen.tsx with a default export.", axe: [] }
      continue
    }
    try {
      const mod = (await import(/* @vite-ignore */ pathToFileURL(entry).href)) as { default?: React.ComponentType }
      const Screen = mod.default
      if (typeof Screen !== "function") throw new Error("Screen.tsx has no default export.")
      const { container } = render(<Screen />)
      await act(async () => {
        await new Promise((r) => setTimeout(r, 50))
      })
      // The whole page, not only the container: the Canvas, dialogs and toasts draw into portals.
      const page = document.body
      const drew = (page.textContent ?? "").trim().length > 0 || page.querySelector("svg,canvas,img,input,button") !== null
      void container
      results[id] = drew ? { rendered: true, axe: await violations(page) } : { rendered: false, error: "It drew nothing.", axe: [] }
    } catch (e) {
      results[id] = { rendered: false, error: e instanceof Error ? e.message.split("\n")[0]!.slice(0, 300) : String(e), axe: [] }
    } finally {
      cleanup()
    }
  }
  if (out) writeFileSync(out, JSON.stringify(results, null, 2))
})
