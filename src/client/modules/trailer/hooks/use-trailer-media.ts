"use client"

import { useCallback, useEffect, useRef } from "react"
import type {
  TrailerAudioScriptDto,
  TrailerClipSegmentDto,
} from "@/shared/types/trailer.types"
import type { VisualSource } from "../types/trailer.types"
import {
  disposeVisualSources,
  loadSegmentSources,
} from "../utils/media-loader.utils"
import { TrailerAudioEngine } from "../utils/trailer-audio.utils"

export function useTrailerMedia() {
  const sourcesRef = useRef<(VisualSource | null)[]>([])
  const audioRef = useRef<TrailerAudioEngine | null>(null)

  const cleanup = useCallback(() => {
    audioRef.current?.stop()
    disposeVisualSources(sourcesRef.current)
    sourcesRef.current = []
  }, [])

  const prepare = useCallback(
    async (
      clips: readonly TrailerClipSegmentDto[],
      isStale: () => boolean,
    ): Promise<(VisualSource | null)[] | null> => {
      cleanup()
      const loaded = await loadSegmentSources(clips)
      if (isStale()) {
        disposeVisualSources(loaded)
        return null
      }
      if (!loaded.some(Boolean)) {
        return null
      }
      sourcesRef.current = loaded
      return loaded
    },
    [cleanup],
  )

  const startAudio = useCallback(
    (audio: TrailerAudioScriptDto, durationSec: number) => {
      if (!audioRef.current) {
        audioRef.current = new TrailerAudioEngine()
      }
      audioRef.current.start(audio, durationSec)
    },
    [],
  )

  const syncPlayback = useCallback(
    (activeIndex: number, prevIndex: number | null) => {
      sourcesRef.current.forEach((source, index) => {
        if (!(source instanceof HTMLVideoElement)) return

        const shouldPlay = index === activeIndex || index === prevIndex
        if (shouldPlay && source.paused) {
          void source.play().catch(() => undefined)
        } else if (!shouldPlay && !source.paused) {
          source.pause()
        }
      })
    },
    [],
  )

  useEffect(() => cleanup, [cleanup])

  return {
    sourcesRef,
    cleanup,
    prepare,
    startAudio,
    syncPlayback,
  }
}
