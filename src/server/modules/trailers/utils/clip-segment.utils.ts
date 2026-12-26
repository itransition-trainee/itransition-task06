import "server-only"
import type { RngFn } from "@/server/rng/types/rng.types"
import { pickOne, randomFloat } from "@/server/rng/utils/rng.utils"
import type { CatalogClip } from "@/shared/types/media.types"
import type {
  ColorGradeDto,
  TrailerClipSegmentDto,
} from "@/shared/types/trailer.types"
import {
  COLOR_GRADE_RANGES,
  MEDIA_ENDPOINTS,
  TRAILER_TRANSITIONS,
} from "../constants/trailer.constants"
import { roundTo } from "./math.utils"

export function buildColorGrade(rng: RngFn): ColorGradeDto {
  return {
    brightness: roundTo(randomFloat(rng, ...COLOR_GRADE_RANGES.brightness)),
    contrast: roundTo(randomFloat(rng, ...COLOR_GRADE_RANGES.contrast)),
    saturate: roundTo(randomFloat(rng, ...COLOR_GRADE_RANGES.saturate)),
    hueRotate: Math.round(randomFloat(rng, ...COLOR_GRADE_RANGES.hueRotate)),
    sepia: roundTo(randomFloat(rng, ...COLOR_GRADE_RANGES.sepia)),
    vignette: roundTo(randomFloat(rng, ...COLOR_GRADE_RANGES.vignette)),
    letterbox: roundTo(randomFloat(rng, ...COLOR_GRADE_RANGES.letterbox), 3),
  }
}

export function buildClipSegments(
  rng: RngFn,
  clips: readonly CatalogClip[],
  totalDurationSec: number,
): TrailerClipSegmentDto[] {
  const weights = clips.map(() => randomFloat(rng, 0.85, 1.25))
  const weightSum = weights.reduce((acc, weight) => acc + weight, 0)

  return clips.map((clip, index) => {
    const share = (weights[index] ?? 1) / weightSum
    const playDurationSec = roundTo(totalDurationSec * share)
    const playbackRate = roundTo(randomFloat(rng, 0.78, 1.32))
    const maxStart = Math.max(
      0,
      clip.duration - playDurationSec * playbackRate - 0.25,
    )

    return {
      clipId: clip.id,
      videoUrl: `${MEDIA_ENDPOINTS.VIDEO}?clipId=${clip.id}`,
      thumbnailUrl: `${MEDIA_ENDPOINTS.THUMBNAIL}?clipId=${clip.id}`,
      startTimeSec: roundTo(randomFloat(rng, 0, maxStart)),
      playDurationSec,
      playbackRate,
      zoomStart: roundTo(randomFloat(rng, 1.0, 1.14)),
      zoomEnd: roundTo(randomFloat(rng, 1.08, 1.24)),
      panX: roundTo(randomFloat(rng, -0.04, 0.04), 3),
      panY: roundTo(randomFloat(rng, -0.03, 0.03), 3),
      colorGrade: buildColorGrade(rng),
      transitionIn: index === 0 ? "fade" : pickOne(rng, TRAILER_TRANSITIONS),
      transitionDurationSec: roundTo(randomFloat(rng, 0.25, 0.5)),
    }
  })
}
