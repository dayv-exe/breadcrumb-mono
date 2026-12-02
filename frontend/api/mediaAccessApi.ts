import axiosInstance from "@/constants/axios"
import { LocalMedia } from "@/constants/media"

export type MediaAccessResponse = {
  url: string
  expiresAt: string
}

export const getCrumbMedia = async (crumbId: string, sentCrumb?: boolean): Promise<Map<number, LocalMedia> | null> => {
  if (!crumbId) {
    return null
  }
  const { data } = await axiosInstance.get<{ message: Map<number, LocalMedia> }>(`/media?action=sign&id=${crumbId}&sent=${sentCrumb}`)

  return data.message
}