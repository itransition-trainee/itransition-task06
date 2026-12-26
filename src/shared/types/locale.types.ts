export interface LocaleOptionDto {
  code: string
  label: string
}

export interface LocaleConfig {
  code: string
  label: string
  fakerLocale: string
  genres: string[]
  title: {
    templates: string[]
    adjectives: string[]
    nouns: string[]
    places: string[]
    prefixes: string[]
    verbs: string[]
    suffixes: string[]
  }
  trailer: {
    introTaglines: string[]
    starringLabels: string[]
  }
  reviews: {
    openings: string[]
    middles: string[]
    closings: string[]
  }
}
