"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { RefObject } from "react"
import type { TrailerScriptDto } from "@/shared/types/trailer.types"
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "../constants/trailer.constants"
import type { TrailerPlaybackStatus } from "../types/trailer.types"
import { renderSegmentFrame } from "../utils/canvas-frame.utils"
import { drawActiveTitleCards } from "../utils/canvas-titles.utils"
import {
  buildSegmentWindows,
  resolveActiveSegment,
} from "../utils/timeline.utils"
import { useFreezeFrame } from "./use-freeze-frame"
import { useTrailerMedia } from "./use-trailer-media"

interface UseTrailerPlaybackOptions {
  canvasRef: RefObject<HTMLCanvasElement | null>
  title: string
  trailer: TrailerScriptDto
}

export function useTrailerPlayback({
  canvasRef,
  title,
  trailer,
}: UseTrailerPlaybackOptions) {
  const [status, setStatus] = useState<TrailerPlaybackStatus>("idle")

  const windows = useMemo(
    () => buildSegmentWindows(trailer.clips),
    [trailer.clips],
  )
  const totalDurationSec = useMemo(() => {
    const last = windows[windows.length - 1]
    return last ? last.endSec : trailer.durationSec
  }, [windows, trailer.durationSec])

  const rafRef = useRef<number | null>(null)
  const sessionRef = useRef(0)

  const { paintFreezeFrame } = useFreezeFrame({ canvasRef, title, trailer })
  const media = useTrailerMedia()

  const cancelLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    sessionRef.current += 1
    cancelLoop()
    media.cleanup()
    setStatus("idle")
    paintFreezeFrame()
  }, [cancelLoop, media, paintFreezeFrame])

  useEffect(() => {
    return () => {
      sessionRef.current += 1
      cancelLoop()
    }
  }, [cancelLoop, trailer])

  const play = useCallback(async () => {
    if (status === "loading" || status === "playing") return

    const sessionId = sessionRef.current + 1
    sessionRef.current = sessionId
    cancelLoop()
    setStatus("loading")

    const sources = await media.prepare(
      trailer.clips,
      () => sessionRef.current !== sessionId,
    )
    if (sessionRef.current !== sessionId) return

    if (!sources) {
      setStatus("error")
      paintFreezeFrame()
      return
    }

    media.startAudio(trailer.audio, totalDurationSec)
    setStatus("playing")
    const startedAt = performance.now()

    const renderLoop = (now: number) => {
      if (sessionRef.current !== sessionId) return

      const elapsedSec = (now - startedAt) / 1000
      if (elapsedSec >= totalDurationSec) {
        stop()
        return
      }

      const activeState = resolveActiveSegment(windows, elapsedSec)
      const ctx = canvasRef.current?.getContext("2d")

      if (ctx && activeState) {
        const keepPrev = activeState.transitionProgress < 1
        media.syncPlayback(
          activeState.current.index,
          keepPrev && activeState.previous ? activeState.previous.index : null,
        )
        renderSegmentFrame(
          ctx,
          CANVAS_WIDTH,
          CANVAS_HEIGHT,
          activeState,
          media.sourcesRef.current,
        )
        drawActiveTitleCards(
          ctx,
          CANVAS_WIDTH,
          CANVAS_HEIGHT,
          trailer.titleCards,
          elapsedSec,
        )
      }

      rafRef.current = requestAnimationFrame(renderLoop)
    }

    rafRef.current = requestAnimationFrame(renderLoop)
  }, [
    cancelLoop,
    canvasRef,
    media,
    paintFreezeFrame,
    status,
    stop,
    totalDurationSec,
    trailer.audio,
    trailer.clips,
    trailer.titleCards,
    windows,
  ])

  return { status, play, stop }
}
