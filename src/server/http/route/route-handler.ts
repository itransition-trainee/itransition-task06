import "server-only"
import { NextRequest, NextResponse } from "next/server"
import { ZodError, type z } from "zod"
import { HTTP_STATUS } from "../constants/http.constants"
import { AppError, BadRequestError } from "../errors/http.errors"
import type { ApiHandlerOptions, InferSchema } from "../types/http.types"

function parseQuery<TSchema extends z.ZodType | undefined>(
  req: NextRequest,
  schema: TSchema,
): InferSchema<TSchema> {
  if (!schema) {
    return undefined as InferSchema<TSchema>
  }

  const raw = Object.fromEntries(req.nextUrl.searchParams.entries())
  const parsed = schema.safeParse(raw)

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    const field = firstIssue?.path.join(".")
    const message = firstIssue?.message ?? "Invalid query parameters"
    throw new BadRequestError(field ? `${field}: ${message}` : message)
  }

  return parsed.data as InferSchema<TSchema>
}

function handleError(error: unknown): NextResponse {
  if (error instanceof AppError) {
    return NextResponse.json(
      { statusCode: error.statusCode, message: error.message },
      { status: error.statusCode },
    )
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        statusCode: HTTP_STATUS.BAD_REQUEST,
        message: error.issues[0]?.message ?? "Validation error",
      },
      { status: HTTP_STATUS.BAD_REQUEST },
    )
  }

  console.error("[API Error]", error)
  return NextResponse.json(
    {
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      message: "Internal server error",
    },
    { status: HTTP_STATUS.INTERNAL_SERVER_ERROR },
  )
}

export function createApiHandler<
  TQuerySchema extends z.ZodType | undefined = undefined,
  TResult = unknown,
>(options: ApiHandlerOptions<TQuerySchema, TResult>) {
  return async (req: NextRequest): Promise<Response> => {
    try {
      const query = parseQuery(
        req,
        options.querySchema,
      ) as InferSchema<TQuerySchema>
      const result = await options.handler({ req, query })

      if (result instanceof Response) {
        return result
      }

      return NextResponse.json(result, {
        status: options.status ?? HTTP_STATUS.OK,
      })
    } catch (error) {
      return handleError(error)
    }
  }
}
