import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"
import WhatsNew from "@/app/(docs)/whats-new/page"

vi.mock("next/navigation", () => ({ usePathname: () => "/whats-new/", useRouter: () => ({ push() {} }) }))

// "On this page" keys its links by heading id, so two entries with one id (two site changes both
// labelled Agents) made it repeat entries (10 Dec 2026).
describe("What's new", () => {
  it("gives every entry its own anchor", () => {
    const html = renderToStaticMarkup(<WhatsNew />)
    const ids = [...html.matchAll(/<h2[^>]*\sid="([^"]+)"/g)].map((m) => m[1])
    expect(ids.length).toBeGreaterThan(20)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
    expect(ids[0]).toBe("2-4-0-release")
  })
})
