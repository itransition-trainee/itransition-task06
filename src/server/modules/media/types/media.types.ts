import type { CatalogClip } from "@/shared/types/media.types"

export interface MediaCatalogIndex {
  all: readonly CatalogClip[]
  byId: ReadonlyMap<number, CatalogClip>
}

export interface ProxyAssetOptions {
  fallbackContentType: string
  forwardRange: boolean
}
