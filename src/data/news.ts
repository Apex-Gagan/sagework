import type { Entry } from './entry';

/**
 * News, media coverage and announcements on News & Media, newest first. While the list is empty the
 * page shows its placeholder. Entries are written like those in articles.ts, with the outlet as
 * `source`.
 */
export const NEWS: Entry[] = [];

export interface Podcast {
  /** From the episode's YouTube address, youtube.com/watch?v=<videoId>. */
  videoId: string;
  title: string;
  guest: string;
  show: string;
  /** The YouTube channel it is on. */
  channel: string;
  description: string;
}

/** Podcast episodes on News & Media, newest first. */
export const PODCASTS: Podcast[] = [
  {
    videoId: 'Ep8o_8JPGUI',
    title: 'Gut, Growth and Guidance',
    guest: 'Dr Shruti Pai',
    show: 'Expressions Podcast',
    channel: 'The New Indian Express',
    description:
      'Dr Shruti Pai joins The New Indian Express’s Expressions Podcast to talk about the gut, growth and guidance.',
  },
];
