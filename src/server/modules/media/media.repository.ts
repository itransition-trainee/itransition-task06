import "server-only"
import { readFile } from "node:fs/promises"
import type { CatalogClip } from "@/shared/types/media.types"
import { CLIPS_CATALOG_PATH } from "./constants/media.constants"
import { mediaCatalogSchema } from "./schemas/media-catalog.schema"
import type { MediaCatalogIndex } from "./types/media.types"

export class MediaRepository {
  private cachePromise: Promise<MediaCatalogIndex> | null = null

  public async findAll(): Promise<readonly CatalogClip[]> {
    const index = await this.loadCache()
    return index.all
  }

  public async findById(clipId: number): Promise<CatalogClip | null> {
    const index = await this.loadCache()
    return index.byId.get(clipId) ?? null
  }

  private loadCache(): Promise<MediaCatalogIndex> {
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

  private async readFromDisk(): Promise<MediaCatalogIndex> {
    const raw = await readFile(CLIPS_CATALOG_PATH, "utf8")
    const json: unknown = JSON.parse(raw)
    const clips = mediaCatalogSchema.parse(json)

    const sorted = [...clips].sort((a, b) => a.id - b.id)
    const byId = new Map(sorted.map((clip) => [clip.id, clip]))

    return { all: sorted, byId }
  }
}

export const mediaRepository = new MediaRepository()
