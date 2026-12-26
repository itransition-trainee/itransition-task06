import type {
  ColorGradeDto,
  TrailerClipSegmentDto,
  TrailerScriptDto,
} from "@/shared/types/trailer.types"

export type TrailerPlaybackStatus = "idle" | "loading" | "playing" | "error"

export type VisualSource = HTMLVideoElement | HTMLImageElement

export interface TrailerPlayerProps {
  title: string
  trailer: TrailerScriptDto
}

export interface SegmentWindow {
  index: number
  segment: TrailerClipSegmentDto
  startSec: number
  endSec: number
}

export interface ActiveSegmentState {
  current: SegmentWindow
  previous: SegmentWindow | null
  localTimeSec: number
  localProgress: number
  transitionProgress: number
}

export interface FrameTransformOptions {
  zoom: number
  panX: number
  panY: number
  colorGrade: ColorGradeDto
  alpha?: number
}
