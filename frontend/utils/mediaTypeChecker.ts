type MediaType = "video" | "photo" | "unknown"

const PHOTO_TYPES = [
  "jpg",
]

const VIDEO_TYPE = [
  "mp4",
  "mov"
]

export function getMediaType(path: string): MediaType {
  const ext = path.substring(path.lastIndexOf("."), path.length)
  if (ext in PHOTO_TYPES) return "photo"
  else if (ext in VIDEO_TYPE) return "video"
  else return "unknown"
}