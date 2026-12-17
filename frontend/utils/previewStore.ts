import { LocalMedia } from "@/constants/media";
import { create } from "zustand";

export type PreviewState = {
  previews: LocalMedia[];
  isRecording: boolean;
  noncompositeCrumbId: string;
};

export const initialPreviewState = (): PreviewState => ({
  previews: [],
  isRecording: false,
  noncompositeCrumbId: "",
});

export const usePreviewStore = create<PreviewState>()(() => initialPreviewState());