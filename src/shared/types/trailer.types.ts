export type TrailerTransition = "cut" | "fade" | "flash" | "zoom" | "wipe"

export type TitleAnimation =
  "fade-zoom" | "slide-up" | "glitch" | "tracking-in" | "slam"

export type TitleAlign = "center" | "left" | "right"

export type TitleFontFamily = "sans" | "serif" | "mono" | "display"

export type TitleCardKind = "intro" | "cast" | "title"

export type AudioMood =
  "action" | "sci-fi" | "dark" | "emotional" | "epic" | "upbeat"

export interface ColorGradeDto {
  brightness: number
  contrast: number
  saturate: number
  hueRotate: number
  sepia: number
  vignette: number
  letterbox: number
}

export interface TrailerClipSegmentDto {
  clipId: number
  videoUrl: string
  thumbnailUrl: string
  startTimeSec: number
  playDurationSec: number
  playbackRate: number
  zoomStart: number
  zoomEnd: number
  panX: number
  panY: number
  colorGrade: ColorGradeDto
  transitionIn: TrailerTransition
  transitionDurationSec: number
}

export interface TrailerTitleCardDto {
  id: string
  kind: TitleCardKind
  text: string
  subtext?: string
  startSec: number
  endSec: number
  animation: TitleAnimation
  align: TitleAlign
  fontFamily: TitleFontFamily
  accentColor: string
  letterSpacing: number
}

export interface TrailerAudioScriptDto {
  mood: AudioMood
  bpm: number
  rootFreq: number
  scale: number[]
  hitTimesSec: number[]
  riserStartSec: number
  riserEndSec: number
}

export interface TrailerFreezeFrameDto {
  clipIndex: number
  fontFamily: TitleFontFamily
  accentColor: string
  colorGrade: ColorGradeDto
}

export interface TrailerScriptDto {
  durationSec: number
  aspectRatio: "16:9"
  freezeFrame: TrailerFreezeFrameDto
  clips: TrailerClipSegmentDto[]
  titleCards: TrailerTitleCardDto[]
  audio: TrailerAudioScriptDto
}
