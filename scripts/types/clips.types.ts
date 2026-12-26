export interface PixabayVideoVariant {
  url: string
  width: number
  height: number
  size: number
  thumbnail?: string
}

export interface PixabayVideoHit {
  id: number
  duration: number
  picture_id?: string
  user?: string
  videos: {
    large?: PixabayVideoVariant
    medium?: PixabayVideoVariant
    small?: PixabayVideoVariant
    tiny?: PixabayVideoVariant
  }
}

export interface PixabayVideoResponse {
  hits?: PixabayVideoHit[]
}

export interface CatalogClip {
  id: number
  category: string
  duration: number
  width: number
  height: number
  thumbnailUrl: string
  videoUrl: string
  author: string
}
