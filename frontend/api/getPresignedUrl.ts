import axiosInstance from "@/constants/axios";
import { Uploadable, UploadablePart } from "@/constants/media";

export type PresignRequest = {
  crumbNonCompositeId: string
  file: Uploadable
  isProfilePicture: boolean
}

export type PresignedMedia = {
  localUri: string;
  contentType: string;
  storageKey: string;
  uploadUrl: string;
  fields: Record<string, string>
  part: UploadablePart
}

export type presignedUrlResponse = {
  validFile: PresignedMedia;
};

export const getPresignedUrls = async (
  presignRequest: PresignRequest
): Promise<presignedUrlResponse> => {
  const endpoint = presignRequest.isProfilePicture ? "/media?action=presign&profilePicture=true" : "/media?action=presign"
  const { data } = await axiosInstance.post<{ message: presignedUrlResponse }>(
    endpoint,
    presignRequest
  );

  return data.message
};