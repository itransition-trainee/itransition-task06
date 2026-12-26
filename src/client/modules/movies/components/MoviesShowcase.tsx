"use client"

import { Alert, Container, Stack } from "@mantine/core"
import { useDebouncedValue } from "@mantine/hooks"
import { useCallback, useMemo, useState } from "react"
import { extractErrorMessage } from "@/client/http/utils/http-error.util"
import {
  DEFAULT_FILTERS,
  GALLERY_PAGE_SIZE,
  INITIAL_PAGE,
  SEED_DEBOUNCE_MS,
  TABLE_PAGE_SIZE,
  VIEW_MODES,
} from "../constants/movies.constants"
import { useLocales } from "../hooks/use-locales"
import { useMoviesInfinite, useMoviesPage } from "../hooks/use-movies"
import type { MovieFiltersState, ViewMode } from "../types/movies.types"
import MoviesGalleryView from "./MoviesGalleryView"
import MoviesTableView from "./MoviesTableView"
import MoviesToolbar from "./MoviesToolbar"

export default function MoviesShowcase() {
  const [viewMode, setViewMode] = useState<ViewMode>(VIEW_MODES.TABLE)
  const [page, setPage] = useState(INITIAL_PAGE)
  const [filters, setFilters] = useState<MovieFiltersState>({
    ...DEFAULT_FILTERS,
  })

  const [debouncedSeed] = useDebouncedValue(filters.seed, SEED_DEBOUNCE_MS)

  const localesQuery = useLocales()
  const locales = localesQuery.data ?? []
  const activeLocale = filters.locale || locales[0]?.code || ""
  const activeSeed = debouncedSeed.trim()
  const canFetch = Boolean(activeLocale && activeSeed)

  const tableQuery = useMoviesPage(
    {
      locale: activeLocale,
      seed: activeSeed,
      likes: filters.likes,
      reviews: filters.reviews,
      page,
      limit: TABLE_PAGE_SIZE,
    },
    canFetch && viewMode === VIEW_MODES.TABLE,
  )

  const galleryQuery = useMoviesInfinite(
    {
      locale: activeLocale,
      seed: activeSeed,
      likes: filters.likes,
      reviews: filters.reviews,
      limit: GALLERY_PAGE_SIZE,
    },
    canFetch && viewMode === VIEW_MODES.GALLERY,
  )

  const galleryMovies = useMemo(
    () => galleryQuery.data?.pages.flatMap((chunk) => chunk.items) ?? [],
    [galleryQuery.data],
  )

  const handleFilterChange = <K extends keyof MovieFiltersState>(
    key: K,
    value: MovieFiltersState[K],
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(INITIAL_PAGE)
    if (viewMode === VIEW_MODES.GALLERY) {
      window.scrollTo({ top: 0 })
    }
  }

  const handleViewModeChange = (nextMode: ViewMode) => {
    setViewMode(nextMode)
    setPage(INITIAL_PAGE)
    window.scrollTo({ top: 0 })
  }

  const handleLoadMore = useCallback(() => {
    void galleryQuery.fetchNextPage()
  }, [galleryQuery.fetchNextPage])

  return (
    <Container size="xl" py="lg">
      <Stack gap="md">
        {localesQuery.isError && (
          <Alert color="red" variant="light">
            {extractErrorMessage(localesQuery.error)}
          </Alert>
        )}

        <MoviesToolbar
          locales={locales}
          isLocalesLoading={localesQuery.isLoading}
          filters={{ ...filters, locale: activeLocale }}
          viewMode={viewMode}
          onFilterChange={handleFilterChange}
          onViewModeChange={handleViewModeChange}
        />

        {viewMode === VIEW_MODES.TABLE ? (
          <MoviesTableView
            movies={tableQuery.data?.items ?? []}
            page={page}
            isLoading={localesQuery.isLoading || tableQuery.isLoading}
            isFetching={tableQuery.isFetching}
            errorMessage={
              tableQuery.isError ? extractErrorMessage(tableQuery.error) : null
            }
            onPageChange={setPage}
          />
        ) : (
          <MoviesGalleryView
            movies={galleryMovies}
            isLoading={localesQuery.isLoading || galleryQuery.isLoading}
            isFetchingNextPage={galleryQuery.isFetchingNextPage}
            hasNextPage={Boolean(galleryQuery.hasNextPage)}
            errorMessage={
              galleryQuery.isError
                ? extractErrorMessage(galleryQuery.error)
                : null
            }
            onLoadMore={handleLoadMore}
          />
        )}
      </Stack>
    </Container>
  )
}
