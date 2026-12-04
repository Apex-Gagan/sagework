/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public base URL of the Cloudflare R2 bucket that serves every photo and video. */
  readonly VITE_MEDIA_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
