import "server-only"
import { z } from "zod"

const catalogClipSchema = z.object({
  id: z.number().int().positive(),
  duration: z.number().positive(),
  thumbnailUrl: z.string().url(),
  videoUrl: z.string().url(),
})

export const mediaCatalogSchema = z.array(catalogClipSchema).min(1)
