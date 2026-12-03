import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { BandFit, bandFit, bandFitPercent } from "@/registry/aimy/ui/band-fit"
import { a11yViolations } from "../a11y"

const eur = (n: number) => `€${n.toLocaleString("en")}`

describe("bandFit", () => {
  it("measures the miss against the edge it passed", () => {
    expect(bandFit(63000, 40000, 60000)).toEqual({ state: "above", edge: 60000, gap: 3000, share: 0.05 })
    expect(bandFit(38800, 40000, 60000)).toMatchObject({ state: "below", edge: 40000, gap: 1200, share: 0.03 })
    expect(bandFit(52000, 40000, 60000)).toEqual({ state: "in", share: 0 })
  })

  it("counts the edges as inside, and reads a band given the wrong way round", () => {
    expect(bandFit(60000, 40000, 60000).state).toBe("in")
    expect(bandFit(40000, 40000, 60000).state).toBe("in")
    expect(bandFit(63000, 60000, 40000).state).toBe("above")
  })

  it("says there is no band rather than guessing one", () => {
    expect(bandFit(50000, undefined, 60000)).toEqual({ state: "none", share: null })
    expect(bandFit(50000, 40000, null)).toEqual({ state: "none", share: null })
    expect(bandFit(Number.NaN, 40000, 60000).state).toBe("none")
  })

  it("has no share when the edge is zero", () => {
    expect(bandFit(-5, 0, 10)).toMatchObject({ state: "below", share: null })
  })

  it("never rounds a real miss to 0%", () => {
    expect(bandFitPercent(0.004)).toBe("Under 1%")
    expect(bandFitPercent(0.05)).toBe("5%")
    expect(bandFitPercent(0.126)).toBe("13%")
  })
})

describe("BandFit", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("says the state, how far and which way, in words", () => {
    render(
      <>
        <BandFit value={63000} min={40000} max={60000} />
        <BandFit value={38800} min={40000} max={60000} />
        <BandFit value={52000} min={40000} max={60000} />
        <BandFit value={52000} />
      </>
    )
    expect(screen.getByRole("button", { name: "5% above band" })).toHaveAttribute("data-tone", "err")
    expect(screen.getByRole("button", { name: "3% below band" })).toHaveAttribute("data-tone", "warn")
    expect(screen.getByRole("button", { name: "In band" })).toHaveAttribute("data-tone", "ok")
    expect(screen.getByRole("button", { name: "No band set" })).toHaveAttribute("data-tone", "neutral")
  })

  it("takes the tones and the noun the screen needs", () => {
    render(<BandFit value={63000} min={40000} max={60000} tones={{ above: "warn" }} noun="range" />)
    expect(screen.getByRole("button", { name: "5% above range" })).toHaveAttribute("data-tone", "warn")
  })

  it("explains itself on keyboard focus, with the band and the sum", () => {
    render(<BandFit value={63000} min={40000} max={60000} label="Planned salary" format={eur} />)
    const pill = screen.getByRole("button", { name: "5% above band" })
    act(() => pill.focus())
    act(() => vi.advanceTimersByTime(130))
    const card = screen.getByRole("dialog")
    expect(pill).toHaveAttribute("aria-describedby", card.id)
    expect(card).toHaveTextContent("Band €40,000 – €60,000")
    expect(card).toHaveTextContent("Over the top")
    expect(card).toHaveTextContent("€3,000")
    expect(card).toHaveTextContent("divided by")
    expect(card).toHaveTextContent("Rounded to a whole per cent.")
  })

  it("opens on a tap, where there is no hover", () => {
    render(<BandFit value={52000} min={40000} max={60000} label="Current salary" format={eur} />)
    const pill = screen.getByRole("button", { name: "In band" })
    fireEvent.pointerDown(pill, { pointerType: "touch" })
    fireEvent.click(pill)
    expect(screen.getByRole("dialog")).toHaveTextContent("Current salary €52,000, inside the band")
  })

  it("has no axe violations, closed and open", async () => {
    vi.useRealTimers()
    const { container } = render(<BandFit value={63000} min={40000} max={60000} format={eur} />)
    expect(await a11yViolations(container)).toEqual([])
    const pill = screen.getByRole("button")
    fireEvent.pointerDown(pill, { pointerType: "touch" })
    fireEvent.click(pill)
    expect(await a11yViolations(document.body)).toEqual([])
  })
})
