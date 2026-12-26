import "server-only"
import { createSeededFaker } from "@/server/locales/utils/faker.utils"
import {
  createFakerSeedVector,
  pickOne,
  sampleFractionalCount,
} from "@/server/rng/utils/rng.utils"
import type { ReviewDto } from "@/shared/types/movie.types"
import { MOVIE_GENERATION } from "../constants/movies.constants"
import type { GenerateReviewsInput } from "../types/movies.types"
import { generatePersonName } from "./movie-meta.utils"
import { interpolateTemplate } from "./template.utils"

export function generateMovieReviews(input: GenerateReviewsInput): ReviewDto[] {
  const count = sampleFractionalCount(
    input.reviewRate,
    input.rngTree.reviewsRng,
  )

  return Array.from({ length: count }, (_, index) =>
    buildSingleReview(input, index),
  )
}

function buildSingleReview(
  input: GenerateReviewsInput,
  reviewIndex: number,
): ReviewDto {
  const { locale, meta, rngTree } = input
  const itemRng = rngTree.createReviewRng(reviewIndex)
  const faker = createSeededFaker(
    locale.fakerLocale,
    createFakerSeedVector(itemRng),
  )

  const vars = {
    title: meta.title,
    genre: meta.genre.toLowerCase(),
    actor: pickOne(itemRng, meta.actors),
    year: meta.year,
  }

  const text = [
    interpolateTemplate(pickOne(itemRng, locale.reviews.openings), vars),
    interpolateTemplate(pickOne(itemRng, locale.reviews.middles), vars),
    interpolateTemplate(pickOne(itemRng, locale.reviews.closings), vars),
  ].join(" ")

  return {
    id: `${rngTree.movieSeed.slice(0, MOVIE_GENERATION.REVIEW_ID_SEED_LENGTH)}-r${reviewIndex + 1}`,
    author: generatePersonName(faker, itemRng),
    text,
  }
}
