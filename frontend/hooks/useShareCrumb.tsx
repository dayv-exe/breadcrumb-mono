import CrumbsUploadingIndicator from "@/components/crumbs/CrumbsUploadingIndicator"
import { useModal } from "@/components/modals/ModalContext"
import { useUploadStore } from "@/utils/uploadStore"
import { useEffect, useRef, useState } from "react"
import useMedia from "./useMedia"
import { iRecipient, useUploadCrumbMetadata } from "./useUploadCrumbMetadata"

interface ShareCrumbOptions {
  onError: (error: unknown) => void
  onSuccess: () => void
}

interface ShareCrumbState {
  share: () => void
  recipients: iRecipient[]
  setRecipients: (rs: iRecipient[]) => void
  address: string | null
  isPending: boolean
}

function ShareProgress() {
  const totalCount = useUploadStore(s => s.queue.size)
  const uploadedCount = useUploadStore(
    s => s.queue.values().filter(u => u.status === "complete").toArray().length
  )
  return (
    <CrumbsUploadingIndicator totalCount={totalCount} uploadedCount={uploadedCount} />
  )
}

export function useShareCrumb({ onError, onSuccess }: ShareCrumbOptions): ShareCrumbState {
  const queue = useUploadStore(q => q.queue)
  const { clear: clearMedia, retryAllFailedUploads } = useMedia()
  const mediaUploadComplete = queue.values().every(m => m.status === "complete")
  const mediaUploadFailed = queue.values().some(m => m.status === "failed")

  const {
    upload: uploadCrumbMetadata,
    address,
    recipients,
    setRecipients,
  } = useUploadCrumbMetadata()

  const sharingRef = useRef(false)
  const { hideModal, showModal } = useModal()
  const [isPending, setIsPending] = useState(false)

  useEffect(() => {
    const sharingComplete = () => {
      hideModal()
      sharingRef.current = false
      setIsPending(false)
      clearMedia()
      onSuccess()
    }

    const sharingFailed = (err: unknown) => {
      sharingRef.current = false
      hideModal()
      setIsPending(false)
      onError(err)
    }
    const observePatiently = async () => {
      if (!sharingRef.current) return
      if (mediaUploadComplete) {
        // after all media has been uploaded, upload the metadata
        try {
          await uploadCrumbMetadata()
        } catch (err) {
          // if failed to upload meta data
          sharingFailed(err)
          return
        }
        // done finish close
        sharingComplete()
      } else if (mediaUploadFailed) {
        // failed to upload media
        sharingFailed("Upload failed!")
      }
    }

    observePatiently()
  }, [sharingRef, mediaUploadComplete, uploadCrumbMetadata, mediaUploadFailed, showModal, hideModal, onSuccess, onError, clearMedia])

  const share = () => {
    console.log(useUploadStore.getState().queue)
    if (mediaUploadFailed) {
      retryAllFailedUploads()
    }
    sharingRef.current = true
    setIsPending(true)
    showModal({
      content: (
        <ShareProgress />
      )
    })
  }

  return {
    share,
    address,
    recipients,
    setRecipients,
    isPending,
  }
}