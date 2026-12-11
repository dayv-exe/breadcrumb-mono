
export type MediaType = "photo" | "video" | "profilePhoto" | null;
export type UploadablePart = "raw" | "filtered" | "thumbnail"
export type UploadStatus = "pending" | "uploading" | "failed" | "complete"

export type Uploadable = {
  uri: string
  part: UploadablePart
  status: UploadStatus
  storageKey: string
  error: Error | null
}

export type UploadState = {
  status: "pending" | "uploading" | "failed" | "complete"
  error: Error | null
  rawStorageKey?: string
  filteredStorageKey?: string
  thumbnailStorageKey?: string
}

export function defaultLocalMediaUploadState(): UploadState {
  return {
    error: null,
    status: "pending",
  }
}

export const createLocalMedia = (id: string, rawUri: string, type: MediaType, options?: { width?: number, height?: number, filteredUri?: string, thumbnailUri?: string }): LocalMedia => {
  return {
    id: id,
    filtered: options?.filteredUri,
    thumbnail: options?.thumbnailUri,
    raw: rawUri,
    resizeMode: "cover",
    type: type,
    width: options?.width,
    height: options?.height,
    uploadState: defaultLocalMediaUploadState(),
    filterEnabled: false,
  }
}

export type LocalMedia = {
  id: string
  raw: string
  filtered?: string
  thumbnail?: string
  uploadState: UploadState
  type: MediaType;
  duration?: number;
  width?: number;
  height?: number;
  fileName?: string;
  fileSize?: number;
  resizeMode: "cover" | "contain";
  caption?: string
  isPlaceholder?: boolean
  filterEnabled: boolean
};
