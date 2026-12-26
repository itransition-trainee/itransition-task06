import type { TrailerClipSegmentDto } from "@/shared/types/trailer.types"
import type { VisualSource } from "../types/trailer.types"

const VIDEO_LOAD_TIMEOUT_MS = 12_000

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`))
    img.src = url
  })
}

export function loadVideoSegment(
  segment: TrailerClipSegmentDto,
): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video")
    video.crossOrigin = "anonymous"
    video.muted = true
    video.playsInline = true
    video.preload = "auto"
    video.playbackRate = segment.playbackRate

    let settled = false
    const timer = window.setTimeout(() => {
      finishError(new Error("Video load timeout"))
    }, VIDEO_LOAD_TIMEOUT_MS)

    const cleanup = () => {
      window.clearTimeout(timer)
      video.onloadeddata = null
      video.onseeked = null
      video.onerror = null
    }

    const finishSuccess = () => {
      if (settled) return
      settled = true
      cleanup()
      resolve(video)
    }

    const finishError = (error: Error) => {
      if (settled) return
      settled = true
      cleanup()
      disposeVideo(video)
      reject(error)
    }

    video.onerror = () => finishError(new Error("Failed to load video clip"))

    video.onloadeddata = () => {
      const targetTime = Math.min(
        segment.startTimeSec,
        Math.max(0, (video.duration || 0) - 0.1),
      )

      if (targetTime <= 0.05) {
        finishSuccess()
        return
      }

      video.onseeked = finishSuccess
      video.currentTime = targetTime
    }

    video.src = segment.videoUrl
    video.load()
  })
}

export async function loadSegmentSources(
  segments: readonly TrailerClipSegmentDto[],
): Promise<(VisualSource | null)[]> {
  return Promise.all(
    segments.map(async (segment) => {
      try {
        return await loadVideoSegment(segment)
      } catch {
        try {
          return await loadImage(segment.thumbnailUrl)
        } catch {
          return null
        }
      }
    }),
  )
}

export function disposeVideo(video: HTMLVideoElement): void {
  video.pause()
  video.removeAttribute("src")
  video.load()
}

export function disposeVisualSources(
  sources: readonly (VisualSource | null)[],
): void {
  for (const source of sources) {
    if (source instanceof HTMLVideoElement) {
      disposeVideo(source)
    }
  }
}
