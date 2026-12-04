import { imageUrl } from '../lib/imageUrl';

/**
 * Every photograph and video on the site, by section. The files live in the root of the Cloudflare
 * R2 bucket (VITE_MEDIA_BASE_URL) under the names the client supplied. To fill a slot, upload the
 * file there and give the slot its `file` name. A slot without a file shows a labelled placeholder.
 */
export interface MediaSlot {
  kind: 'image' | 'video';
  /** What the slot is for, shown on the placeholder. */
  label: string;
  /** Width / height, used by the placeholder before a file exists. */
  ratio?: string;
  src?: string;
  poster?: string;
  alt?: string;
}

interface Fill {
  /** File name in the R2 bucket. */
  file?: string;
  alt?: string;
}

const slot =
  (kind: MediaSlot['kind']) =>
  (label: string, ratio?: string, { file, alt }: Fill = {}): MediaSlot => ({
    kind,
    label,
    ratio,
    src: file ? imageUrl(file) : undefined,
    alt,
  });
const image = slot('image');
const video = slot('video');

/** Founder portrait. macOS put a narrow no-break space before "PM" in the name. */
const PORTRAIT = 'Screenshot 2026-12-03 at 4.18.09 PM.png';

export const MEDIA = {
  // Home
  'home-hero': video('Home · hero, full width', undefined, { file: '1203.mov' }),
  'home-founder': image('Home · Dr Shruti Pai portrait', '4 / 5', {
    file: PORTRAIT,
    alt: 'Dr Shruti Pai',
  }),
  'edit-reel-1': video('Sagework Edit · Sagework reel', '9 / 16'),
  'edit-reel-2': video('Sagework Edit · DrGutsy reel', '9 / 16'),
  'edit-reel-3': video('Sagework Edit · Sagework reel', '9 / 16'),
  'edit-reel-4': video('Sagework Edit · DrGutsy reel', '9 / 16'),
  'edit-reel-5': video('Sagework Edit · Sagework reel', '9 / 16'),
  'edit-reel-6': video('Sagework Edit · DrGutsy reel', '9 / 16'),

  // About
  'founder-banner': image('Founder · banner cut-out', '701 / 926', {
    file: 'founder-cutout.webp',
    alt: 'Dr Shruti Pai, Founder and Director of Sagework',
  }),
  'founder-portrait': image('Founder · portrait', '4 / 5', {
    file: PORTRAIT,
    alt: 'Dr Shruti Pai',
  }),
  'founder-gallery-1': image('Founder · gallery 1', '3 / 4', {
    file: 'PHOTO-2026-11-26-21-09-05.jpg',
    alt: 'Dr Shruti Pai outdoors in a pale blue suit',
  }),
  'founder-gallery-2': image('Founder · gallery 2', '3 / 4', {
    file: 'PHOTO-2026-11-26-21-09-08 2.jpg',
    alt: 'Dr Shruti Pai beside a pool under a flowering tree',
  }),
  'founder-gallery-3': image('Founder · gallery 3', '3 / 4', {
    file: 'PHOTO-2026-11-26-21-09-05 2.jpg',
    alt: 'Dr Shruti Pai in an orange dress in a garden',
  }),

  // Our Approach. The triad pictures sit inside the SAGE Triad droplets.
  'triad-biology': image('SAGE Triad · Biology', '1 / 1', {
    file: 'triad-biology.webp',
    alt: 'A scientist examining a plant sample in a laboratory',
  }),
  'triad-environment': image('SAGE Triad · Environment', '1 / 1', {
    file: 'triad-environment.webp',
    alt: 'Woodland stretching to the horizon under a cloudy sky',
  }),
  'triad-behaviour': image('SAGE Triad · Behaviour', '1 / 1', {
    file: 'triad-behaviour.webp',
    alt: 'A father and child sitting together by a lake',
  }),
  'sense-sight': video('Five Senses · Sight', '4 / 3', { file: 'timelapse day to night.mp4' }),
  'sense-sound': video('Five Senses · Sound', '4 / 3', { file: 'sound .mp4' }),
  'sense-smell': video('Five Senses · Smell', '4 / 3', { file: 'smell website.mp4' }),
  'sense-taste': video('Five Senses · Taste', '4 / 3', { file: 'Taste website.mp4' }),
  'sense-touch': video('Five Senses · Touch', '4 / 3', { file: 'touch website.mp4' }),

  // DrGutsy
  'gutsy-character': image('DrGutsy · artwork', '1087 / 1447', {
    file: 'Garden Workspace Collaboration.png',
    alt: 'Women talking over coffee and a laptop at a garden café table',
  }),
} satisfies Record<string, MediaSlot>;

export type MediaId = keyof typeof MEDIA;
