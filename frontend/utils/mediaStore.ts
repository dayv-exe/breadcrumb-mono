import { MAX_PREVIEW_MEDIA } from "@/constants/appConstants";
import {
  LocalMedia,
  UploadState
} from "@/constants/media";
import { v4 as uuidv4 } from "uuid";
import { create } from "zustand";

export type EditingMode = "none" | "crop" | "text" | "sticker";

type MediaState = {
  media: LocalMedia[];
  isRecording: boolean;
  noncompositeCrumbId: string

  setIsRecording: (isRecording: boolean) => void;

  add: (item: LocalMedia) => void;
  updateMediaCaption: (id: string, text: string) => void;
  updateFilteredUri: (id: string, uri: string) => void
  remove: (id: string) => void;
  clear: () => void;

  next: () => LocalMedia | undefined;
  updateUploadState: (id: string, patch: UploadState) => void;
  getUploadState: (id: string) => UploadState | undefined

  uploadedFiles: ReadonlySet<string>
  addUploadedFile: (path: string) => void
  toggleFilter: (id: string) => void
};

const initialState = {
  media: [],
  isRecording: false,
  noncompositeCrumbId: "",
  uploadedFiles: new Set<string>()
};

export const useMediaStore = create<MediaState>((set, get) => {
  return {
    ...initialState,

    noncompositeCrumbId: "",

    setIsRecording: (isRecording) => set({ isRecording }),

    add: (item) => {
      if (get().media.length >= MAX_PREVIEW_MEDIA) return

      let newId = get().noncompositeCrumbId
      if (get().media.length === 0 || newId === "") {
        newId = uuidv4()
      }
      item.uploadState = {
        error: null,
        status: "pending",

      }
      set((state) => ({ media: [...state.media, item], noncompositeCrumbId: newId }))
    },

    remove: (id) => {
      let newId = get().noncompositeCrumbId
      if (get().media.length === 1) {
        newId = ""
      }

      const localMedia = get().media.find((i) => i.id !== id)

      set((state) => {
        // delete removed media's files from uploaded file tracking set
        const newList = new Set(state.uploadedFiles)
        if (localMedia) {
          newList.delete(localMedia.raw)
          newList.delete(localMedia.filtered ?? "")
          newList.delete(localMedia.thumbnail ?? "")
        }

        return {
          media: state.media.filter((i) => i.id !== id),
          noncompositeCrumbId: newId,
          uploadedFiles: newList,
        }
      })
    },

    updateMediaCaption: (id, text) => {
      set(state => ({
        media: state.media.map(m => (m.id === id ? { ...m, caption: text } : m))
      }))
    },

    updateFilteredUri: (id, uri) => {
      set(state => ({
        media: state.media.map(m => (m.id === id) ? {
          ...m, filtered: uri, uploadState: { ...m.uploadState, status: "pending" }
        } : m)
      }))

      console.log(get().media.map(m => m.filtered))
    },

    addUploadedFile: (path) => {
      set(s => ({
        uploadedFiles: new Set(s.uploadedFiles).add(path)
      }))
    },

    clear: () => set(initialState),

    next: () => get().media.find((i) => i.uploadState.status === "pending"),

    getUploadState: (id) => get().media.find(m => m.id === id)?.uploadState,
    updateUploadState: (id, patch) =>
      set((state) => ({
        media: state.media.map((i) => (i.id === id ? { ...i, uploadState: patch } : i)),
      })),

    toggleFilter: (id) => {
      set(s => ({
        media: s.media.map(m => m.id === id ? {
          ...m, filterEnabled: !m.filterEnabled
        } : m)
      }))
    }
  }
})