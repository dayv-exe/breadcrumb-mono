import { Uploadable } from "@/constants/media";
import { create } from "zustand";

export type UploadState = {
  queue: ReadonlyMap<string, Uploadable>;
};

export const initialUploadState = (): UploadState => ({
  queue: new Map<string, Uploadable>(),
});

export const useUploadStore = create<UploadState>()(() => initialUploadState());