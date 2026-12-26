import type { LocaleOptionDto } from "@/shared/types/locale.types"
import type { MoviesQueryDto } from "@/shared/types/movie.types"
import type { VIEW_MODES } from "../constants/movies.constants"

export type ViewMode = (typeof VIEW_MODES)[keyof typeof VIEW_MODES]

export interface LocalesResponseDto {
  locales: LocaleOptionDto[]
}

export interface MovieFiltersState {
  locale: string
  seed: string
  likes: number
  reviews: number
}

export type MoviesInfiniteParams = Omit<MoviesQueryDto, "page">
