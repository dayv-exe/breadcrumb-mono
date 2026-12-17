import { extractBackendMsg } from '@/api/models/apiResponse';
import { Uploadable } from '@/constants/media';
import { usePreviewStore } from '@/utils/previewStore';
import { useUploadStore } from '@/utils/uploadStore';
import { useEffect, useRef } from 'react';
import useMedia, { uploadKey } from './useMedia';
import { useUploadMedia } from './useUploadMedia';

interface UsePreemptiveUploadWorkerOptions {
  concurrency?: number;
  enabled?: boolean;
  maxRetries?: number;
  baseRetryDelayMs?: number;
  maxRetryDelayMs?: number;
}


export function usePreemptiveUploadWorker({
  concurrency = 3,
  enabled = true,
  maxRetries = 3,
  baseRetryDelayMs = 1000,
  maxRetryDelayMs = 30000,
}: UsePreemptiveUploadWorkerOptions) {
  const queue = useUploadStore((s) => s.queue);
  const nonCompId = usePreviewStore((s) => s.noncompositeCrumbId);

  const { upload } = useUploadMedia({});
  const activeRef = useRef<Set<string>>(new Set());
  const { next } = useMedia()

  useEffect(() => {
    if (!enabled) return;

    const active = activeRef.current;

    // forget items that have been removed or failed to upload in the last loop
    const liveIds = new Set(
      useUploadStore.getState().queue.values().filter((u) => u.status !== "failed").map(i => uploadKey(i.id, i.part)),
    );
    for (const id of active) {
      if (!liveIds.has(id)) active.delete(id);
    }

    const start = async (item: Uploadable) => {
      const id = uploadKey(item.id, item.part)
      if (active.has(id)) {
        console.log(`already pumped ${id}`)
        return
      }
      active.add(id);

      try {
        await upload(item, nonCompId);
      } catch (error) {
        console.error(
          `upload failed for ${id}:`,
          extractBackendMsg(error),
        );
      }

      active.delete(id);
      pump();
    };

    const pump = () => {
      console.log(`pump called! active: ${active.size} concurrency: ${concurrency}`)
      while (active.size < concurrency) {
        const item = next();
        if (!item) break;
        void start(item);
      }
    };

    pump();
  }, [concurrency, enabled, nonCompId, queue, upload, maxRetries, baseRetryDelayMs, maxRetryDelayMs, next]);
}