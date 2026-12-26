import "server-only"
import { pickOne, randomInt } from "@/server/rng/utils/rng.utils"
import type { RngFn } from "@/server/rng/types/rng.types"
import type {
  AudioMood,
  TrailerAudioScriptDto,
  TrailerClipSegmentDto,
  TrailerTitleCardDto,
} from "@/shared/types/trailer.types"
import { roundTo } from "./math.utils"
import {
  AUDIO_TIMING,
  MOOD_AUDIO_PRESETS,
  TITLE_TIMING_RATIOS,
} from "../constants/trailer.constants"

export function buildAudioScript(
  rng: RngFn,
  mood: AudioMood,
  segments: readonly TrailerClipSegmentDto[],
  titleCards: readonly TrailerTitleCardDto[],
): TrailerAudioScriptDto {
  const preset = MOOD_AUDIO_PRESETS[mood]
  const bpm = randomInt(rng, preset.bpmRange[0], preset.bpmRange[1])
  const rootFreq = pickOne(rng, preset.rootFreqs)

  const segmentCutTimes = collectSegmentStartTimes(segments)
  const totalDuration = segments.reduce(
    (sum, segment) => sum + segment.playDurationSec,
    0,
  )

  const mainTitle = titleCards.find((card) => card.kind === "title")
  const titleStart =
    mainTitle?.startSec ?? totalDuration * TITLE_TIMING_RATIOS.TITLE_START

  const hitTimesSec = Array.from(
    new Set([
      AUDIO_TIMING.OPENING_HIT_SEC,
      ...segmentCutTimes,
      roundTo(titleStart),
    ]),
  ).sort((a, b) => a - b)

  const riserStartSec = roundTo(
    Math.max(
      AUDIO_TIMING.MIN_RISER_START_SEC,
      titleStart - AUDIO_TIMING.RISER_LEAD_SEC,
    ),
  )

  return {
    mood,
    bpm,
    rootFreq,
    scale: [...preset.scale],
    hitTimesSec,
    riserStartSec,
    riserEndSec: roundTo(titleStart),
  }
}

function collectSegmentStartTimes(
  segments: readonly TrailerClipSegmentDto[],
): number[] {
  const times: number[] = []
  let cursor = 0

  for (const segment of segments) {
    if (cursor > AUDIO_TIMING.MIN_SEGMENT_HIT_SEC) {
      times.push(roundTo(cursor))
    }
    cursor += segment.playDurationSec
  }

  return times
}
