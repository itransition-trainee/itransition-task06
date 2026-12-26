import { createTheme } from "@mantine/core"

export const appTheme = createTheme({
  primaryColor: "dark",
  defaultRadius: "sm",
  fontFamily:
    "var(--font-inter), -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
  fontFamilyMonospace:
    "var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, monospace",
  shadows: {
    xs: "none",
    sm: "none",
    md: "none",
    lg: "none",
    xl: "none",
  },
})
