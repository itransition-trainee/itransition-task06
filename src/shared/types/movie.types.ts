import type { TrailerScriptDto } from "./trailer.types"

export interface ReviewDto {
  id: string
  author: string
  text: string
}

export interface MovieDto {
  id: string
  index: number
  title: string
  actors: string[]
  year: number
  genre: string
  likes: number
  reviews: ReviewDto[]
  trailer: TrailerScriptDto
}

export interface MoviesQueryDto {
  locale: string
  seed: string
  likes: number
  reviews: number
  page: number
  limit: number
}

export interface MoviesPageResponseDto {
  items: MovieDto[]
  page: number
  limit: number
  locale: string
  seed: string
  hasMore: boolean
}
