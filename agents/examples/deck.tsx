import { formatFigure } from "@/components/deck"

// The engine HorizonDeck and LanesDeck share: build a deck with one of those. From the engine itself,
// formatFigure writes a slide's number the way every deck does.
export const revenue = formatFigure(1_240_000)
