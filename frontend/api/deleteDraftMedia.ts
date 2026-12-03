import axiosInstance from "@/constants/axios";
import { LocalMedia } from "@/constants/media";

export async function deleteDraftMedia(LocalMedias: LocalMedia[]) {
  const storageKeys: string[] = []
  LocalMedias.forEach(file => {
    if (file.uploadState.rawStorageKey) storageKeys.push(file.uploadState.rawStorageKey)
    if (file.uploadState.thumbnailStorageKey) storageKeys.push(file.uploadState.thumbnailStorageKey)
  })
  if (storageKeys.length === 0) {
    return ""
  }

  const { data } = await axiosInstance.post<{ message: string }>("/media?action=delete", { storageKeys: storageKeys })

  return data.message
}