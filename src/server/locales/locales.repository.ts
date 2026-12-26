import "server-only"
import path from "node:path"
import { readdir, readFile } from "node:fs/promises"
import type { LocaleConfig } from "@/shared/types/locale.types"
import { LOCALE_FILE_EXT, LOCALES_DIR } from "./constants/locales.constants"
import { localeFileSchema } from "./schemas/locale-file.schema"

export class LocalesRepository {
  private cachePromise: Promise<ReadonlyMap<string, LocaleConfig>> | null = null

  public async findAll(): Promise<LocaleConfig[]> {
    const map = await this.loadCache()
    return Array.from(map.values())
  }

  public async findByCode(code: string): Promise<LocaleConfig | null> {
    const map = await this.loadCache()
    return map.get(code) ?? null
  }

  private loadCache(): Promise<ReadonlyMap<string, LocaleConfig>> {
    if (this.cachePromise) {
      return this.cachePromise
    }

    const pending = this.readFromDisk().catch((error: unknown) => {
      this.cachePromise = null
      throw error
    })

    this.cachePromise = pending

    return pending
  }

  private async readFromDisk(): Promise<ReadonlyMap<string, LocaleConfig>> {
    const entries = await readdir(LOCALES_DIR)
    const files = entries
      .filter((name) => name.endsWith(LOCALE_FILE_EXT))
      .sort((a, b) => a.localeCompare(b))

    if (files.length === 0) {
      throw new Error("No locale JSON files found in data/locales")
    }

    const configs = await Promise.all(
      files.map((fileName) => this.readLocaleFile(fileName)),
    )

    const map = new Map<string, LocaleConfig>()

    for (const config of configs) {
      if (map.has(config.code)) {
        throw new Error(`Duplicate locale code "${config.code}"`)
      }

      map.set(config.code, config)
    }

    return map
  }

  private async readLocaleFile(fileName: string): Promise<LocaleConfig> {
    const fullPath = path.join(LOCALES_DIR, fileName)

    const raw = await readFile(fullPath, "utf-8")
    const json: unknown = JSON.parse(raw)

    return localeFileSchema.parse(json)
  }
}

export const localesRepository = new LocalesRepository()
