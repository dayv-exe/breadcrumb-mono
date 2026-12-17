import { MAX_PREVIEW_MEDIA, MAX_VIDEO_DURATION_MILLISECONDS } from "@/constants/appConstants";
import { createLocalMedia } from "@/constants/media";
import { applyFilmLook } from "@/utils/applyFilmLook";
import { normalizeFileUri } from "@/utils/imageCompression";
import { usePreviewStore } from "@/utils/previewStore";
import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { createVideoThumbnail } from "react-native-compressor";
import {
  cancelAnimation,
  Easing,
  SharedValue,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  Camera,
  CameraDevice,
  CameraDeviceFormat,
  useCameraDevice,
  VideoFile
} from "react-native-vision-camera";
import { scheduleOnRN } from "react-native-worklets";
import { useShallow } from "zustand/shallow";
import useMedia from "./useMedia";

type useCameraReturnType = {
  flipCamera: () => void;
  takePhoto: (shutterSignal: SharedValue<number>) => void;
  setUseFlash: (s: "on" | "off") => void;
  startRecording: () => void;
  stopRecording: () => void;

  recordingProgress: SharedValue<number>;
  zoomLevel: SharedValue<number>;
  format: CameraDeviceFormat | undefined;

  activeCamera: CameraDevice | null;
  cameraRef: React.RefObject<Camera | null>;
  useFlash: "on" | "off";
};

export function useCamera(): useCameraReturnType {
  const { previews } = usePreviewStore(
    useShallow(s => ({
      previews: s.previews,
    }))
  );
  const { setIsRecording, add, updateFilteredUri } = useMedia()
  const mediaPrevLen = useRef(previews.length)
  useEffect(() => {
    mediaPrevLen.current = previews.length
  }, [previews])

  const backCamera = useCameraDevice("back");
  const frontCamera = useCameraDevice("front");

  const shouldAutoRestart = useRef(false);

  const [cameraPosition, setCameraPosition] = useState<"back" | "front">("back");

  // Falls back to the other camera if the preferred one isn't available
  const activeCamera: CameraDevice | null =
    (cameraPosition === "back"
      ? backCamera ?? frontCamera
      : frontCamera ?? backCamera) ?? null;

  const recordingProgress = useSharedValue(0);
  const zoomLevel = useSharedValue(activeCamera?.neutralZoom ?? 1);
  const format = useMemo(() => {
    return activeCamera?.formats.find(
      (f) => f.videoWidth === 1920 && f.videoHeight === 1080 && f.maxFps >= 28,
    );
  }, [activeCamera]);

  function flipCamera() {
    if (!backCamera || !frontCamera) return;

    const next = cameraPosition === "back" ? "front" : "back";
    const nextCamera = next === "back" ? backCamera : frontCamera;

    setCameraPosition(next);
    zoomLevel.value = nextCamera.neutralZoom ?? 1;
  }

  async function stopRecording(autoRestart = false) {
    if (!cameraRef.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)
    autoRestart = autoRestart && mediaPrevLen.current + 1 < MAX_PREVIEW_MEDIA
    if (!autoRestart) {
      setIsRecording(false);
      zoomLevel.value = activeCamera?.neutralZoom ?? 1;
    }
    try {
      shouldAutoRestart.current = autoRestart;
      cancelAnimation(recordingProgress);
      recordingProgress.value = 0;
      await cameraRef.current.stopRecording();
    } catch (error) {
      shouldAutoRestart.current = false;
      console.error("Error stopping recording:", error);
    }
  }

  async function startRecording() {
    if (cameraRef.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)
      try {
        setIsRecording(true);
        recordingProgress.value = 0;

        recordingProgress.value = withTiming(
          1,
          {
            duration: MAX_VIDEO_DURATION_MILLISECONDS,
            easing: Easing.linear,
          },
          (finished) => {
            if (finished) {
              scheduleOnRN(stopRecording, true);
            }
          },
        );

        cameraRef.current.startRecording({
          flash: useFlash,
          fileType: "mp4",
          videoCodec: "h265",
          onRecordingFinished: async (video: VideoFile) => {
            const path = normalizeFileUri(video.path);
            const thumbnail = normalizeFileUri(await (await createVideoThumbnail(path)).path);
            const newMedia = createLocalMedia(
              path,
              {
                thumbnailUri: thumbnail,
                width: video.width,
                height: video.height,
              }
            )

            add(newMedia)
            if (shouldAutoRestart.current) {
              shouldAutoRestart.current = false;
              startRecording();
            } else {
              // setShowMediaPreview(true)
            }
          },
          onRecordingError: (error) => {
            console.error("Recording error:", error);
          },
        });
      } catch (error) {
        console.error("Error starting recording:", error);
      }
    }
  }

  const cameraRef = useRef<Camera>(null);

  async function takeNormalPhoto(shutterSignal: SharedValue<number>) {
    if (cameraRef.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)
      try {
        const photo = await cameraRef.current.takePhoto({
          flash: useFlash,
          enableShutterSound: false
        });
        shutterSignal.set(shutterSignal.get() + 1)
        const lm = createLocalMedia(
          normalizeFileUri(photo.path),
          {
            width: photo.width,
            height: photo.height,
          }
        )

        add(lm)
        const filteredPhoto = await applyFilmLook(photo.path)
        updateFilteredUri(lm.id, filteredPhoto.uri)
      } catch (error) {
        console.error("Error taking photo:", error);
      }
    }
  }

  async function takePhoto(shutterSignal: SharedValue<number>) {
    takeNormalPhoto(shutterSignal)
  }

  const [useFlash, setUseFlash] = useState<"on" | "off">("off");

  return {
    flipCamera,
    activeCamera,
    cameraRef,
    setUseFlash,
    takePhoto,
    useFlash,
    format,
    recordingProgress,
    zoomLevel,
    startRecording,
    stopRecording,
  };
}
