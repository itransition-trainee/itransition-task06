import "dotenv/config"
import { config as loadEnv } from "dotenv"
import { writeFile } from "node:fs/promises"
import path from "node:path"

import type {
  PixabayVideoVariant,
  PixabayVideoHit,
  PixabayVideoResponse,
  CatalogClip,
} from "./types/clips.types"

import {
  CATEGORY_QUERIES,
  MIN_DURATION_SEC,
  MAX_DURATION_SEC,
  PER_PAGE,
} from "./constants/clips.constants"

loadEnv({ path: ".env.local", override: true })

function isValidLandscapeVariant(
  variant: PixabayVideoVariant | undefined,
): variant is PixabayVideoVariant {
  return Boolean(
    variant &&
    variant.url.startsWith("https://") &&
    variant.width > variant.height &&
    variant.width >= 640,
  )
}

function pickBestVariant(hit: PixabayVideoHit): PixabayVideoVariant | null {
  const candidates = [
    hit.videos.small,
    hit.videos.medium,
    hit.videos.tiny,
    hit.videos.large,
  ]

  for (const variant of candidates) {
    if (isValidLandscapeVariant(variant)) {
      return variant
    }
  }

  return null
}

function resolveThumbnail(
  hit: PixabayVideoHit,
  picked: PixabayVideoVariant,
): string {
  const fromVariant =
    picked.thumbnail ||
    hit.videos.medium?.thumbnail ||
    hit.videos.small?.thumbnail ||
    hit.videos.large?.thumbnail ||
    hit.videos.tiny?.thumbnail

  if (fromVariant?.startsWith("https://")) {
    return fromVariant
  }

  if (hit.picture_id) {
    return `https://i.vimeocdn.com/video/${hit.picture_id}_640x360.jpg`
  }

  return ""
}

async function fetchCategoryClips(
  apiKey: string,
  category: string,
  query: string,
): Promise<CatalogClip[]> {
  const url = new URL("https://pixabay.com/api/videos/")

  url.searchParams.set("key", apiKey)
  url.searchParams.set("q", query)
  url.searchParams.set("video_type", "film")
  url.searchParams.set("safesearch", "true")
  url.searchParams.set("per_page", String(PER_PAGE))

  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Pixabay API error for "${category}" (${response.status}): ${await response.text()}`,
    )
  }

  const data = (await response.json()) as PixabayVideoResponse
  const hits = data.hits ?? []
  const result: CatalogClip[] = []

  for (const hit of hits) {
    if (hit.duration < MIN_DURATION_SEC || hit.duration > MAX_DURATION_SEC) {
      continue
    }

    const variant = pickBestVariant(hit)

    if (!variant) {
      continue
    }

    const thumbnailUrl = resolveThumbnail(hit, variant)

    if (!thumbnailUrl) {
      continue
    }

    result.push({
      id: hit.id,
      category,
      duration: hit.duration,
      width: variant.width,
      height: variant.height,
      thumbnailUrl,
      videoUrl: variant.url,
      author: hit.user?.trim() || "Pixabay Creator",
    })
  }

  return result
}

async function main() {
  const apiKey = process.env.PIXABAY_API_KEY?.trim()

  if (!apiKey) {
    console.error("Missing PIXABAY_API_KEY in .env.local")
    process.exit(1)
  }

  const byId = new Map<number, CatalogClip>()

  for (const { category, query } of CATEGORY_QUERIES) {
    const clips = await fetchCategoryClips(apiKey, category, query)
    let added = 0

    for (const clip of clips) {
      if (!byId.has(clip.id)) {
        byId.set(clip.id, clip)
        added += 1
      }
    }

    console.log(`[${category}] fetched ${clips.length}, unique added: ${added}`)
    await new Promise((resolve) => setTimeout(resolve, 350))
  }

  const catalog = [...byId.values()].sort((a, b) => a.id - b.id)
  const outputPath = path.join(process.cwd(), "data", "media", "clips.json")

  await writeFile(outputPath, JSON.stringify(catalog, null, 2), "utf8")

  console.log(`\nSaved ${catalog.length} unique clips to ${outputPath}`)

  if (catalog[0]) {
    console.log(`Sample videoUrl: ${catalog[0].videoUrl}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
