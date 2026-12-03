import { ThemeScript } from "@/components/theme-script"

// In the document's head, before anything paints, so the page opens in the person's theme and never flashes the other.
export function Head() {
  return (
    <head>
      <ThemeScript />
    </head>
  )
}
