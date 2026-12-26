import "server-only"

export const MOVIE_GENERATION = {
  MIN_YEAR: 1978,
  MAX_YEAR: 2026,
  MIN_ACTORS: 2,
  MAX_ACTORS: 4,
  MOVIE_ID_SEED_LENGTH: 16,
  REVIEW_ID_SEED_LENGTH: 12,
} as const
