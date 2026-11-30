"use client"

import { useEffect, useImperativeHandle, useRef, useState } from "react"
import { useOnScreen } from "@/lib/use-on-screen"
import { petDrawing, type PetCharacter, type PetEvent, type PetHandle, type PetInfo, type PetLook, type PetState } from "@/lib/pet"
import { cn } from "@/lib/utils"

// AiMY's desktop pet in a product: the pets showcase's engine (verbatim) behind a React part. Pick the pet
// (one per product: PET_FOR_PRODUCT) and the look; drive it with events through its handle, the way the
// product's own activity moves it: typing → listening, submit → thinking, reply → speaking, success →
// completed then happy, fail → error, meetingStart → meeting, record → recording, and the recording's
// journey (saved, uploading, transcribing, processing, indexing). An event the state machine doesn't
// allow is refused and reported, so two animations never clash.
//
// With speech, she says her line for each state in a bubble beside her, in her own words (the cast),
// with her one-click choices (Record, Upload, Copy link) under it; the quiet states (idle, walking,
// sleeping, dragging, landing) say nothing. Everything is SVG and CSS: import
// @flairstech-aimy/tokens/pet.css once. The engine (about 43 KB gzipped) loads the first time a pet
// is shown, so screens without one never pay for it. A pet is drawn only once it scrolls into view, and
// her animations pause while she is off screen or the tab is hidden, so a page of pets costs nothing
// until you look at them.
//
//   const pet = useRef<PetHandle>(null)
//   <AimyPet ref={pet} character={PET_FOR_PRODUCT.sales} look="pixel" speech onChange={(i) => …} />
//   pet.current?.send("submit")

type AimyPetProps = {
  character: PetCharacter
  look?: PetLook
  /** Shows a state at once, without the rules (docs, sprite sheets). Products send events instead. */
  state?: PetState
  /** Her line and one-click choices in a bubble beside her. */
  speech?: boolean | { anchor?: "bottom-left" | "bottom-right" | "top-left" | "top-right"; onChoose?: (event: string) => void }
  /** Every move, refusal and phase of her state machine. */
  onChange?: (info: PetInfo) => void
  /** Animation speed: 1 is normal. */
  speed?: number
  facing?: "left" | "right"
  /** Idle this long and she falls asleep. 0 never. Default 5 minutes. */
  sleepAfterMs?: number
  /** Her size in CSS: "10rem". */
  size?: string
  /** What screen readers call her: "Lilac, AiMY Sales". */
  label?: string
  paused?: boolean
  className?: string
  ref?: React.Ref<PetHandle | null>
}

type Engine = Awaited<ReturnType<typeof loadEngine>>
// Loaded once, the first time any pet is shown.
const loadEngine = () => import("@/lib/pet-engine").then((m) => m.petEngine())

export function AimyPet({
  character,
  look = "pixel",
  state,
  speech,
  onChange,
  speed = 1,
  facing = "right",
  sleepAfterMs = 5 * 60_000,
  size = "10rem",
  label,
  paused,
  className,
  ref,
}: AimyPetProps) {
  const box = useRef<HTMLDivElement>(null)
  const ctl = useRef<{ machine: { send: (e: string) => boolean; can: (e: string) => boolean; state: PetState; poke: () => void; destroy: () => void }; force: (s: PetState) => void; face: (d: string) => void; setSpeed: (n: number) => void; pause: () => void; play: () => void; node: SVGElement } | null>(null)
  const bubble = useRef<{ forState: (...a: unknown[]) => boolean; hide: () => void; el: HTMLElement; setAnchor: (a: string) => void } | null>(null)
  const engineRef = useRef<Engine | null>(null)
  // Events sent before her engine has loaded or before she has scrolled into view: sent, in order, once she is.
  const pending = useRef<PetEvent[]>([])
  const [ready, setReady] = useState(0)
  // Drawn the first time she is on screen; animating only while she is.
  const [seen, setSeen] = useState(false)
  const onScreen = useOnScreen(box, "200px", false)
  // Mounted the first time she is on screen (adjusting state while rendering, not in an effect).
  if (onScreen && !seen) setSeen(true)
  const latest = useRef({ onChange, speech })
  useEffect(() => {
    latest.current = { onChange, speech }
  })

  // Mount (and remount when the drawing changes): the engine draws into the box and runs her machine.
  useEffect(() => {
    if (!seen) return
    let gone = false
    const host = box.current
    loadEngine().then((engine) => {
      if (gone || !host) return
      engineRef.current = engine
      const stage = host.querySelector<HTMLDivElement>("[data-pet-stage]")!
      ctl.current = engine.character.mount(stage, {
        character: petDrawing(character, look),
        machineOptions: { sleepAfterMs, initial: state ?? "idle" },
        onEvent(info: PetInfo) {
          latest.current.onChange?.(info)
          const sp = latest.current.speech
          if (info.type === "change" && sp && bubble.current && ctl.current) {
            const pet = engine.cast.CAST[character]
            bubble.current.forState(info.to, pet, ctl.current.machine, {
              onChoose: typeof sp === "object" ? sp.onChoose : undefined,
            })
          }
        },
      })
      ctl.current!.node.setAttribute("aria-label", label ?? `${engine.cast.CAST[character]?.name ?? "Your pet"}, ${engine.cast.CAST[character]?.product || "AiMY"}`)
      setReady((n) => n + 1)
    })
    return () => {
      gone = true
      ctl.current?.machine.destroy()
      ctl.current = null
      const stage = host?.querySelector("[data-pet-stage]")
      if (stage) stage.innerHTML = ""
    }
    // The drawing and the machine's start are set at mount; state changes go through force below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character, look, sleepAfterMs, seen])

  // The speech bubble, made once the engine is in.
  useEffect(() => {
    const engine = engineRef.current
    if (!speech || !engine || !box.current) return
    const sp = engine.speech.create(box.current, { focus: false, anchor: typeof speech === "object" ? speech.anchor : "bottom-right" })
    bubble.current = sp
    // A pet mounted straight into a state (needsYou, sharing) says her line for it now, not only on her next move.
    const pet = engine.cast.CAST[character]
    if (ctl.current) sp.forState(ctl.current.machine.state, pet, ctl.current.machine, { onChoose: typeof speech === "object" ? speech.onChoose : undefined })
    return () => {
      sp.hide()
      sp.el.remove()
      bubble.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speech, ready])

  // After the bubble exists, so her first lines are said too.
  useEffect(() => {
    if (!ready || !ctl.current) return
    const queued = pending.current
    pending.current = []
    for (const e of queued) ctl.current.machine.send(e)
  }, [ready])

  useEffect(() => {
    if (ready && state && ctl.current && ctl.current.machine.state !== state) ctl.current.force(state)
  }, [state, ready])
  useEffect(() => void ctl.current?.setSpeed(speed), [speed, ready])
  useEffect(() => void ctl.current?.face(facing), [facing, ready])
  useEffect(() => {
    if (!ctl.current) return
    if (paused || !onScreen) ctl.current.pause()
    else ctl.current.play()
  }, [paused, onScreen, ready])

  useImperativeHandle(
    ref,
    () => ({
      send: (e) => {
        if (ctl.current) return ctl.current.machine.send(e)
        pending.current.push(e)
        return true
      },
      can: (e) => ctl.current?.machine.can(e) ?? false,
      get state() {
        return ctl.current?.machine.state ?? state ?? "idle"
      },
      force: (s) => ctl.current?.force(s),
      poke: () => ctl.current?.machine.poke(),
      face: (d) => ctl.current?.face(d),
    }),
    [state]
  )

  return (
    <div
      ref={box}
      data-slot="aimy-pet"
      data-character={character}
      className={cn("relative", look === "sticker" && "pet-sticker", look === "glossy" && "pet-glossy", className)}
      style={{ width: size, height: size }}
    >
      <div data-pet-stage className="size-full" />
    </div>
  )
}
