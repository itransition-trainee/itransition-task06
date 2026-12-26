import type { MovieRngTree } from "@/server/rng/types/rng.types"
import type { LocaleConfig } from "@/shared/types/locale.types"

export interface GeneratedMovieMeta {
  title: string
  actors: string[]
  year: number
  genre: string
}

export interface GenerateReviewsInput {
  locale: LocaleConfig
  meta: GeneratedMovieMeta
  reviewRate: number
  rngTree: MovieRngTree
}
