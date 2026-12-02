
export type MediaType = "photo" | "video" | "profilePhoto" | null;

export type UploadState = {
  status: "pending" | "uploading" | "failed" | "complete"
  error: Error | null
  storageKey?: string
  thumbnailStorageKey?: string
}

export function defaultLocalMediaFileUploadState(): UploadState {
  return {
    error: null,
    status: "pending",
  }
}

export const createLocalMediaFile = (id: string, rawUri: string, type: MediaType, options?: { width?: number, height?: number, filteredUri?: string, thumbnailUri?: string }): LocalMediaFile => {
  return {
    id: id,
    filtered: options?.filteredUri,
    thumbnail: options?.thumbnailUri,
    raw: rawUri,
    resizeMode: "cover",
    type: type,
    width: options?.width,
    height: options?.height,
    uploadState: defaultLocalMediaFileUploadState(),
  }
}

export type LocalMediaFile = {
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
};
