import "server-only"
import type { NextRequest } from "next/server"
import { BadGatewayError } from "@/server/http/errors/http.errors"
import { HTTP_STATUS } from "@/server/http/constants/http.constants"
import { MEDIA_CACHE_CONTROL } from "../constants/media.constants"
import type { ProxyAssetOptions } from "../types/media.types"

export async function proxyMediaAsset(
  req: NextRequest,
  targetUrl: string,
  options: ProxyAssetOptions,
): Promise<Response> {
  const upstreamHeaders = new Headers()
  const range = options.forwardRange ? req.headers.get("range") : null

  if (range) {
    upstreamHeaders.set("range", range)
  }

  const upstream = await fetch(targetUrl, {
    headers: upstreamHeaders,
    signal: req.signal,
  })

  if (!upstream.ok && upstream.status !== HTTP_STATUS.PARTIAL_CONTENT) {
    throw new BadGatewayError(`Upstream returned status ${upstream.status}`)
  }

  const responseHeaders = new Headers()

  responseHeaders.set(
    "content-type",
    upstream.headers.get("content-type") ?? options.fallbackContentType,
  )
  responseHeaders.set("cache-control", MEDIA_CACHE_CONTROL)
  responseHeaders.set("accept-ranges", "bytes")

  const contentLength = upstream.headers.get("content-length")

  if (contentLength) {
    responseHeaders.set("content-length", contentLength)
  }

  const contentRange = upstream.headers.get("content-range")

  if (contentRange) {
    responseHeaders.set("content-range", contentRange)
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  })
}
