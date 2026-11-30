import { act, render, renderHook, waitFor } from "@testing-library/react"
import { createRef } from "react"
import { describe, expect, it } from "vitest"
import { PET_CHARACTERS, PET_LOOKS, PET_STATES, petDrawing, type PetHandle, type PetInfo } from "@/registry/aimy/lib/pet"
import { petEngine } from "@/registry/aimy/lib/pet-engine"
import { AimyPet } from "@/registry/aimy/ui/aimy-pet"

describe("pet engine", () => {
  it("has the twenty-nine states and the five pets, each drawn in every look", () => {
    const e = petEngine()
    expect(Object.keys(e.core.STATES).sort()).toEqual([...PET_STATES].sort())
    for (const c of PET_CHARACTERS) {
      expect(e.cast.CAST[c]?.name, c).toBeTruthy()
      for (const look of PET_LOOKS) {
        expect(e.character.has(petDrawing(c, look)), `${c} ${look}`).toBe(true)
        const el = document.createElement("div")
        const ctl = e.character.mount(el, { character: petDrawing(c, look), machineOptions: { sleepAfterMs: 0 } })
        expect(el.querySelector("svg.pet")).toBeTruthy()
        ctl.machine.destroy()
      }
    }
  })

  it("moves only along allowed events, and an interruption returns to what she was doing", () => {
    const { core } = petEngine()
    const m = core.createMachine({ sleepAfterMs: 0 })
    expect(m.send("submit")).toBe(true)
    expect(m.state).toBe("thinking")
    expect(m.send("meetingEnd")).toBe(false)
    expect(m.send("needsInput")).toBe(true)
    expect(m.send("checked")).toBe(true)
    expect(m.state).toBe("thinking")
    m.destroy()
  })

  it("keeps the engine off the page's window", () => {
    petEngine()
    expect((window as unknown as Record<string, unknown>).AimyPetCore).toBeUndefined()
  })
})

describe("useOnScreen", () => {
  it("turns false off screen and true again on it, so loops can stop", async () => {
    const seen: ((e: { isIntersecting: boolean }[]) => void)[] = []
    const was = globalThis.IntersectionObserver
    globalThis.IntersectionObserver = class {
      constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
        seen.push(cb)
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver
    try {
      const { useOnScreen } = await import("@/registry/aimy/lib/use-on-screen")
      const el = document.createElement("div")
      const { result } = renderHook(() => useOnScreen({ current: el }))
      expect(result.current).toBe(true)
      act(() => seen.forEach((cb) => cb([{ isIntersecting: false }])))
      expect(result.current).toBe(false)
      act(() => seen.forEach((cb) => cb([{ isIntersecting: true }])))
      expect(result.current).toBe(true)
      const late = renderHook(() => useOnScreen({ current: el }, "0px", false))
      expect(late.result.current).toBe(false)
    } finally {
      globalThis.IntersectionObserver = was
    }
  })
})

describe("AimyPet", () => {
  it("mounts, takes events through its handle, and reports refusals", async () => {
    const ref = createRef<PetHandle>()
    const seen: PetInfo[] = []
    const { container } = render(<AimyPet ref={ref} character="lilac" look="sticker" onChange={(i) => seen.push(i)} sleepAfterMs={0} />)
    await waitFor(() => expect(container.querySelector("svg.pet")).toBeTruthy())
    expect(container.querySelector("[data-slot=aimy-pet]")?.className).toContain("pet-sticker")
    expect(container.querySelector("svg.pet")?.getAttribute("aria-label")).toMatch(/Lilac/)
    act(() => void ref.current?.send("submit"))
    expect(ref.current?.state).toBe("thinking")
    expect(container.querySelector("svg.pet")?.getAttribute("data-state")).toBe("thinking")
    act(() => void ref.current?.send("meetingEnd"))
    expect(seen.some((i) => i.type === "refused")).toBe(true)
  })

  it("keeps events sent before she is drawn, and sends them once she is", async () => {
    const ref = createRef<PetHandle>()
    const { container } = render(<AimyPet ref={ref} character="wisp" sleepAfterMs={0} />)
    act(() => {
      ref.current?.send("typing")
      ref.current?.send("submit")
    })
    await waitFor(() => expect(container.querySelector("svg.pet")?.getAttribute("data-state")).toBe("thinking"))
  })

  it("shows a state when told to, for docs", async () => {
    const { container, rerender } = render(<AimyPet character="orb" state="recording" sleepAfterMs={0} />)
    await waitFor(() => expect(container.querySelector("svg.pet")?.getAttribute("data-state")).toBe("recording"))
    rerender(<AimyPet character="orb" state="uploading" sleepAfterMs={0} />)
    await waitFor(() => expect(container.querySelector("svg.pet")?.getAttribute("data-state")).toBe("uploading"))
  })
})
