import { MAX_PITCH, MAX_ZOOM, MIN_PITCH, MIN_ZOOM } from "@/constants/appConstants"

export const pitchForCurrentZoom = (zoom: number) => {
  const t = Math.min(Math.max((zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM), 0), 1)
  return MIN_PITCH + t * (MAX_PITCH - MIN_PITCH)
}