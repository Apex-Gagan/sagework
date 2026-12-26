import { MEDIA_BASE_URL } from '../data/content';

/**
 * Full URL of a photo or video in the R2 bucket, from its path in the bucket (usually just the
 * file name). Each segment is URL-encoded, so names keep their spaces and other characters exactly
 * as supplied.
 */
export function imageUrl(path: string): string {
  const encoded = path.replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');
  return `${MEDIA_BASE_URL}/${encoded}`;
}
