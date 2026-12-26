"use client"

import {
  Alert,
  Box,
  Center,
  Loader,
  SimpleGrid,
  Skeleton,
  Stack,
} from "@mantine/core"
import { useIntersection } from "@mantine/hooks"
import { useEffect } from "react"
import type { MovieDto } from "@/shared/types/movie.types"
import { GALLERY_SKELETON_COUNT } from "../constants/movies.constants"
import { MovieGalleryCard } from "./MovieGalleryCard"

interface IMoviesGalleryView {
  movies: MovieDto[]
  isLoading: boolean
  isFetchingNextPage: boolean
  hasNextPage: boolean
  errorMessage: string | null
  onLoadMore: () => void
}

export default function MoviesGalleryView({
  movies,
  isLoading,
  isFetchingNextPage,
  hasNextPage,
  errorMessage,
  onLoadMore,
}: IMoviesGalleryView) {
  const { ref, entry } = useIntersection({
    threshold: 0.1,
  })

  useEffect(() => {
    if (entry?.isIntersecting && hasNextPage && !isFetchingNextPage) {
      onLoadMore()
    }
  }, [entry?.isIntersecting, hasNextPage, isFetchingNextPage, onLoadMore])

  if (errorMessage) {
    return (
      <Alert color="red" variant="light">
        {errorMessage}
      </Alert>
    )
  }

  return (
    <Stack gap="md">
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
        {isLoading
          ? Array.from({ length: GALLERY_SKELETON_COUNT }, (_, idx) => (
              <Skeleton key={idx} height={340} radius="sm" />
            ))
          : movies.map((movie) => (
              <MovieGalleryCard key={movie.id} movie={movie} />
            ))}
      </SimpleGrid>

      <Box ref={ref} h={1} />

      {isFetchingNextPage && (
        <Center py="md">
          <Loader size="sm" color="dark" />
        </Center>
      )}
    </Stack>
  )
}
