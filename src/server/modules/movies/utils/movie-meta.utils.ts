import "server-only"
import type { Faker } from "@faker-js/faker"
import type { RngFn } from "@/server/rng/types/rng.types"
import { pickOne, randomInt } from "@/server/rng/utils/rng.utils"
import type { LocaleConfig } from "@/shared/types/locale.types"
import { MOVIE_GENERATION } from "../constants/movies.constants"
import type { GeneratedMovieMeta } from "../types/movies.types"
import { interpolateTemplate } from "./template.utils"

export function generatePersonName(faker: Faker, rng: RngFn): string {
  const sex = rng() < 0.5 ? "male" : "female"
  return `${faker.person.firstName(sex)} ${faker.person.lastName(sex)}`
}

export function generateMovieMeta(
  locale: LocaleConfig,
  faker: Faker,
  rng: RngFn,
): GeneratedMovieMeta {
  const genre = pickOne(rng, locale.genres)
  const titleTemplate = pickOne(rng, locale.title.templates)

  const title = interpolateTemplate(titleTemplate, {
    adj: pickOne(rng, locale.title.adjectives),
    noun: pickOne(rng, locale.title.nouns),
    place: pickOne(rng, locale.title.places),
    prefix: pickOne(rng, locale.title.prefixes),
    verb: pickOne(rng, locale.title.verbs),
    suffix: pickOne(rng, locale.title.suffixes),
  })

  const year = randomInt(
    rng,
    MOVIE_GENERATION.MIN_YEAR,
    MOVIE_GENERATION.MAX_YEAR,
  )

  const actorsCount = randomInt(
    rng,
    MOVIE_GENERATION.MIN_ACTORS,
    MOVIE_GENERATION.MAX_ACTORS,
  )

  const actors = Array.from({ length: actorsCount }, () =>
    generatePersonName(faker, rng),
  )

  return { title, actors, year, genre }
}
