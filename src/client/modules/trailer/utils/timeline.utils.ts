import type { TrailerClipSegmentDto } from "@/shared/types/trailer.types"
import type { ActiveSegmentState, SegmentWindow } from "../types/trailer.types"

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * clamp(t, 0, 1)
}

export function buildSegmentWindows(
  clips: readonly TrailerClipSegmentDto[],
): SegmentWindow[] {
  const windows: SegmentWindow[] = []
  let cursor = 0

  for (let index = 0; index < clips.length; index++) {
    const segment = clips[index]
    if (!segment) continue

    const startSec = cursor
    const endSec = cursor + segment.playDurationSec
    windows.push({ index, segment, startSec, endSec })
    cursor = endSec
  }

  return windows
}

export function resolveActiveSegment(
  windows: readonly SegmentWindow[],
  currentSec: number,
): ActiveSegmentState | null {
  if (windows.length === 0) {
    return null
  }

  const foundIndex = windows.findIndex(
    (win) => currentSec >= win.startSec && currentSec < win.endSec,
  )
  const activeIndex = foundIndex === -1 ? windows.length - 1 : foundIndex
  const current = windows[activeIndex]
  if (!current) {
    return null
  }

  const previous = activeIndex > 0 ? (windows[activeIndex - 1] ?? null) : null
  const duration = Math.max(0.01, current.segment.playDurationSec)
  const localTimeSec = clamp(currentSec - current.startSec, 0, duration)
  const localProgress = clamp(localTimeSec / duration, 0, 1)
  const transitionDuration = Math.max(
    0.01,
    current.segment.transitionDurationSec,
  )
  const transitionProgress = clamp(localTimeSec / transitionDuration, 0, 1)

  return {
    current,
    previous,
    localTimeSec,
    localProgress,
    transitionProgress,
  }
}
