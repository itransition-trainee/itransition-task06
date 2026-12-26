"use client"

import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query"
import type { MoviesQueryDto } from "@/shared/types/movie.types"
import { moviesApi } from "../api/movies.api"
import { INITIAL_PAGE, MOVIES_QUERY_KEYS } from "../constants/movies.constants"
import type { MoviesInfiniteParams } from "../types/movies.types"

export function useMoviesPage(params: MoviesQueryDto, enabled: boolean) {
  return useQuery({
    queryKey: [...MOVIES_QUERY_KEYS.page, params],
    queryFn: ({ signal }) => moviesApi.getMoviesPage(params, signal),
    enabled,
    placeholderData: keepPreviousData,
  })
}

export function useMoviesInfinite(
  params: MoviesInfiniteParams,
  enabled: boolean,
) {
  return useInfiniteQuery({
    queryKey: [...MOVIES_QUERY_KEYS.infinite, params],
    initialPageParam: INITIAL_PAGE,
    queryFn: ({ pageParam, signal }) =>
      moviesApi.getMoviesPage({ ...params, page: pageParam }, signal),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    enabled,
  })
}
