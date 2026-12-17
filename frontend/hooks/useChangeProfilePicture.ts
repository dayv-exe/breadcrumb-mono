import { extractBackendMsg } from "@/api/models/apiResponse";
import { useModal } from "@/components/modals/ModalContext";
import { LocalMedia, createLocalMedia, createUploadable } from "@/constants/media";
import * as ImageManipulator from "expo-image-manipulator";
import { useState } from "react";
import { useUpdateProfilePicture } from "./queries/useUserApi";
import { useImagePicker } from "./useImagePicker";
import { useUploadMedia } from "./useUploadMedia";

type useChangeProfilePictureType = {
  cleanUpFn?: () => void
}

type useChangeProfilePictureState = {
  chooseFromGallery: () => void
  takeNewPhoto: () => void
  removePhoto: () => void
  isPending: boolean
}

export default function useChangeProfilePicture({ cleanUpFn }: useChangeProfilePictureType): useChangeProfilePictureState {

  const cleanUpFunction = () => {
    // to avoid conditional chaining inside try catch
    cleanUpFn?.()
  }
  const { showModal, hideModal } = useModal()
  const { mutateAsync: updateProfilePictureKey } = useUpdateProfilePicture()
  const { upload } = useUploadMedia({})
  const [isPending, setIsPending] = useState(false)

  const handleChangePic = async (image: LocalMedia) => {
    setIsPending(true)
    // crop to a centered square first
    const size = Math.min(image.width!, image.height!)
    const originX = (image.width! - size) / 2
    const originY = (image.height! - size) / 2

    const context = ImageManipulator.ImageManipulator
      .manipulate(image.raw)
      .crop({ originX, originY, width: size, height: size })

    // const original = (await context.renderAsync()).saveAsync({ format: ImageManipulator.SaveFormat.JPEG })
    const thumbnail = (await context.resize({ width: 200, height: 200 }).renderAsync()).saveAsync({ format: ImageManipulator.SaveFormat.JPEG })

    const newProfilePicture = createLocalMedia(
      (await thumbnail).uri,
      { thumbnailUri: (await thumbnail).uri }
    )

    const uploadableProfilePic = createUploadable(
      newProfilePicture.id,
      "raw",
      newProfilePicture.raw
    )

    const uploadableProfilePicThumb = createUploadable(
      newProfilePicture.id,
      "thumbnail",
      newProfilePicture.thumbnail!
    )

    try {
      const rawFile = await upload(uploadableProfilePic, "", true)
      const thumbnailFile = await upload(uploadableProfilePicThumb, "", true)

      // to avoid conditional chaining inside try catch
      await updateProfilePictureKey({
        imageKey: rawFile.storageKey,
        thumbnailKey: thumbnailFile.storageKey
      })

      cleanUpFunction()
    } catch (error) {
      showModal({
        message: extractBackendMsg(error),
        onPrimary: hideModal,
        primaryBtnText: "Ok"
      })
    }

    setIsPending(false)
  }

  const { pickFromGallery, takePhoto } = useImagePicker()

  const chooseFromGallery = () => {
    pickFromGallery({ mediaTypes: ["images"], onPictureChosen: image => handleChangePic(image) }, false)
  }

  const takeNewPhoto = () => {
    takePhoto({
      aspect: [1, 1], onPictureChosen: image => {
        handleChangePic(image)
      }
    })
  }

  const removePhoto = () => {
    updateProfilePictureKey({
      imageKey: "",
      thumbnailKey: "",
    }, {
      onSuccess() {
        cleanUpFunction()
      },
      onError() {
        showModal({
          message: "Failed to update profile picture, try again.",
          primaryBtnText: "Close",
          onPrimary: hideModal
        })
      }
    })

  }

  return {
    chooseFromGallery,
    takeNewPhoto,
    removePhoto,
    isPending
  }
}