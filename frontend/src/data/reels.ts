/** Dr Shruti Pai's Instagram account, where the reels in The Sagework Edit come from. */
export const INSTAGRAM_PROFILE = 'https://www.instagram.com/drshrutipai/';
export const INSTAGRAM_HANDLE = '@drshrutipai';

/** DrGutsy's Instagram account. */
export const DRGUTSY_INSTAGRAM_PROFILE = 'https://www.instagram.com/dr.gutsy/';
export const DRGUTSY_INSTAGRAM_HANDLE = '@dr.gutsy';

export const reelUrl = (code: string) => `https://www.instagram.com/reel/${code}/`;
export const reelEmbedUrl = (code: string) => `${reelUrl(code)}embed/`;

/** 85 → "01:25". */
export const reelLength = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
