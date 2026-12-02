import axiosInstance from "@/constants/axios"
import { LocalMediaFile } from "@/constants/media"

export type MediaAccessResponse = {
  url: string
  expiresAt: string
}

export const getCrumbMedia = async (crumbId: string, sentCrumb?: boolean): Promise<Map<number, LocalMediaFile> | null> => {
  if (!crumbId) {
    return null
  }
  const { data } = await axiosInstance.get<{ message: Map<number, LocalMediaFile> }>(`/media?action=sign&id=${crumbId}&sent=${sentCrumb}`)

  return data.message
}