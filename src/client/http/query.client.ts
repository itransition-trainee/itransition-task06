import { QueryClient } from "@tanstack/react-query"
import { isClientError } from "./utils/http-error.util"

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 60_000,
      retry: (failureCount, error) => !isClientError(error) && failureCount < 1,
    },
  },
})
