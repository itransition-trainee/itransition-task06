export const VIEW_MODES = {
  TABLE: "table",
  GALLERY: "gallery",
} as const

export const MOVIES_QUERY_KEYS = {
  locales: ["locales"] as const,
  page: ["movies", "page"] as const,
  infinite: ["movies", "infinite"] as const,
} as const

export const SEED_DEBOUNCE_MS = 250
export const INITIAL_PAGE = 1
export const TABLE_PAGE_SIZE = 20
export const GALLERY_PAGE_SIZE = 12
export const GALLERY_SKELETON_COUNT = 6
export const RATE_STEP = 0.1
export const RATE_DECIMAL_SCALE = 1

export const DEFAULT_FILTERS = {
  locale: "",
  seed: "4829173651048291",
  likes: 3.5,
  reviews: 2.0,
} as const
