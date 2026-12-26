"use client"

import { useCallback, useEffect, useRef } from "react"
import type { RefObject } from "react"
import type { TrailerScriptDto } from "@/shared/types/trailer.types"
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "../constants/trailer.constants"
import {
  drawCinematicOverlay,
  drawCoverSource,
} from "../utils/canvas-frame.utils"
import { drawFreezeFrameTitle } from "../utils/canvas-titles.utils"
import { loadImage } from "../utils/media-loader.utils"

interface UseFreezeFrameOptions {
  canvasRef: RefObject<HTMLCanvasElement | null>
  title: string
  trailer: TrailerScriptDto
}

export function useFreezeFrame({
  canvasRef,
  title,
  trailer,
}: UseFreezeFrameOptions) {
  const imageRef = useRef<HTMLImageElement | null>(null)

  const paint = useCallback(
    (image: HTMLImageElement | null = imageRef.current) => {
      const ctx = canvasRef.current?.getContext("2d")
      if (!ctx) return

      ctx.fillStyle = "#09090b"
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      if (image) {
        drawCoverSource(ctx, image, CANVAS_WIDTH, CANVAS_HEIGHT, {
          zoom: 1.04,
          panX: 0,
          panY: 0,
          colorGrade: trailer.freezeFrame.colorGrade,
        })
      }

      drawCinematicOverlay(
        ctx,
        CANVAS_WIDTH,
        CANVAS_HEIGHT,
        trailer.freezeFrame.colorGrade,
      )
      drawFreezeFrameTitle(
        ctx,
        CANVAS_WIDTH,
        CANVAS_HEIGHT,
        title,
        trailer.freezeFrame.fontFamily,
        trailer.freezeFrame.accentColor,
      )
    },
    [canvasRef, title, trailer.freezeFrame],
  )

  useEffect(() => {
    let active = true
    imageRef.current = null
    paint(null)

    const freezeSegment =
      trailer.clips[trailer.freezeFrame.clipIndex] ?? trailer.clips[0]
    if (!freezeSegment) return undefined

    void loadImage(freezeSegment.thumbnailUrl)
      .then((img) => {
        if (!active) return
        imageRef.current = img
        paint(img)
      })
      .catch(() => undefined)

    return () => {
      active = false
    }
  }, [paint, trailer])

  return { paintFreezeFrame: paint }
}
