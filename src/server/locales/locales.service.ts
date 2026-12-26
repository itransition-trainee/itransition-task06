import "server-only"
import type { LocaleConfig, LocaleOptionDto } from "@/shared/types/locale.types"
import { BadRequestError } from "@/server/http/errors/http.errors"
import { localesRepository, type LocalesRepository } from "./locales.repository"

export class LocalesService {
  public constructor(private readonly repository: LocalesRepository) {}

  public async listLocales(): Promise<LocaleOptionDto[]> {
    const locales = await this.repository.findAll()
    return locales.map(({ code, label }) => ({ code, label }))
  }

  public async getLocale(code: string): Promise<LocaleConfig> {
    const config = await this.repository.findByCode(code)
    if (!config) {
      throw new BadRequestError(`Unsupported locale: "${code}"`)
    }
    return config
  }
}

export const localesService = new LocalesService(localesRepository)
