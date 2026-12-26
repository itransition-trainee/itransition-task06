"use client"

import {
  Alert,
  Button,
  Group,
  Paper,
  Skeleton,
  Stack,
  Table,
  Text,
} from "@mantine/core"
import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { MovieDto } from "@/shared/types/movie.types"
import { INITIAL_PAGE } from "../constants/movies.constants"
import MovieTableRow from "./MovieTableRow"

const SKELETON_ROWS = 10

interface IMoviesTableView {
  movies: MovieDto[]
  page: number
  isLoading: boolean
  isFetching: boolean
  errorMessage: string | null
  onPageChange: (nextPage: number) => void
}

export default function MoviesTableView({
  movies,
  page,
  isLoading,
  isFetching,
  errorMessage,
  onPageChange,
}: IMoviesTableView) {
  const [expandedIds, setExpandedIds] = useState<string[]>([])

  const handleToggleRow = (movieId: string) => {
    setExpandedIds((prev) =>
      prev.includes(movieId)
        ? prev.filter((id) => id !== movieId)
        : [...prev, movieId],
    )
  }

  if (errorMessage) {
    return (
      <Alert color="red" variant="light">
        {errorMessage}
      </Alert>
    )
  }

  return (
    <Stack gap="sm">
      <Paper
        withBorder
        bg="white"
        style={{
          borderColor: "var(--border-subtle)",
          overflowX: "auto",
          opacity: isFetching && !isLoading ? 0.65 : 1,
        }}
      >
        <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
          <Table.Thead bg="var(--surface-page)">
            <Table.Tr>
              <Table.Th w={36} />
              <Table.Th w={64}>#</Table.Th>
              <Table.Th>Title</Table.Th>
              <Table.Th>Actors</Table.Th>
              <Table.Th w={80}>Year</Table.Th>
              <Table.Th w={150}>Genre</Table.Th>
            </Table.Tr>
          </Table.Thead>

          <Table.Tbody>
            {isLoading
              ? Array.from({ length: SKELETON_ROWS }, (_, idx) => (
                  <Table.Tr key={idx}>
                    <Table.Td colSpan={6}>
                      <Skeleton height={22} radius="xs" />
                    </Table.Td>
                  </Table.Tr>
                ))
              : movies.map((movie) => (
                  <MovieTableRow
                    key={movie.id}
                    movie={movie}
                    expanded={expandedIds.includes(movie.id)}
                    onToggle={handleToggleRow}
                  />
                ))}
          </Table.Tbody>
        </Table>
      </Paper>

      <Group justify="space-between" align="center">
        <Button
          variant="default"
          size="xs"
          leftSection={<ChevronLeft size={14} />}
          disabled={page <= INITIAL_PAGE || isFetching}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>

        <Text
          size="sm"
          c="dimmed"
          style={{ fontFamily: "var(--font-jetbrains-mono)" }}
        >
          Page {page}
        </Text>

        <Button
          variant="default"
          size="xs"
          rightSection={<ChevronRight size={14} />}
          disabled={isFetching}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </Group>
    </Stack>
  )
}
