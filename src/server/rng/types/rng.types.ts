export type RngFn = () => number

export interface MovieRngTree {
  movieSeed: string
  metaRng: RngFn
  trailerRng: RngFn
  likesRng: RngFn
  reviewsRng: RngFn
  createReviewRng: (reviewIndex: number) => RngFn
}
