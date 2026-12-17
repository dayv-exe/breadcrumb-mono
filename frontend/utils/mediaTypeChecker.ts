type MediaType = "video" | "photo" | "unknown"

const PHOTO_TYPES = ["jpg", "jpeg"]
const VIDEO_TYPES = ["mp4", "mov"]

export function getMediaType(path: string): MediaType {
  const dot = path.lastIndexOf(".")
  if (dot === -1) return "unknown"
  const ext = path.slice(dot + 1).toLowerCase()

  if (PHOTO_TYPES.includes(ext)) return "photo"
  if (VIDEO_TYPES.includes(ext)) return "video"
  return "unknown"
}