import axiosInstance from "@/constants/axios";
import { LocalMediaFile } from "@/constants/media";

export async function deleteDraftMedia(LocalMediaFiles: LocalMediaFile[]) {
  const storageKeys: string[] = []
  LocalMediaFiles.forEach(file => {
    if (file.uploadState.storageKey) storageKeys.push(file.uploadState.storageKey)
    if (file.uploadState.thumbnailStorageKey) storageKeys.push(file.uploadState.thumbnailStorageKey)
  })
  if (storageKeys.length === 0) {
    return ""
  }

  const { data } = await axiosInstance.post<{ message: string }>("/media?action=delete", { storageKeys: storageKeys })

  return data.message
}