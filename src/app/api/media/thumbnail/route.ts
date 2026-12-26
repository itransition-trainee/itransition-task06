import { createApiHandler } from "@/server/http/route/route-handler"
import { mediaService } from "@/server/modules/media/media.service"
import { proxyMediaAsset } from "@/server/modules/media/utils/proxy.utils"
import { mediaClipQuerySchema } from "@/shared/schemas/media.schema"

export const dynamic = "force-dynamic"

export const GET = createApiHandler({
  querySchema: mediaClipQuerySchema,
  handler: async ({ req, query }) => {
    const clip = await mediaService.getClipById(query.clipId)
    return proxyMediaAsset(req, clip.thumbnailUrl, {
      fallbackContentType: "image/jpeg",
      forwardRange: false,
    })
  },
})
