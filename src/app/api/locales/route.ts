import { createApiHandler } from "@/server/http/route/route-handler"
import { localesService } from "@/server/locales/locales.service"

export const dynamic = "force-dynamic"

export const GET = createApiHandler({
  handler: async () => {
    const locales = await localesService.listLocales()
    return { locales }
  },
})
