import { BandFit } from "@/components/band-fit"

// How far a value sits from a band someone set: within it, or how far under or over, in words and colour.
export function MarginFit() {
  return <BandFit label="Margin" value={0.31} min={0.25} max={0.4} format={(n) => `${Math.round(n * 100)}%`} />
}
