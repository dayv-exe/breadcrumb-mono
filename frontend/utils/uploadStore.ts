import { Uploadable, UploadablePart, UploadStatus } from "@/constants/media";
import { create } from "zustand";

const deriveKey = (id: string, part: UploadablePart): string => {
  return id + part.toString()
}

type UploadStoreType = {
  queue: ReadonlyMap<string, Uploadable>
  add: (id: string, part: UploadablePart, uri: string) => void
  remove: (id: string, part: UploadablePart) => void
  next: () => Uploadable | undefined
  get: (id: string, part: UploadablePart) => Uploadable | undefined
  updateStatus: (id: string, part: UploadablePart, status: UploadStatus, error: Error | null) => void
}

export const useUploadStore = () => create<UploadStoreType>((set, get) => {
  return {
    queue: new Map<string, Uploadable>(),
    add: (id, part, uri) => {
      const u: Uploadable = {
        uri,
        part,
        error: null,
        storageKey: "",
        status: "pending"
      }

      set({ queue: new Map(get().queue).set(deriveKey(id, part), u) })
    },
    get: (id, part) => {
      return get().queue.get(deriveKey(id, part))
    },
    next: () => {
      // returns the next pending upload
      for (const [key, uploadable] of get().queue) {
        if (uploadable.status === "pending") {
          uploadable.status = "uploading"
          set({
            queue: new Map(get().queue).set(key, uploadable)
          })
          return uploadable
        }
      }
    },
    remove: (id, part) => {
      const newQ = new Map(get().queue)
      newQ.delete(deriveKey(id, part))
      set({
        queue: newQ
      })
    },
    updateStatus: (id, part, status, error) => {
      const u = get().get(id, part)
      if (!u) return
      u.status = status
      u.error = error
      set({
        queue: new Map(get().queue).set(deriveKey(id, part), u)
      })
    }
  }
})