import { createApiHandler } from "@/server/http/route/route-handler"
import { moviesService } from "@/server/modules/movies/movies.service"
import { moviesQuerySchema } from "@/shared/schemas/movies.schema"

export const dynamic = "force-dynamic"

export const GET = createApiHandler({
  querySchema: moviesQuerySchema,
  handler: ({ query }) => moviesService.getMoviesPage(query),
})
