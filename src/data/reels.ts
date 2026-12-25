/** Dr Shruti Pai's Instagram account, where the reels in The Sagework Edit come from. */
export const INSTAGRAM_PROFILE = 'https://www.instagram.com/drshrutipai/';
export const INSTAGRAM_HANDLE = '@drshrutipai';

/** DrGutsy's Instagram account. */
export const DRGUTSY_INSTAGRAM_PROFILE = 'https://www.instagram.com/dr.gutsy/';
export const DRGUTSY_INSTAGRAM_HANDLE = '@dr.gutsy';

export interface Reel {
  /** Shortcode from the reel's address, instagram.com/reel/<code>/. */
  code: string;
  /** Short title, shown on the card. */
  title: string;
  /** Topic, shown as a tag on the card. */
  tag: string;
  /** Length in seconds. */
  seconds: number;
  /**
   * The reel's video file in the R2 bucket. With one, the reel plays by itself, muted, when it
   * reaches the front of the arc, and plays with sound when tapped.
   */
  file?: string;
  /** Cover image in the R2 bucket, for a reel without a `file`. */
  poster?: string;
}

/**
 * Reels from @drshrutipai, newest first, posted 8 to 18 December 2026. Picked for a cover that shows
 * Dr Pai, since a plain title card looks empty on the row. A reel with neither a `file` nor a `poster`
 * shows Instagram's own player, cropped to the reel. That player only plays reels with original audio:
 * one with licensed music shows "Watch on Instagram" instead, so leave those out.
 */
export const REELS: Reel[] = [
  { code: 'DhFxgUTimUV', title: 'Understanding IBS-C', tag: 'Gut health', seconds: 71 },
  { code: 'DhAlnn0jeRP', title: 'Pairing Iron-Rich Foods', tag: 'Nutrition', seconds: 8 },
  { code: 'Dg4xsHSlE3O', title: 'Making Bone Broth', tag: 'Recipe', seconds: 73 },
  { code: 'Dg2M0lrDz3l', title: 'What Are Postbiotics?', tag: 'Microbiome', seconds: 53 },
  { code: 'DgxDnBumWRX', title: 'Your Gut and Liver', tag: 'Digestion', seconds: 68 },
  { code: 'Dgr2R2VFQPR', title: 'Gut and Eye Health', tag: 'Wellbeing', seconds: 43 },
];

export const reelUrl = (code: string) => `https://www.instagram.com/reel/${code}/`;
export const reelEmbedUrl = (code: string) => `${reelUrl(code)}embed/`;

/** 85 → "01:25". */
export const reelLength = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
