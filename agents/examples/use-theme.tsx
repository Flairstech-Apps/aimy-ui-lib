import { Button } from "@/components/button"
import { useTheme } from "@/hooks/use-theme"

// Dark by default, light one toggle away, remembered for the next visit.
export function ThemeWord() {
  const { theme, toggle } = useTheme()
  return <Button onClick={toggle}>{theme === "dark" ? "Use the light theme" : "Use the dark theme"}</Button>
}
