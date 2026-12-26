import { z } from "zod"

export const mediaClipQuerySchema = z.object({
  clipId: z.coerce.number().int().positive("Invalid clipId"),
})

export type MediaClipQueryInput = z.infer<typeof mediaClipQuerySchema>
