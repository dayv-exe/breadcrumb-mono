import { crumbBody } from "@/api/crumbsApi"
import { UploadablePart } from "@/constants/media"
import { usePreviewStore } from "@/utils/previewStore"
import { useUploadStore } from "@/utils/uploadStore"
import { useLocationStore } from "@/utils/useLocationStore"
import { useEffect, useState } from "react"
import { useUploadCrumbMetadataApi } from "./queries/useCrumbsApi"
import useMedia from "./useMedia"
import { useReverseGeocode } from "./useReverseGeocode"

export interface iRecipient {
  id: string,
  name: string
}

type UploadCrumbMetadataState = {
  recipients: iRecipient[]
  setRecipients: (rs: iRecipient[]) => void
  upload: () => Promise<void>
  address: string | null
}

export function useUploadCrumbMetadata(): UploadCrumbMetadataState {
  const [recipients, setRecipients] = useState<iRecipient[]>([])
  const coordinates = useLocationStore(s => s.coordinates)
  const { address, setReverseGeocodeCoordinates } = useReverseGeocode()

  useEffect(() => {
    setReverseGeocodeCoordinates(coordinates)
  }, [coordinates, setReverseGeocodeCoordinates])

  const { mutateAsync: uploadMetadata } = useUploadCrumbMetadataApi()
  const { getUploadable } = useMedia()

  const upload = async () => {
    const nonCompId = usePreviewStore.getState().noncompositeCrumbId
    const previews = usePreviewStore.getState().previews
    const uploadsSuccessful = useUploadStore.getState().queue.values().every(i => i.status === "complete")

    if (uploadsSuccessful) {
      if (recipients.length === 0) {
        throw new Error("Crumbs must have at least one recipient!")
      } else if (!coordinates || !coordinates.accuracy) {
        const err = useLocationStore.getState().error
        if (err) console.log(err)
        throw new Error("Unable to determine your location")
      }

      const crumb: crumbBody = {
        nonCompositeId: nonCompId,
        media: previews.map((m, index) => {
          const chosenPart: UploadablePart = m.filterEnabled ? "filtered" : "raw"
          const mainKey = getUploadable(m.id, chosenPart)?.storageKey
          const thumbnailKey = getUploadable(m.id, "thumbnail")?.storageKey
          if (!mainKey) {
            console.log(useUploadStore.getState().queue)
            throw new Error("Failed to get crumb upload details!")
          }
          return {
            index: index,
            url: mainKey,
            caption: m.caption,
            crumbId: m.id,
            thumbnail: thumbnailKey
          }
        }),
        receivers: recipients.map(r => r.id),
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        radius: coordinates.accuracy,
        locationSelectionManner: "gps",
        address: address ?? "",
      }

      await uploadMetadata(crumb)
    } else {
      throw new Error("Crumb media uploads must complete successfully before metadata uploads!")
    }
  };

  return {
    recipients,
    setRecipients,
    upload,
    address,
  }
}