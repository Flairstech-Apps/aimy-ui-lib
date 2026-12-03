"use client"

import "@flairstech-aimy/tokens/pet.css"
import { useEffect, useRef, useState } from "react"
import { PET_CHARACTERS, PET_FOR_PRODUCT, PET_LOOKS, PET_STATES, type PetCharacter, type PetEvent, type PetHandle, type PetLook, type PetState } from "@/registry/aimy/lib/pet"
import { AimyPet } from "@/registry/aimy/ui/aimy-pet"
import { Button } from "@/registry/aimy/ui/button"
import { Segmented } from "@/registry/aimy/ui/segmented"
import { useAnnounce } from "@/registry/aimy/lib/announce"

const NAMES: Record<PetCharacter, string> = { lilac: "Lilac · Sales", wisp: "Wisp · Knowledge", indigo: "Indigo · Talent", pixel: "Pixel · QA", orb: "Orb · Voice" }
const LOOKS: Record<PetLook, string> = { pixel: "Pixel", sticker: "Sticker", glossy: "Glossy" }
const LABEL = (s: string) => s.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())

function Pickers({ pet, setPet, look, setLook }: { pet: PetCharacter; setPet: (p: PetCharacter) => void; look: PetLook; setLook: (l: PetLook) => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Segmented label="Pet" value={pet} onValueChange={(v) => setPet(v as PetCharacter)} options={PET_CHARACTERS.map((c) => ({ value: c, label: NAMES[c] }))} />
      <Segmented label="Look" value={look} onValueChange={(v) => setLook(v as PetLook)} options={PET_LOOKS.map((l) => ({ value: l, label: LOOKS[l] }))} />
    </div>
  )
}

const REQUEST: PetEvent[] = ["typing", "submit", "reply", "replyDone"]
const RECORDING: PetEvent[] = ["meetingStart", "askConsent", "agree", "stopRecording", "upload", "uploadDone", "transcribeDone", "processDone", "indexDone"]
const SINGLE: PetEvent[] = ["greet", "typing", "submit", "code", "reply", "success", "fail", "needsInput", "wait", "review", "pet", "offline", "online", "meetingStart", "shareLink", "sleep", "wake", "cancel"]

/** One pet you drive with the product's own events, her line and choices in a bubble beside her. */
export function PetPlayground() {
  const [pet, setPet] = useState<PetCharacter>("lilac")
  const [look, setLook] = useState<PetLook>("pixel")
  const [now, setNow] = useState<PetState>("idle")
  useAnnounce(`Now: ${LABEL(now)}`)
  const [log, setLog] = useState<string[]>([])
  const ref = useRef<PetHandle>(null)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])
  const play = (events: PetEvent[], gap: number) => {
    timers.current.forEach(window.clearTimeout)
    timers.current = events.map((e, i) => window.setTimeout(() => ref.current?.send(e), i * gap))
  }
  return (
    <div className="flex flex-col gap-4">
      <Pickers pet={pet} setPet={setPet} look={look} setLook={setLook} />
      <div className="relative grid min-h-72 place-items-center rounded-lg border border-edge bg-w03">
        <AimyPet
          ref={ref}
          key={`${pet}-${look}`}
          character={pet}
          look={look}
          size="12rem"
          speech
          sleepAfterMs={0}
          onChange={(i) => {
            if (i.type === "change") setNow(i.to)
            const line = i.type === "change" ? `${LABEL(i.from)} → ${LABEL(i.to)} (${i.event})` : i.type === "refused" ? `Refused ${i.event}: ${i.reason}` : null
            if (line) setLog((l) => [line, ...l].slice(0, 6))
          }}
        />
      </div>
      <p className="text-meta font-semibold text-ink">
        Now: {LABEL(now)}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="brand" onClick={() => play(REQUEST, 1800)}>
          Play a request
        </Button>
        <Button size="sm" onClick={() => play(RECORDING, 1600)}>
          Play a recorded meeting
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {SINGLE.map((e) => (
          <Button key={e} size="sm" variant="text" onClick={() => ref.current?.send(e)}>
            {e}
          </Button>
        ))}
      </div>
      {log.length ? (
        <ol className="flex flex-col gap-0.5 font-mono text-2xs text-ink" aria-label="What she did">
          {log.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
      ) : null}
    </div>
  )
}

/** Every state of the chosen pet and look, each playing. Pets off screen are paused. */
export function PetStates() {
  const [pet, setPet] = useState<PetCharacter>("wisp")
  const [look, setLook] = useState<PetLook>("pixel")
  return (
    <div className="flex flex-col gap-4">
      <Pickers pet={pet} setPet={setPet} look={look} setLook={setLook} />
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-3">
        {PET_STATES.map((s) => (
          <li key={s} className="flex flex-col items-center gap-1 rounded-lg border border-edge bg-w03 p-2">
            <AimyPet key={`${pet}-${look}-${s}`} character={pet} look={look} state={s} size="6.5rem" sleepAfterMs={0} />
            <span className="text-xs font-semibold text-ink">{LABEL(s)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The five pets side by side, in one look. */
export function PetCast() {
  const [look, setLook] = useState<PetLook>("pixel")
  return (
    <div className="flex flex-col gap-4">
      <Segmented label="Look" value={look} onValueChange={(v) => setLook(v as PetLook)} options={PET_LOOKS.map((l) => ({ value: l, label: LOOKS[l] }))} />
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3">
        {Object.entries(PET_FOR_PRODUCT).map(([product, c]) => (
          <li key={product} className="flex flex-col items-center gap-1 rounded-lg border border-edge bg-w03 p-3">
            <AimyPet key={`${c}-${look}`} character={c} look={look} state="greeting" size="7rem" sleepAfterMs={0} />
            <span className="text-xs font-semibold text-ink">{NAMES[c]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
