"use client"

import { AspectRatio, Box, Button, Loader } from "@mantine/core"
import { Play, Square } from "lucide-react"
import { useRef } from "react"
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "../constants/trailer.constants"
import { useTrailerPlayback } from "../hooks/use-trailer-playback"
import type { TrailerPlayerProps } from "../types/trailer.types"

export default function TrailerPlayer({ title, trailer }: TrailerPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { status, play, stop } = useTrailerPlayback({
    canvasRef,
    title,
    trailer,
  })

  const handleCanvasClick = () => {
    if (status === "playing") {
      stop()
    } else if (status === "idle" || status === "error") {
      void play()
    }
  }

  return (
    <Box
      pos="relative"
      w="100%"
      bg="#09090b"
      style={{
        aspectRatio: "16 / 9",
        border: "1px solid var(--border-subtle)",
        borderRadius: 4,
        overflow: "hidden",
      }}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onClick={handleCanvasClick}
        style={{
          width: "100%",
          height: "100%",
          display: "block",
          cursor: status === "loading" ? "wait" : "pointer",
        }}
      />

      {status === "loading" && (
        <Box
          pos="absolute"
          bottom={12}
          right={12}
          style={{ pointerEvents: "none" }}
        >
          <Loader size="xs" color="white" />
        </Box>
      )}

      {(status === "idle" || status === "error") && (
        <Button
          pos="absolute"
          bottom={12}
          right={12}
          size="xs"
          variant="white"
          color="dark"
          leftSection={<Play size={12} />}
          onClick={() => void play()}
        >
          Play
        </Button>
      )}

      {status === "playing" && (
        <Button
          pos="absolute"
          bottom={12}
          right={12}
          size="xs"
          variant="white"
          color="dark"
          leftSection={<Square size={11} />}
          onClick={stop}
        >
          Stop
        </Button>
      )}
    </Box>
  )
}
