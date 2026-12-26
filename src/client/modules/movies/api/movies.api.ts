import { apiClient } from "@/client/http/api.client"
import { API_ROUTES } from "@/client/http/constants/api.constants"
import type { LocaleOptionDto } from "@/shared/types/locale.types"
import type {
  MoviesPageResponseDto,
  MoviesQueryDto,
} from "@/shared/types/movie.types"
import type { LocalesResponseDto } from "../types/movies.types"

export const moviesApi = {
  async getLocales(): Promise<LocaleOptionDto[]> {
    const { data } = await apiClient.get<LocalesResponseDto>(API_ROUTES.LOCALES)
    return data.locales
  },

  async getMoviesPage(
    params: MoviesQueryDto,
    signal?: AbortSignal,
  ): Promise<MoviesPageResponseDto> {
    const { data } = await apiClient.get<MoviesPageResponseDto>(
      API_ROUTES.MOVIES,
      { params, signal },
    )
    return data
  },
}
