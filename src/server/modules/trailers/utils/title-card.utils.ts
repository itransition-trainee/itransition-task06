import "server-only"
import { pickOne, randomFloat } from "@/server/rng/utils/rng.utils"
import type { TrailerTitleCardDto } from "@/shared/types/trailer.types"
import {
  ACCENT_COLORS,
  TITLE_ALIGNS,
  TITLE_ANIMATIONS,
  TITLE_FONT_FAMILIES,
  TITLE_TIMING_RATIOS,
} from "../constants/trailer.constants"
import type { BuildTitleCardsInput } from "../types/trailer.types"
import { roundTo } from "./math.utils"

export function buildTitleCards(
  input: BuildTitleCardsInput,
): TrailerTitleCardDto[] {
  const { rng, locale, title, actors, totalDurationSec } = input
  const fontFamily = pickOne(rng, TITLE_FONT_FAMILIES)
  const accentColor = pickOne(rng, ACCENT_COLORS)
  const leadActor = actors[0] ?? ""

  return [
    {
      id: "intro",
      kind: "intro",
      text: pickOne(rng, locale.trailer.introTaglines),
      startSec: TITLE_TIMING_RATIOS.INTRO_START_SEC,
      endSec: roundTo(totalDurationSec * TITLE_TIMING_RATIOS.INTRO_END),
      animation: pickOne(rng, TITLE_ANIMATIONS),
      align: pickOne(rng, TITLE_ALIGNS),
      fontFamily,
      accentColor,
      letterSpacing: roundTo(randomFloat(rng, 0.14, 0.3)),
    },
    {
      id: "cast",
      kind: "cast",
      subtext: pickOne(rng, locale.trailer.starringLabels),
      text: leadActor.toUpperCase(),
      startSec: roundTo(totalDurationSec * TITLE_TIMING_RATIOS.CAST_START),
      endSec: roundTo(totalDurationSec * TITLE_TIMING_RATIOS.CAST_END),
      animation: pickOne(rng, TITLE_ANIMATIONS),
      align: pickOne(rng, TITLE_ALIGNS),
      fontFamily,
      accentColor,
      letterSpacing: roundTo(randomFloat(rng, 0.08, 0.2)),
    },
    {
      id: "title",
      kind: "title",
      text: title.toUpperCase(),
      startSec: roundTo(totalDurationSec * TITLE_TIMING_RATIOS.TITLE_START),
      endSec: roundTo(totalDurationSec * TITLE_TIMING_RATIOS.TITLE_END),
      animation: pickOne(rng, TITLE_ANIMATIONS),
      align: "center",
      fontFamily,
      accentColor,
      letterSpacing: roundTo(randomFloat(rng, 0.06, 0.18)),
    },
  ]
}
