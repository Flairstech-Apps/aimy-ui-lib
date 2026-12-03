import { THEME_KEY, themeScript } from "@/lib/theme"

// The key the theme is stored under, and the script that applies it before paint (ThemeScript renders it).
export const storedTheme = () => localStorage.getItem(THEME_KEY)
export const inlineScript = themeScript
