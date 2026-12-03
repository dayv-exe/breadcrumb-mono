import { crumbBody } from "@/api/crumbsApi"
import { useMediaStore } from "@/utils/mediaStore"
import { useLocationStore } from "@/utils/useLocationStore"
import { useEffect, useState } from "react"
import { useUploadCrumbMetadataApi } from "./queries/useCrumbsApi"
import { useReverseGeocode } from "./useReverseGeocode"
import { useUploadStore } from "./useUploadStore"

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
  const nonCompId = useMediaStore(s => s.noncompositeCrumbId)
  const { failed: uploadFailed, success: uploadsSuccessful } = useUploadStore()
  const queue = useMediaStore(s => s.media)

  useEffect(() => {
    setReverseGeocodeCoordinates(coordinates)
  }, [coordinates, setReverseGeocodeCoordinates])

  const { mutateAsync: uploadMetadata } = useUploadCrumbMetadataApi()

  const upload = async () => {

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
        media: queue.map((m, index) => (
          {
            index: index,
            type: m.type,
            caption: m.caption,
            url: m.uploadState.rawStorageKey!,
            thumbnail: m.uploadState.thumbnailStorageKey,
          }
        )),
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