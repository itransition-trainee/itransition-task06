"use client"

import { Divider, Group, Paper, Stack, Text } from "@mantine/core"
import { MessageSquare, ThumbsUp } from "lucide-react"
import type { ReviewDto } from "@/shared/types/movie.types"

interface IMovieFeedback {
  likes: number
  reviews: ReviewDto[]
}

export default function MovieFeedback({ likes, reviews }: IMovieFeedback) {
  return (
    <Stack gap="xs">
      <Group gap="md">
        <Group gap={6} wrap="nowrap">
          <ThumbsUp size={14} color="var(--text-muted)" />
          <Text size="sm" fw={500}>
            {likes} likes
          </Text>
        </Group>

        <Group gap={6} wrap="nowrap">
          <MessageSquare size={14} color="var(--text-muted)" />
          <Text size="sm" c="dimmed">
            {reviews.length} reviews
          </Text>
        </Group>
      </Group>

      <Divider color="var(--border-subtle)" />

      {reviews.length === 0 ? (
        <Text size="sm" c="dimmed">
          No reviews yet.
        </Text>
      ) : (
        <Stack gap="xs">
          {reviews.map((review) => (
            <Paper
              key={review.id}
              withBorder
              p="xs"
              bg="var(--surface-page)"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <Text size="xs" fw={600} mb={2}>
                {review.author}
              </Text>
              <Text size="sm" c="var(--text-primary)" lh={1.45}>
                {review.text}
              </Text>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  )
}
