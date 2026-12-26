import type {
  ColorGradeDto,
  TrailerClipSegmentDto,
} from "@/shared/types/trailer.types"
import type {
  ActiveSegmentState,
  FrameTransformOptions,
  VisualSource,
} from "../types/trailer.types"
import { clamp, lerp } from "./timeline.utils"

function getSourceSize(source: VisualSource): {
  width: number
  height: number
} {
  if (source instanceof HTMLVideoElement) {
    return { width: source.videoWidth, height: source.videoHeight }
  }
  return { width: source.naturalWidth, height: source.naturalHeight }
}

function buildCssFilter(grade: ColorGradeDto): string {
  return [
    `brightness(${grade.brightness})`,
    `contrast(${grade.contrast})`,
    `saturate(${grade.saturate})`,
    `hue-rotate(${grade.hueRotate}deg)`,
    `sepia(${grade.sepia})`,
  ].join(" ")
}

export function drawCoverSource(
  ctx: CanvasRenderingContext2D,
  source: VisualSource,
  width: number,
  height: number,
  options: FrameTransformOptions,
): void {
  const { width: srcW, height: srcH } = getSourceSize(source)
  if (srcW <= 0 || srcH <= 0) {
    return
  }

  const baseScale = Math.max(width / srcW, height / srcH)
  const drawW = srcW * baseScale * options.zoom
  const drawH = srcH * baseScale * options.zoom
  const offsetX = (width - drawW) / 2 + options.panX * width
  const offsetY = (height - drawH) / 2 + options.panY * height

  ctx.save()
  ctx.globalAlpha = options.alpha ?? 1
  ctx.filter = buildCssFilter(options.colorGrade)
  ctx.drawImage(source, offsetX, offsetY, drawW, drawH)
  ctx.restore()
}

export function drawCinematicOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grade: ColorGradeDto,
): void {
  if (grade.vignette > 0) {
    const gradient = ctx.createRadialGradient(
      width / 2,
      height / 2,
      width * 0.22,
      width / 2,
      height / 2,
      width * 0.68,
    )
    gradient.addColorStop(0, "rgba(0, 0, 0, 0)")
    gradient.addColorStop(1, `rgba(0, 0, 0, ${clamp(grade.vignette, 0, 0.85)})`)

    ctx.save()
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
    ctx.restore()
  }

  const barHeight = Math.round(height * clamp(grade.letterbox, 0, 0.16))
  if (barHeight > 0) {
    ctx.save()
    ctx.fillStyle = "#09090b"
    ctx.fillRect(0, 0, width, barHeight)
    ctx.fillRect(0, height - barHeight, width, barHeight)
    ctx.restore()
  }
}

export function renderSegmentFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: ActiveSegmentState,
  sources: readonly (VisualSource | null)[],
): void {
  ctx.fillStyle = "#09090b"
  ctx.fillRect(0, 0, width, height)

  const currentSource = sources[state.current.index] ?? null
  const prevSource = state.previous
    ? (sources[state.previous.index] ?? null)
    : null
  const segment = state.current.segment
  const inTransition = state.transitionProgress < 1

  if (inTransition && prevSource && state.previous) {
    drawSegmentAtProgress(
      ctx,
      prevSource,
      width,
      height,
      state.previous.segment,
      1,
      1,
    )
  }

  if (currentSource) {
    drawWithTransition(
      ctx,
      currentSource,
      width,
      height,
      segment,
      state.localProgress,
      state.transitionProgress,
    )
  }

  drawCinematicOverlay(ctx, width, height, segment.colorGrade)
}

function drawSegmentAtProgress(
  ctx: CanvasRenderingContext2D,
  source: VisualSource,
  width: number,
  height: number,
  segment: TrailerClipSegmentDto,
  progress: number,
  alpha: number,
): void {
  drawCoverSource(ctx, source, width, height, {
    zoom: lerp(segment.zoomStart, segment.zoomEnd, progress),
    panX: lerp(0, segment.panX, progress),
    panY: lerp(0, segment.panY, progress),
    colorGrade: segment.colorGrade,
    alpha,
  })
}

function drawWithTransition(
  ctx: CanvasRenderingContext2D,
  source: VisualSource,
  width: number,
  height: number,
  segment: TrailerClipSegmentDto,
  localProgress: number,
  t: number,
): void {
  if (t >= 1 || segment.transitionIn === "cut") {
    drawSegmentAtProgress(ctx, source, width, height, segment, localProgress, 1)
    return
  }

  if (segment.transitionIn === "fade") {
    drawSegmentAtProgress(ctx, source, width, height, segment, localProgress, t)
    return
  }

  if (segment.transitionIn === "wipe") {
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, width * t, height)
    ctx.clip()
    drawSegmentAtProgress(ctx, source, width, height, segment, localProgress, 1)
    ctx.restore()
    return
  }

  if (segment.transitionIn === "zoom") {
    const boost = lerp(1.35, 1, t)
    drawCoverSource(ctx, source, width, height, {
      zoom: lerp(segment.zoomStart, segment.zoomEnd, localProgress) * boost,
      panX: lerp(0, segment.panX, localProgress),
      panY: lerp(0, segment.panY, localProgress),
      colorGrade: segment.colorGrade,
      alpha: clamp(t * 1.4, 0, 1),
    })
    return
  }

  drawSegmentAtProgress(ctx, source, width, height, segment, localProgress, 1)
  const flashAlpha = (1 - t) * 0.85
  ctx.save()
  ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}
