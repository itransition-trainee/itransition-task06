import "server-only"
import type {
  AudioMood,
  TitleAlign,
  TitleAnimation,
  TitleFontFamily,
  TrailerTransition,
} from "@/shared/types/trailer.types"
import type { AudioMoodPreset } from "../types/trailer.types"

export const TRAILER_CLIP_COUNT = 3
export const TRAILER_MIN_DURATION_SEC = 7.6
export const TRAILER_MAX_DURATION_SEC = 9.2
export const TRAILER_ASPECT_RATIO = "16:9" as const

export const MEDIA_ENDPOINTS = {
  VIDEO: "/api/media/video",
  THUMBNAIL: "/api/media/thumbnail",
} as const

export const TITLE_TIMING_RATIOS = {
  INTRO_START_SEC: 0.25,
  INTRO_END: 0.26,
  CAST_START: 0.3,
  CAST_END: 0.56,
  TITLE_START: 0.6,
  TITLE_END: 0.95,
} as const

export const AUDIO_TIMING = {
  OPENING_HIT_SEC: 0.05,
  MIN_SEGMENT_HIT_SEC: 0.2,
  RISER_LEAD_SEC: 1.8,
  MIN_RISER_START_SEC: 0.5,
} as const

export const COLOR_GRADE_RANGES = {
  brightness: [0.88, 1.14] as const,
  contrast: [1.06, 1.28] as const,
  saturate: [0.7, 1.35] as const,
  hueRotate: [-18, 18] as const,
  sepia: [0, 0.2] as const,
  vignette: [0.28, 0.62] as const,
  letterbox: [0.08, 0.11] as const,
}

export const ACCENT_COLORS: readonly string[] = [
  "#f59e0b",
  "#ef4444",
  "#22d3ee",
  "#38bdf8",
  "#e2e8f0",
  "#facc15",
  "#fb7185",
  "#a78bfa",
  "#34d399",
]

export const AUDIO_MOODS: readonly AudioMood[] = [
  "action",
  "sci-fi",
  "dark",
  "emotional",
  "epic",
  "upbeat",
]

export const TRAILER_TRANSITIONS: readonly TrailerTransition[] = [
  "cut",
  "fade",
  "flash",
  "zoom",
  "wipe",
]

export const TITLE_ANIMATIONS: readonly TitleAnimation[] = [
  "fade-zoom",
  "slide-up",
  "glitch",
  "tracking-in",
  "slam",
]

export const TITLE_ALIGNS: readonly TitleAlign[] = ["center", "left", "right"]

export const TITLE_FONT_FAMILIES: readonly TitleFontFamily[] = [
  "sans",
  "serif",
  "mono",
  "display",
]

export const MOOD_AUDIO_PRESETS: Readonly<Record<AudioMood, AudioMoodPreset>> =
  {
    action: {
      bpmRange: [118, 136],
      rootFreqs: [55, 65.41, 73.42, 82.41],
      scale: [0, 3, 5, 7, 10],
    },
    "sci-fi": {
      bpmRange: [96, 118],
      rootFreqs: [55, 61.74, 73.42, 92.5],
      scale: [0, 2, 3, 6, 7, 10],
    },
    dark: {
      bpmRange: [72, 92],
      rootFreqs: [49, 55, 61.74, 65.41],
      scale: [0, 1, 3, 5, 7, 8],
    },
    emotional: {
      bpmRange: [74, 94],
      rootFreqs: [65.41, 73.42, 87.31, 98],
      scale: [0, 2, 4, 7, 9],
    },
    epic: {
      bpmRange: [92, 112],
      rootFreqs: [55, 65.41, 73.42, 87.31],
      scale: [0, 2, 3, 5, 7, 8, 10],
    },
    upbeat: {
      bpmRange: [112, 128],
      rootFreqs: [82.41, 87.31, 98, 110],
      scale: [0, 2, 4, 7, 9, 12],
    },
  }
