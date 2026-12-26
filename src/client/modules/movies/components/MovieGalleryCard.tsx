"use client"

import {
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Group,
  Stack,
  Text,
} from "@mantine/core"
import { ChevronDown, ChevronUp } from "lucide-react"
import { useState } from "react"
import type { MovieDto } from "@/shared/types/movie.types"
import TrailerPlayer from "@/client/modules/trailer/components/TrailerPlayer"
import MovieFeedback from "./MovieFeedback"

interface IMovieGalleryCard {
  movie: MovieDto
}

export function MovieGalleryCard({ movie }: IMovieGalleryCard) {
  const [feedbackOpen, setFeedbackOpen] = useState(false)

  return (
    <Card
      withBorder
      padding="md"
      radius="sm"
      bg="white"
      style={{
        borderColor: "var(--border-subtle)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <Stack gap="sm" style={{ flex: 1 }}>
        <TrailerPlayer title={movie.title} trailer={movie.trailer} />

        <Group justify="space-between" align="center" gap="xs">
          <Group gap="xs" wrap="nowrap">
            <Text
              size="xs"
              c="dimmed"
              style={{ fontFamily: "var(--font-jetbrains-mono)" }}
            >
              #{movie.index}
            </Text>
            <Text
              size="xs"
              c="dimmed"
              style={{ fontFamily: "var(--font-jetbrains-mono)" }}
            >
              {movie.year}
            </Text>
          </Group>

          <Badge variant="outline" color="gray" radius="sm" size="sm" fw={500}>
            {movie.genre}
          </Badge>
        </Group>

        <Box>
          <Text size="sm" fw={600} lh={1.35}>
            {movie.title}
          </Text>
          <Text size="xs" c="dimmed" mt={4} lh={1.45}>
            {movie.actors.join(", ")}
          </Text>
        </Box>

        <Box mt="auto" pt="xs">
          <Button
            variant="default"
            size="xs"
            fullWidth
            justify="space-between"
            rightSection={
              feedbackOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />
            }
            onClick={() => setFeedbackOpen((prev) => !prev)}
          >
            Likes & reviews
          </Button>

          {feedbackOpen && (
            <Box mt="sm">
              <Divider color="var(--border-subtle)" mb="sm" />
              <MovieFeedback likes={movie.likes} reviews={movie.reviews} />
            </Box>
          )}
        </Box>
      </Stack>
    </Card>
  )
}
