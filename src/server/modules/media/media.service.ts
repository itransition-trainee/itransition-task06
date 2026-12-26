import "server-only"
import { NotFoundError } from "@/server/http/errors/http.errors"
import type { CatalogClip } from "@/shared/types/media.types"
import { mediaRepository, type MediaRepository } from "./media.repository"

export class MediaService {
  public constructor(private readonly repository: MediaRepository) {}

  public getAllClips(): Promise<readonly CatalogClip[]> {
    return this.repository.findAll()
  }

  public async getClipById(clipId: number): Promise<CatalogClip> {
    const clip = await this.repository.findById(clipId)

    if (!clip) {
      throw new NotFoundError(`Clip #${clipId} not found`)
    }

    return clip
  }
}

export const mediaService = new MediaService(mediaRepository)
