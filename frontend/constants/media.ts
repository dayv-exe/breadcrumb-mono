import { v4 as uuid } from "uuid";

export type UploadablePart = "raw" | "filtered" | "thumbnail"
export type UploadStatus = "pending" | "uploading" | "failed" | "complete"

export type Uploadable = {
  id: string
  uri: string
  part: UploadablePart
  status: UploadStatus
  storageKey: string
  error: Error | null
}

export const createLocalMedia = (rawUri: string, options?: { width?: number, height?: number, filteredUri?: string, thumbnailUri?: string }): LocalMedia => {
  return {
    id: uuid(),
    filtered: options?.filteredUri,
    thumbnail: options?.thumbnailUri,
    raw: rawUri,
    filterEnabled: false,
    width: options?.width,
    height: options?.height,
  }
}

export const createUploadable = (localMediaId: string, part: UploadablePart, uri: string): Uploadable => {
  return {
    id: localMediaId,
    error: null,
    part: part,
    status: "pending",
    storageKey: "",
    uri: uri
  }
}

export type LocalMedia = {
  id: string
  raw: string
  filtered?: string
  thumbnail?: string
  caption?: string
  filterEnabled: boolean
  width?: number
  height?: number
};
