import type { RngFn } from "@/server/rng/types/rng.types"
import type { LocaleConfig } from "@/shared/types/locale.types"
import type { CatalogClip } from "@/shared/types/media.types"

export interface AudioMoodPreset {
  bpmRange: readonly [number, number]
  rootFreqs: readonly number[]
  scale: readonly number[]
}

export interface BuildTitleCardsInput {
  rng: RngFn
  locale: LocaleConfig
  title: string
  actors: readonly string[]
  totalDurationSec: number
}

export interface GenerateTrailerInput {
  rng: RngFn
  locale: LocaleConfig
  title: string
  actors: readonly string[]
  candidateClips: readonly CatalogClip[]
}
