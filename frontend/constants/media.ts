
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

export type LocalMediaFile = {
  id: string
  localUri: string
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
