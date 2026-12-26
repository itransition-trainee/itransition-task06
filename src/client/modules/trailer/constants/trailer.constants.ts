import type { TitleFontFamily } from "@/shared/types/trailer.types"

export const CANVAS_WIDTH = 960
export const CANVAS_HEIGHT = 540

export const TITLE_FADE_RATIO = 0.18
export const MAX_TITLE_WIDTH_RATIO = 0.84
export const GLITCH_MAX_OFFSET_PX = 7

export const FONT_STACKS: Readonly<Record<TitleFontFamily, string>> = {
  sans: "var(--font-inter), system-ui, -apple-system, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "var(--font-jetbrains-mono), ui-monospace, monospace",
  display: "Impact, 'Arial Narrow', system-ui, sans-serif",
}
