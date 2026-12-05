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
 * Reels from @drshrutipai, chosen for production quality (all 720 × 1280). A reel with neither a
 * `file` nor a `poster` shows Instagram's own player, cropped to the reel.
 */
export const REELS: Reel[] = [
  { code: 'DgZ724uDUWU', title: 'Meet Simply Sage', tag: 'Our story', seconds: 36 },
  { code: 'DgfPZwrm9GJ', title: 'The Space Around You', tag: 'Environment', seconds: 40 },
  { code: 'DW0rjDmO2cr', title: 'Simpler Than You Think', tag: 'Wellbeing', seconds: 85 },
  { code: 'DXL2ZeLO2C3', title: 'Learn About IBS-C', tag: 'Gut health', seconds: 74 },
  { code: 'DWI6T4qPCSW', title: 'Foresting Into Being', tag: 'Nature', seconds: 79 },
  { code: 'DYO1PLuuA8T', title: 'Carrot Beetroot Soup', tag: 'Recipe', seconds: 81 },
];

export const reelUrl = (code: string) => `https://www.instagram.com/reel/${code}/`;
export const reelEmbedUrl = (code: string) => `${reelUrl(code)}embed/`;

/** 85 → "01:25". */
export const reelLength = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
