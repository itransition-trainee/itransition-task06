import type {
  TitleAlign,
  TitleFontFamily,
  TrailerTitleCardDto,
} from "@/shared/types/trailer.types"
import {
  FONT_STACKS,
  GLITCH_MAX_OFFSET_PX,
  MAX_TITLE_WIDTH_RATIO,
  TITLE_FADE_RATIO,
} from "../constants/trailer.constants"
import { clamp, lerp } from "./timeline.utils"

function getAnchorX(width: number, align: TitleAlign): number {
  if (align === "left") return width * 0.1
  if (align === "right") return width * 0.9
  return width * 0.5
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ""

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }

  if (current) {
    lines.push(current)
  }

  return lines
}

function drawTrackedLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacingPx: number,
  align: TitleAlign,
): void {
  if (spacingPx <= 0.5 || text.length <= 1) {
    ctx.textAlign = align
    ctx.fillText(text, x, y)
    return
  }

  const chars = Array.from(text)
  const widths = chars.map((ch) => ctx.measureText(ch).width)
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + spacingPx * (chars.length - 1)

  let cursorX = x
  if (align === "center") cursorX = x - totalWidth / 2
  if (align === "right") cursorX = x - totalWidth

  ctx.textAlign = "left"
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const w = widths[i] ?? 0
    if (ch) {
      ctx.fillText(ch, cursorX, y)
    }
    cursorX += w + spacingPx
  }
}

export function drawActiveTitleCards(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cards: readonly TrailerTitleCardDto[],
  currentSec: number,
): void {
  const active = cards.find(
    (card) => currentSec >= card.startSec && currentSec <= card.endSec,
  )
  if (!active) {
    return
  }

  const duration = Math.max(0.1, active.endSec - active.startSec)
  const progress = clamp((currentSec - active.startSec) / duration, 0, 1)
  const fadeIn = clamp(progress / TITLE_FADE_RATIO, 0, 1)
  const fadeOut = clamp((1 - progress) / TITLE_FADE_RATIO, 0, 1)
  const alpha = Math.min(fadeIn, fadeOut)

  const baseSize =
    active.kind === "title"
      ? Math.round(width * 0.056)
      : active.kind === "cast"
        ? Math.round(width * 0.042)
        : Math.round(width * 0.032)

  let scale = 1
  let offsetY = 0
  let offsetX = 0
  let extraSpacing = active.letterSpacing * baseSize

  if (active.animation === "fade-zoom") {
    scale = lerp(0.92, 1.04, progress)
  } else if (active.animation === "slide-up") {
    offsetY = lerp(28, 0, fadeIn)
  } else if (active.animation === "slam") {
    scale = lerp(1.55, 1, clamp(progress / 0.14, 0, 1))
  } else if (active.animation === "tracking-in") {
    extraSpacing = lerp(
      baseSize * 0.45,
      active.letterSpacing * baseSize,
      fadeIn,
    )
  } else if (active.animation === "glitch" && progress < 0.25) {
    const jitter = Math.sin(currentSec * 70)
    offsetX = jitter * GLITCH_MAX_OFFSET_PX
  }

  const fontStack = FONT_STACKS[active.fontFamily]
  const anchorX = getAnchorX(width, active.align)
  const centerY = height * 0.5 + offsetY

  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(anchorX + offsetX, centerY)
  ctx.scale(scale, scale)
  ctx.textBaseline = "middle"
  ctx.shadowColor = "rgba(0, 0, 0, 0.85)"
  ctx.shadowBlur = 14

  if (active.subtext) {
    const subSize = Math.round(baseSize * 0.42)
    ctx.font = `600 ${subSize}px ${fontStack}`
    ctx.fillStyle = active.accentColor
    drawTrackedLine(
      ctx,
      active.subtext.toUpperCase(),
      0,
      -baseSize * 0.95,
      subSize * 0.24,
      active.align,
    )
  }

  ctx.font = `700 ${baseSize}px ${fontStack}`
  ctx.fillStyle = active.kind === "title" ? "#ffffff" : "#f4f4f5"

  const lines = wrapTextLines(ctx, active.text, width * MAX_TITLE_WIDTH_RATIO)
  const lineHeight = baseSize * 1.18
  const startY = -((lines.length - 1) * lineHeight) / 2

  lines.forEach((line, idx) => {
    drawTrackedLine(
      ctx,
      line,
      0,
      startY + idx * lineHeight,
      extraSpacing,
      active.align,
    )
  })

  if (active.kind === "title") {
    const barWidth = Math.min(width * 0.24, 200)
    ctx.fillStyle = active.accentColor
    ctx.fillRect(
      -barWidth / 2,
      startY + lines.length * lineHeight - baseSize * 0.2,
      barWidth,
      3,
    )
  }

  ctx.restore()
}

export function drawFreezeFrameTitle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  title: string,
  fontFamily: TitleFontFamily,
  accentColor: string,
): void {
  const fontStack = FONT_STACKS[fontFamily]
  const fontSize = Math.round(width * 0.05)

  ctx.save()
  ctx.fillStyle = "rgba(9, 9, 11, 0.34)"
  ctx.fillRect(0, 0, width, height)

  ctx.font = `700 ${fontSize}px ${fontStack}`
  ctx.fillStyle = "#ffffff"
  ctx.textBaseline = "middle"
  ctx.shadowColor = "rgba(0, 0, 0, 0.85)"
  ctx.shadowBlur = 16

  const lines = wrapTextLines(
    ctx,
    title.toUpperCase(),
    width * MAX_TITLE_WIDTH_RATIO,
  )
  const lineHeight = fontSize * 1.18
  const startY = height * 0.5 - ((lines.length - 1) * lineHeight) / 2

  lines.forEach((line, idx) => {
    drawTrackedLine(
      ctx,
      line,
      width * 0.5,
      startY + idx * lineHeight,
      fontSize * 0.08,
      "center",
    )
  })

  const barWidth = Math.min(width * 0.2, 160)
  ctx.fillStyle = accentColor
  ctx.fillRect(
    (width - barWidth) / 2,
    startY + lines.length * lineHeight - fontSize * 0.2,
    barWidth,
    3,
  )
  ctx.restore()
}
