import "server-only"
import path from "node:path"

export const CLIPS_CATALOG_PATH = path.join(
  process.cwd(),
  "data",
  "media",
  "clips.json",
)

export const MEDIA_CACHE_CONTROL = "public, max-age=86400, s-maxage=86400"
