import axiosInstance from "@/constants/axios";
import { MediaData } from "@/constants/media";

export async function deleteDraftMedia(mediaData: MediaData[]) {
  const storageKeys: string[] = []
  mediaData.forEach(data => {
    if (data.uploadState.storageKey) storageKeys.push(data.uploadState.storageKey)
    if (data.uploadState.thumbnailStorageKey) storageKeys.push(data.uploadState.thumbnailStorageKey)
  })
  if (storageKeys.length === 0) {
    return ""
  }

  const { data } = await axiosInstance.post<{ message: string }>("/media?action=delete", { storageKeys: storageKeys })

  return data.message
}