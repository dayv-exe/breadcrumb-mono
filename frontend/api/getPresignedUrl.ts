import axiosInstance from "@/constants/axios";
import { LocalMedia, MediaType } from "@/constants/media";

export type PresignRequest = {
  crumbNonCompositeId: string
  files: LocalMedia[]
}

export type PresignedMedia = {
  raw: PresignedFile
  filtered?: PresignedFile
  thumbnail?: PresignedFile
  type: MediaType
}

export type PresignedFile = {
  fileName: string;
  type: MediaType
  contentType: string;
  storageKey: string;
  uploadUrl: string;
  fields: Record<string, string>
};

export type presignedUrlResponse = {
  validFiles: PresignedMedia[];
};

export const getPresignedUrls = async (
  presignRequest: PresignRequest
): Promise<presignedUrlResponse> => {
  const endpoint = presignRequest.files[0].type === "profilePhoto" ? "/media?action=presign&profilePicture=true" : "/media?action=presign"
  const { data } = await axiosInstance.post<{ message: presignedUrlResponse }>(
    endpoint,
    presignRequest
  );

  return data.message
};