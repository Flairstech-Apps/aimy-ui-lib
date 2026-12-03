import { AimyPet } from "@/components/aimy-pet"

// The pets' engine runs inside AimyPet, once, in the browser: draw a pet with AimyPet, never the engine.
export function SalesPet() {
  return <AimyPet character="lilac" look="sticker" state="idle" />
}
