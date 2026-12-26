"use client"

import { useQuery } from "@tanstack/react-query"
import { moviesApi } from "../api/movies.api"
import { MOVIES_QUERY_KEYS } from "../constants/movies.constants"

export function useLocales() {
  return useQuery({
    queryKey: MOVIES_QUERY_KEYS.locales,
    queryFn: () => moviesApi.getLocales(),
    staleTime: Infinity,
  })
}
