import type { CutoutCrop } from './cutout.worker';

export type { CutoutCrop };

/** One cut-out per photo and crop for the life of the page, however often its section remounts. */
const cache = new Map<string, Promise<ImageBitmap>>();

function run(src: string, crop: CutoutCrop): Promise<ImageBitmap> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./cutout.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<{ bitmap?: ImageBitmap; error?: string }>) => {
      worker.terminate();
      if (data.bitmap) resolve(data.bitmap);
      else reject(new Error(data.error));
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message));
    };
    worker.postMessage({ url: src, crop });
  });
}

/**
 * The photo at `src` with its plain studio backdrop removed, cropped to `crop` (fractions of the
 * photo). Made off the main thread by cutout.worker.ts. Rejects where the browser cannot (no
 * OffscreenCanvas, or the bucket refuses CORS), and is then tried again on the next call.
 */
export function cutoutBitmap(src: string, crop: CutoutCrop): Promise<ImageBitmap> {
  const key = `${src}#${crop.x},${crop.y},${crop.w},${crop.h}`;
  let job = cache.get(key);
  if (!job) {
    job = run(src, crop);
    job.catch(() => cache.delete(key));
    cache.set(key, job);
  }
  return job;
}
