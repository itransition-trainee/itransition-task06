"use client"

import { Badge, Grid, Table, Text } from "@mantine/core"
import { ChevronDown, ChevronRight } from "lucide-react"
import type { MovieDto } from "@/shared/types/movie.types"
import TrailerPlayer from "@/client/modules/trailer/components/TrailerPlayer"
import MovieFeedback from "./MovieFeedback"

const TABLE_COLUMNS_COUNT = 6

interface IMovieTableRow {
  movie: MovieDto
  expanded: boolean
  onToggle: (movieId: string) => void
}

export default function MovieTableRow({
  movie,
  expanded,
  onToggle,
}: IMovieTableRow) {
  return (
    <>
      <Table.Tr
        onClick={() => onToggle(movie.id)}
        style={{
          cursor: "pointer",
          backgroundColor: expanded ? "var(--surface-page)" : undefined,
        }}
      >
        <Table.Td w={36}>
          {expanded ? (
            <ChevronDown size={15} color="var(--text-muted)" />
          ) : (
            <ChevronRight size={15} color="var(--text-muted)" />
          )}
        </Table.Td>

        <Table.Td w={64}>
          <Text
            size="sm"
            c="dimmed"
            style={{ fontFamily: "var(--font-jetbrains-mono)" }}
          >
            {movie.index}
          </Text>
        </Table.Td>

        <Table.Td>
          <Text size="sm" fw={600}>
            {movie.title}
          </Text>
        </Table.Td>

        <Table.Td>
          <Text size="sm" c="dimmed">
            {movie.actors.join(", ")}
          </Text>
        </Table.Td>

        <Table.Td w={80}>
          <Text size="sm" style={{ fontFamily: "var(--font-jetbrains-mono)" }}>
            {movie.year}
          </Text>
        </Table.Td>

        <Table.Td w={150}>
          <Badge variant="outline" color="gray" radius="sm" fw={500}>
            {movie.genre}
          </Badge>
        </Table.Td>
      </Table.Tr>

      {expanded && (
        <Table.Tr bg="var(--surface-page)">
          <Table.Td colSpan={TABLE_COLUMNS_COUNT} p="md">
            <Grid gap="lg" align="flex-start">
              <Grid.Col span={{ base: 12, md: 5 }}>
                <TrailerPlayer title={movie.title} trailer={movie.trailer} />
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 7 }}>
                <MovieFeedback likes={movie.likes} reviews={movie.reviews} />
              </Grid.Col>
            </Grid>
          </Table.Td>
        </Table.Tr>
      )}
    </>
  )
}
