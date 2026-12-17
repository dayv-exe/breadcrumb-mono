import { MAX_PHOTO_EDGE } from "@/constants/appConstants";
import { Image as ImageCompressor, getFileSize } from "react-native-compressor";

const MIN_QUALITY = 0.4;
const QUALITY_STEP = 0.1;
const MIN_EDGE = 1024;

export function normalizeFileUri(path: string) {
  return path.startsWith("file://") ? path : `file://${path}`;
}

export async function sizeOfFile(uri: string): Promise<number> {
  return Number(await getFileSize(normalizeFileUri(uri)));
}

export async function compressImage(
  originalUri: string,
  maxBytes: number,
  startQuality = 0.75,
): Promise<string> {
  const originalSize = await sizeOfFile(originalUri);

  if (originalSize <= maxBytes) return originalUri;

  let edge = MAX_PHOTO_EDGE;
  let quality = startQuality;

  while (true) {
    const result = await ImageCompressor.compress(originalUri, {
      compressionMethod: "manual",
      maxWidth: edge,
      maxHeight: edge,
      quality,
      output: "jpg",
    });
    const size = await sizeOfFile(result);

    if (size <= maxBytes) return result;

    if (quality - QUALITY_STEP >= MIN_QUALITY) {
      quality -= QUALITY_STEP;
    } else if (edge * 0.8 >= MIN_EDGE) {
      edge = Math.round(edge * 0.8);
      quality = startQuality;
    } else {
      return size < originalSize ? result : originalUri;
    }
  }
}