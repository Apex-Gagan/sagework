/** Dr Shruti Pai's Instagram account, where the reels in The Sagework Edit come from. */
export const INSTAGRAM_PROFILE = 'https://www.instagram.com/drshrutipai/';

export interface Reel {
  /** Shortcode from the reel's address, instagram.com/reel/<code>/. */
  code: string;
  /** What the reel is about, for screen readers. */
  title: string;
  /**
   * The reel's video file in the R2 bucket. With one, the reel plays by itself, muted, while on
   * screen. Without one, Instagram's own player stands in, which only plays when tapped.
   */
  file?: string;
}

/** Reels from @drshrutipai, chosen for production quality (all 720 × 1280). */
export const REELS: Reel[] = [
  { code: 'DgZ724uDUWU', title: 'Meet Simply Sage: what science, soul and space mean to us' },
  { code: 'DgfPZwrm9GJ', title: 'The space around you: how your surroundings shape how you feel' },
  { code: 'DW0rjDmO2cr', title: 'Your health may be simpler than you think' },
  { code: 'DXL2ZeLO2C3', title: 'Constipation that won’t quit? Learn about IBS-C' },
  { code: 'DWI6T4qPCSW', title: 'Foresting into being' },
  { code: 'DYO1PLuuA8T', title: 'Gut-soothing carrot and beetroot soup' },
];

export const reelUrl = (code: string) => `https://www.instagram.com/reel/${code}/`;
