import "server-only"
import { z } from "zod"

const nonEmptyStringArray = z.array(z.string().min(1)).min(1)

export const localeFileSchema = z.object({
  code: z.string().min(2),
  label: z.string().min(1),
  fakerLocale: z.string().min(2),
  genres: nonEmptyStringArray,
  title: z.object({
    templates: nonEmptyStringArray,
    adjectives: nonEmptyStringArray,
    nouns: nonEmptyStringArray,
    places: nonEmptyStringArray,
    prefixes: nonEmptyStringArray,
    verbs: nonEmptyStringArray,
    suffixes: nonEmptyStringArray,
  }),
  trailer: z.object({
    introTaglines: nonEmptyStringArray,
    starringLabels: nonEmptyStringArray,
  }),
  reviews: z.object({
    openings: nonEmptyStringArray,
    middles: nonEmptyStringArray,
    closings: nonEmptyStringArray,
  }),
})
