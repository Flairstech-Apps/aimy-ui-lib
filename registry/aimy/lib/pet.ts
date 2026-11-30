// AiMY's desktop pets, typed: who they are, their states and their looks. The drawing and the state
// machine are pet-engine.ts (verbatim from the pets showcase); this is what an app imports.
//
// Five pets, one per product: Lilac (Sales, a cat), Wisp (Knowledge, a ghost who keeps the archive),
// Indigo (Talent, Lilac's brother, a dog), Pixel (QA, made of exact squares) and Orb (Voice, a glass
// sphere). Each comes in three looks: pixel (hand-drawn sprites, the default), sticker (flat colour
// with a white edge) and glossy (a gradient, a shine and a glow). All share twenty-nine states and the
// same rules for moving between them.

export const PET_CHARACTERS = ["lilac", "wisp", "indigo", "pixel", "orb"] as const
export type PetCharacter = (typeof PET_CHARACTERS)[number]

export const PET_LOOKS = ["pixel", "sticker", "glossy"] as const
export type PetLook = (typeof PET_LOOKS)[number]

/** Which pet each product has (the showcase's product table, 27 Nov 2026; QA's is proposed). */
export const PET_FOR_PRODUCT = {
  sales: "lilac",
  knowledge: "wisp",
  talent: "indigo",
  qa: "pixel",
  voice: "orb",
} as const satisfies Record<string, PetCharacter>

export const PET_STATES = [
  "idle",
  "walking",
  "listening",
  "thinking",
  "speaking",
  "coding",
  "happy",
  "completed",
  "error",
  "sleeping",
  "dragging",
  "greeting",
  "goodbye",
  "needsYou",
  "waiting",
  "reviewing",
  "petted",
  "landing",
  "offline",
  "meeting",
  "recording",
  "saved",
  "uploading",
  "transcribing",
  "processing",
  "indexing",
  "asking",
  "sharing",
  "consent",
] as const
export type PetState = (typeof PET_STATES)[number]

/** The events the state machine takes. One not allowed in the current state is refused, never half done. */
export type PetEvent =
  | "walk" | "stopWalk" | "typing" | "submit" | "code" | "reply" | "replyDone" | "success" | "fail" | "sleep" | "wake"
  | "dragStart" | "dragEnd" | "celebrate" | "greet" | "bye" | "needsInput" | "approve" | "checked" | "wait" | "review"
  | "pet" | "offline" | "online" | "cancel" | "timeout" | "meetingStart" | "meetingEnd" | "askConsent" | "agree" | "record"
  | "stopRecording" | "save" | "upload" | "uploadDone" | "transcribeDone" | "processDone" | "index" | "indexDone"
  | "complete" | "ask" | "askLink" | "shareLink" | "yes" | "notNow" | "copied" | "close"

/** The drawing the engine mounts for a pet in a look: sprites for pixel, smooth drawings for sticker and glossy. */
export function petDrawing(character: PetCharacter, look: PetLook): string {
  if (look !== "pixel") return character
  return character === "pixel" ? "pixel" : `${character}-px`
}

/** A change the pet's machine reports: a move, a refused event (with why), a repeat, or a phase of a state. */
export type PetInfo =
  | { type: "change"; event: string; from: PetState; to: PetState; auto: boolean }
  | { type: "refused"; event: string; from: PetState; reason: string }
  | { type: "kept"; event: string; state: PetState }
  | { type: "phase"; state: PetState; phase: "enter" | "loop" | "exit" }

/** What the app holds to drive a pet. */
export type PetHandle = {
  /** Sends an event; false when the state machine refuses it. Sent before she is drawn, it waits until she is. */
  send: (event: PetEvent) => boolean
  can: (event: PetEvent) => boolean
  readonly state: PetState
  /** Jumps to a state without the rules: for docs and sprite sheets, not product code. */
  force: (state: PetState) => void
  /** Restarts the person-idle countdown to sleep. */
  poke: () => void
  face: (dir: "left" | "right") => void
}

/** A state's facts, read from the engine: its name, whether it loops, how long it lasts, what triggers it, what it does. */
export type PetStateInfo = { label: string; loop: boolean; ms: number; priority: number; trigger: string; does: string; says: string; next?: PetState }
