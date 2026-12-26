import type { MovieRngTree } from "./types/rng.types"
import { createRng, deriveSeed } from "./utils/rng.utils"

export class RngService {
  public createMovieTree(
    masterSeed: string,
    locale: string,
    movieIndex: number,
  ): MovieRngTree {
    const movieSeed = deriveSeed("task06", locale, masterSeed, movieIndex)
    const reviewsSeed = deriveSeed(movieSeed, "reviews")

    return {
      movieSeed,
      metaRng: createRng(deriveSeed(movieSeed, "meta")),
      trailerRng: createRng(deriveSeed(movieSeed, "trailer")),
      likesRng: createRng(deriveSeed(movieSeed, "likes")),
      reviewsRng: createRng(reviewsSeed),
      createReviewRng: (reviewIndex: number) =>
        createRng(deriveSeed(reviewsSeed, "item", reviewIndex)),
    }
  }
}

export const rngService = new RngService()
