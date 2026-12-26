import { z } from "zod"
import { MOVIE_LIMITS } from "../constants/movies.constants"

export const moviesQuerySchema = z.object({
  locale: z.string().trim().min(2, "Locale is required").max(20),
  seed: z
    .string()
    .trim()
    .min(1, "Seed is required")
    .max(MOVIE_LIMITS.MAX_SEED_LENGTH, "Seed is too long"),
  likes: z.coerce
    .number()
    .finite()
    .min(MOVIE_LIMITS.MIN_RATE)
    .max(MOVIE_LIMITS.MAX_RATE),
  reviews: z.coerce
    .number()
    .finite()
    .min(MOVIE_LIMITS.MIN_RATE)
    .max(MOVIE_LIMITS.MAX_RATE),
  page: z.coerce.number().int().min(MOVIE_LIMITS.MIN_PAGE).default(1),
  limit: z.coerce
    .number()
    .int()
    .min(MOVIE_LIMITS.MIN_LIMIT)
    .max(MOVIE_LIMITS.MAX_LIMIT)
    .default(MOVIE_LIMITS.DEFAULT_TABLE_LIMIT),
})

export type MoviesQueryInput = z.infer<typeof moviesQuerySchema>
