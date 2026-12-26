import type { NextRequest } from "next/server"
import type { z } from "zod"

export type InferSchema<TSchema extends z.ZodType | undefined> =
  TSchema extends z.ZodType ? z.infer<TSchema> : undefined

export interface HandlerContext<TQuery> {
  req: NextRequest
  query: TQuery
}

export interface ApiHandlerOptions<
  TQuerySchema extends z.ZodType | undefined = undefined,
  TResult = unknown,
> {
  querySchema?: TQuerySchema
  status?: number
  handler: (
    ctx: HandlerContext<InferSchema<TQuerySchema>>,
  ) => Promise<TResult> | TResult
}
