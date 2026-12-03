import { PresignedFile, PresignedMedia } from "@/api/getPresignedUrl";
import { LocalMedia } from "@/constants/media";
import { useGetPresignedUrl } from "@/hooks/queries/useGetPresignedUrl";
import { compressImage } from "@/utils/imageCompression";
import { useMediaStore } from "@/utils/mediaStore";
import { File } from "expo-file-system";
import { useShallow } from "zustand/shallow";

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
  const updateUploadState = useMediaStore((s) => s.updateUploadState);
  const { uploadedParts, addUpload } = useMediaStore(useShallow(s => ({
    uploadedParts: s.uploadedFiles,
    addUpload: s.addUploadedFile,
  })))

  const uploadFile = async (file: PresignedFile) => {
    const formData = new FormData();

    // Append all policy fields first
    for (const [key, value] of Object.entries(file.fields)) {
      formData.append(key, value);
    }

    const localFile = new File(file.fileName);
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
    media: LocalMedia,
    nonCompositeId?: string
  ): Promise<PresignedMedia> => {
    let lastError: unknown;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      updateUploadState(media.id, { status: "uploading", error: null });

      let compressedMedia: LocalMedia
      if (media.type === "photo") {
        compressedMedia = { ...media, raw: await compressImage(media.raw) }
      } else {
        compressedMedia = media
      }

      const presignedUrlResponse = await getPresignedUrl({
        files: [compressedMedia],
        crumbNonCompositeId: nonCompositeId ?? "",
      });

      const validFiles = presignedUrlResponse.validFiles;
      if (!validFiles.length) {
        const err = new Error("No valid files to upload!");
        updateUploadState(media.id, { status: "failed", error: err });
        throw err;
      }

      const validFile = validFiles[0];

      const hasThumbnail = validFile.thumbnail && media.thumbnail
      const thumbnailStorageKey = validFile.thumbnail?.storageKey ?? ""

      const hasFiltered = validFile.filtered && media.filtered
      const filteredStorageKey = validFile.filtered?.storageKey ?? ""

      try {
        if (!uploadedParts.has(media.raw)) {
          await uploadFile(validFile.raw);
          addUpload(media.raw);
        }

        if (hasThumbnail) {
          if (!uploadedParts.has(media.thumbnail!)) {
            await uploadFile(validFile.thumbnail!);
            addUpload(media.thumbnail!);
          }
        }

        if (hasFiltered) {
          if (!uploadedParts.has(media.filtered!)) {
            await uploadFile(validFile.filtered!);
            addUpload(media.filtered!);
          }
        }

        updateUploadState(media.id, {
          status: "complete",
          error: null,
          thumbnailStorageKey: thumbnailStorageKey,
          rawStorageKey: validFile.raw.storageKey,
          filteredStorageKey: filteredStorageKey,
        });

        console.log(
          media.id, {
          status: "complete",
          error: null,
          thumbnailStorageKey: thumbnailStorageKey,
          rawStorageKey: validFile.raw.storageKey,
          filteredStorageKey: filteredStorageKey,
        })

        return validFile;
      } catch (error) {
        lastError = error;

        const canRetry = attempt < maxRetries && isRetryable(error);
        if (!canRetry) {
          updateUploadState(media.id, {
            status: "failed",
            error: error instanceof Error ? error : new Error(String(error)),
          });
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