import "server-only"
import {
  localesService,
  type LocalesService,
} from "@/server/locales/locales.service"
import { createSeededFaker } from "@/server/locales/utils/faker.utils"
import {
  mediaService,
  type MediaService,
} from "@/server/modules/media/media.service"
import {
  trailerService,
  type TrailerService,
} from "@/server/modules/trailers/trailer.service"
import { rngService, type RngService } from "@/server/rng/rng.service"
import {
  createFakerSeedVector,
  sampleFractionalCount,
} from "@/server/rng/utils/rng.utils"
import type { LocaleConfig } from "@/shared/types/locale.types"
import type { CatalogClip } from "@/shared/types/media.types"
import type {
  MovieDto,
  MoviesPageResponseDto,
  MoviesQueryDto,
} from "@/shared/types/movie.types"
import { MOVIE_GENERATION } from "./constants/movies.constants"
import { generateMovieMeta } from "./utils/movie-meta.utils"
import { generateMovieReviews } from "./utils/movie-review.utils"

export class MoviesService {
  public constructor(
    private readonly locales: LocalesService,
    private readonly media: MediaService,
    private readonly trailers: TrailerService,
    private readonly rng: RngService,
  ) {}

  public async getMoviesPage(
    query: MoviesQueryDto,
  ): Promise<MoviesPageResponseDto> {
    const [locale, allClips] = await Promise.all([
      this.locales.getLocale(query.locale),
      this.media.getAllClips(),
    ])

    const startIndex = (query.page - 1) * query.limit + 1
    const items = Array.from({ length: query.limit }, (_, offset) =>
      this.buildMovie(query, locale, allClips, startIndex + offset),
    )

    return {
      items,
      page: query.page,
      limit: query.limit,
      locale: locale.code,
      seed: query.seed,
      hasMore: true,
    }
  }

  private buildMovie(
    query: MoviesQueryDto,
    locale: LocaleConfig,
    allClips: readonly CatalogClip[],
    index: number,
  ): MovieDto {
    const rngTree = this.rng.createMovieTree(query.seed, locale.code, index)

    const metaFaker = createSeededFaker(
      locale.fakerLocale,
      createFakerSeedVector(rngTree.metaRng),
    )
    const meta = generateMovieMeta(locale, metaFaker, rngTree.metaRng)
    const likes = sampleFractionalCount(query.likes, rngTree.likesRng)
    const reviews = generateMovieReviews({
      locale,
      meta,
      reviewRate: query.reviews,
      rngTree,
    })

    const trailer = this.trailers.generate({
      rng: rngTree.trailerRng,
      locale,
      title: meta.title,
      actors: meta.actors,
      candidateClips: allClips,
    })

    return {
      id: `${rngTree.movieSeed.slice(0, MOVIE_GENERATION.MOVIE_ID_SEED_LENGTH)}-${index}`,
      index,
      title: meta.title,
      actors: meta.actors,
      year: meta.year,
      genre: meta.genre,
      likes,
      reviews,
      trailer,
    }
  }
}

export const moviesService = new MoviesService(
  localesService,
  mediaService,
  trailerService,
  rngService,
)
