import { deleteDraftMedia } from "@/api/deleteDraftMedia";
import { MAX_PREVIEW_MEDIA } from "@/constants/appConstants";
import { LocalMedia, Uploadable, UploadablePart, UploadStatus } from "@/constants/media";
import { initialPreviewState, usePreviewStore } from "@/utils/previewStore";
import { initialUploadState, useUploadStore } from "@/utils/uploadStore";
import { v4 as uuidv4 } from "uuid";

export const uploadKey = (id: string, part: UploadablePart): string => `${id}:${part}`;

export type UseMediaState = {
  setIsRecording: (isRecording: boolean) => void
  add: (item: LocalMedia) => void
  remove: (id: string) => void
  clear: () => void
  updateMediaCaption: (id: string, text: string) => void
  updateFilteredUri: (id: string, uri: string) => void
  toggleFilter: (id: string) => void

  next: () => Uploadable | undefined
  getUploadable: (id: string, part: UploadablePart) => Uploadable | undefined
  updateStatus: (
    id: string,
    part: UploadablePart,
    status: UploadStatus,
    error: Error | null,
    storageKey?: string
  ) => void
  retryAllFailedUploads: () => void
}

const updateMediaItem = (id: string, patch: (m: LocalMedia) => LocalMedia) =>
  usePreviewStore.setState((s) => ({
    previews: s.previews.map((m) => (m.id === id ? patch(m) : m)),
  }))

const updateQueue = (mutate: (q: Map<string, Uploadable>) => void) =>
  useUploadStore.setState((s) => {
    const q = new Map(s.queue)
    mutate(q)
    return { queue: q }
  })

const enqueue = (id: string, part: UploadablePart, uri: string) =>
  updateQueue((q) => {
    const key = uploadKey(id, part)
    const existing = q.get(key)
    if (existing && existing.uri === uri) {
      console.log(`${key} already exists!`)
      return
    }
    q.set(key, { id, part, uri, error: null, storageKey: "", status: "pending" })
  })

const dequeue = (id: string, part: UploadablePart) => {
  updateQueue((q) => q.delete(uploadKey(id, part)))
  deleteDraftMedia([
    useUploadStore.getState().queue.get(uploadKey(id, part))?.storageKey ?? ""
  ])
}

export const mediaActions: UseMediaState = {
  setIsRecording: (isRecording) => usePreviewStore.setState({ isRecording }),

  add: (item) => {
    const { previews, noncompositeCrumbId } = usePreviewStore.getState()
    if (previews.length >= MAX_PREVIEW_MEDIA) {
      console.log("preview full not adding any more!")
      return
    }

    const crumbId =
      previews.length === 0 || noncompositeCrumbId === "" ? uuidv4() : noncompositeCrumbId

    usePreviewStore.setState({ previews: [...previews, item], noncompositeCrumbId: crumbId })

    enqueue(item.id, "raw", item.raw)
  },

  remove: (id) => {
    usePreviewStore.setState((s) => {
      const previews = s.previews.filter((m) => m.id !== id)
      dequeue(id, "raw")
      dequeue(id, "filtered")
      return {
        previews,
        noncompositeCrumbId: previews.length === 0 ? "" : s.noncompositeCrumbId,
      }
    })
  },

  clear: () => {
    const keys: string[] = []
    useUploadStore.getState().queue.forEach((uploadable, _) => {
      keys.push(uploadable.storageKey)
    })
    deleteDraftMedia(keys)

    usePreviewStore.setState(initialPreviewState())
    useUploadStore.setState(initialUploadState())
  },

  updateMediaCaption: (id, text) => updateMediaItem(id, (m) => ({ ...m, caption: text })),

  updateFilteredUri: (id, uri) => {
    updateMediaItem(id, (m) => ({ ...m, filtered: uri }))
    enqueue(id, "filtered", uri)
  },

  toggleFilter: (id) => {
    updateMediaItem(id, (m) => ({ ...m, filterEnabled: !m.filterEnabled }))
  },

  getUploadable: (id, part) => useUploadStore.getState().queue.get(uploadKey(id, part)),

  next: () => {
    console.log("next called!")
    const queue = useUploadStore.getState().queue
    for (const [key, u] of queue) {
      console.log(`in next found ${key} with status of ${u.status}`)
      if (u.status === "pending") {
        const next: Uploadable = { ...u, status: "uploading" }
        useUploadStore.setState({ queue: new Map(queue).set(key, next) })
        return next
      }
    }
    return undefined
  },

  updateStatus: (id, part, status, error, storageKey) =>
    useUploadStore.setState((s) => {
      const key = uploadKey(id, part)
      const u = s.queue.get(key)
      if (!u || u.status === "complete" || u.status === "pending") return s
      return {
        queue: new Map(s.queue).set(key, {
          ...u,
          status,
          error,
          storageKey: storageKey ?? u.storageKey,
        }),
      }
    }),

  retryAllFailedUploads: () => {
    const q: Map<string, Uploadable> = new Map()

    useUploadStore.getState().queue.entries().filter(([_, u]) => u.status === "failed").forEach(([id, uploadable]) => {
      q.set(id, { ...uploadable, status: "pending" })
    })

    useUploadStore.setState({ queue: q })
  },
}

export default function useMedia(): UseMediaState {
  return mediaActions
}