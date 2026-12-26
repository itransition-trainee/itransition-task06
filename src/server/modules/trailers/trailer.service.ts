import "server-only"
import type { RngFn } from "@/server/rng/types/rng.types"
import { pickOne, pickUnique, randomFloat } from "@/server/rng/utils/rng.utils"
import type {
  TrailerClipSegmentDto,
  TrailerFreezeFrameDto,
  TrailerScriptDto,
  TrailerTitleCardDto,
} from "@/shared/types/trailer.types"
import {
  ACCENT_COLORS,
  AUDIO_MOODS,
  TITLE_FONT_FAMILIES,
  TRAILER_ASPECT_RATIO,
  TRAILER_CLIP_COUNT,
  TRAILER_MAX_DURATION_SEC,
  TRAILER_MIN_DURATION_SEC,
} from "./constants/trailer.constants"
import type { GenerateTrailerInput } from "./types/trailer.types"
import { buildAudioScript } from "./utils/audio-script.utils"
import { buildClipSegments, buildColorGrade } from "./utils/clip-segment.utils"
import { roundTo } from "./utils/math.utils"
import { buildTitleCards } from "./utils/title-card.utils"

export class TrailerService {
  public generate(input: GenerateTrailerInput): TrailerScriptDto {
    const { rng, locale, title, actors, candidateClips } = input
    const mood = pickOne(rng, AUDIO_MOODS)
    const durationSec = roundTo(
      randomFloat(rng, TRAILER_MIN_DURATION_SEC, TRAILER_MAX_DURATION_SEC),
      1,
    )

    const selectedClips = pickUnique(rng, candidateClips, TRAILER_CLIP_COUNT)
    const clips = buildClipSegments(rng, selectedClips, durationSec)
    const titleCards = buildTitleCards({
      rng,
      locale,
      title,
      actors,
      totalDurationSec: durationSec,
    })
    const audio = buildAudioScript(rng, mood, clips, titleCards)
    const freezeFrame = this.buildFreezeFrame(rng, clips, titleCards)

    return {
      durationSec,
      aspectRatio: TRAILER_ASPECT_RATIO,
      freezeFrame,
      clips,
      titleCards,
      audio,
    }
  }

  private buildFreezeFrame(
    rng: RngFn,
    clips: readonly TrailerClipSegmentDto[],
    titleCards: readonly TrailerTitleCardDto[],
  ): TrailerFreezeFrameDto {
    const clipIndex = clips.length > 0 ? Math.floor(rng() * clips.length) : 0
    const segment = clips[clipIndex] ?? clips[0]
    const mainTitle = titleCards.find((card) => card.kind === "title")

    return {
      clipIndex,
      fontFamily: mainTitle?.fontFamily ?? pickOne(rng, TITLE_FONT_FAMILIES),
      accentColor: mainTitle?.accentColor ?? pickOne(rng, ACCENT_COLORS),
      colorGrade: segment?.colorGrade ?? buildColorGrade(rng),
    }
  }
}

export const trailerService = new TrailerService()
