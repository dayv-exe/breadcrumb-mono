import { PresignedMedia } from "@/api/getPresignedUrl";
import { MAX_PHOTO_UPLOAD_SIZE, MAX_THUMBNAIL_UPLOAD_SIZE } from "@/constants/appConstants";
import { LocalMedia, Uploadable } from "@/constants/media";
import { useGetPresignedUrl } from "@/hooks/queries/useGetPresignedUrl";
import { compressImage, sizeOfFile } from "@/utils/imageCompression";
import { getMediaType } from "@/utils/mediaTypeChecker";
import { File } from "expo-file-system";
import useMedia from "./useMedia";

export function deleteUploadedFilesLocally(processedMedia: LocalMedia[]) {
  for (const med of processedMedia) {
    for (const path of [med.raw, med.thumbnail]) {
      if (!path) continue;
      try {
        const f = new File(path);
        if (f.exists) f.delete();
      } catch (e) {
        console.warn("cleanup failed", path, e);
      }
    }
  }
}

function isRetryable(error: unknown): boolean {
  const status =
    (error as { status?: number })?.status ??
    (error as { response?: { status?: number } })?.response?.status;

  if (typeof error === "string" && error.startsWith("Upload rejected for")) {
    return false
  }

  if (typeof status === "number") {
    if (status === 408 || status === 429) return true;
    return status >= 500 && status < 600;
  }

  // no status means a network error
  return true;
}

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

interface Options {
  maxRetries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
}

export function useUploadMedia({
  baseDelayMs = 1_000,
  maxRetries = 3,
  maxDelayMs = 15_000,
}: Options = {}) {
  const { mutateAsync: getPresignedUrl } = useGetPresignedUrl();
  const { updateStatus } = useMedia()
  const uploadFile = async (file: PresignedMedia) => {
    const formData = new FormData();

    // Append all policy fields first
    for (const [key, value] of Object.entries(file.fields)) {
      formData.append(key, value);
    }

    const localFile = new File(file.localUri);
    formData.append("file", localFile, file.storageKey);

    const response = await fetch(file.uploadUrl, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.log("Upload failed:", {
        mediaKey: file.storageKey,
        status: response.status,
        body: errorText,
      });
      throw new Error(`Upload rejected for ${file.storageKey}`);
    }
  };

  const backoffFor = (attempt: number) =>
    Math.min(maxDelayMs, baseDelayMs * 2 ** attempt) + Math.random() * 250;

  const upload = async (
    media: Uploadable,
    nonCompositeId?: string,
    isProfilePicture?: boolean
  ): Promise<PresignedMedia> => {
    let lastError: unknown;

    let maxSize = MAX_PHOTO_UPLOAD_SIZE
    if (media.part === "thumbnail") {
      maxSize = MAX_THUMBNAIL_UPLOAD_SIZE
    }

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      let compressedMedia: Uploadable
      if (getMediaType(media.uri) === "photo") {
        compressedMedia = { ...media, uri: await compressImage(media.uri, maxSize) }
      } else {
        compressedMedia = media
      }

      console.log("compressed media size: ", await sizeOfFile(compressedMedia.uri))

      const presignedUrlResponse = await getPresignedUrl({
        file: compressedMedia,
        crumbNonCompositeId: nonCompositeId ?? "",
        isProfilePicture: isProfilePicture ?? false,
      });

      const validFile = presignedUrlResponse.validFile;

      try {
        console.log(`now uploading ${media.id}${media.part}`)
        await uploadFile(validFile);
        updateStatus(
          media.id,
          media.part,
          "complete",
          null,
          validFile.storageKey,
        )
        console.log(`uploaded ${media.id}${media.part}`)

        return validFile;
      } catch (error) {
        console.log(`failed to upload ${media.id}${media.part}`)
        lastError = error;

        const canRetry = attempt < maxRetries && isRetryable(error);
        if (!canRetry) {
          updateStatus(
            media.id,
            media.part,
            "failed",
            error instanceof Error ? error : new Error(String(error)),
          )
          throw error;
        }

        // await the backoff so the retry stays on this promise chain and the
        await delay(backoffFor(attempt));
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new Error(String(lastError ?? "upload failed"));
  };

  return { upload };
}