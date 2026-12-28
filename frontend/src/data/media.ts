import { imageUrl } from '../lib/imageUrl';

/**
 * Every photograph and video on the site, by section. The files live in the root of the Cloudflare
 * R2 bucket (VITE_MEDIA_BASE_URL) under the names the client supplied. To fill a slot, upload the
 * file there and give the slot its `file` name. A slot without a file shows nothing, unless the page
 * asks for a labelled placeholder there (Media's `placeholder`).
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

export const MEDIA = {
  // Home
  'home-hero': video('Home · hero, full width', undefined, { file: 'hero_home_2.mp4' }),
  'home-founder': image('Home · Dr Shruti Pai portrait', '4 / 5', {
    file: 'shruti_home.png',
    alt: 'Dr Shruti Pai',
  }),

  // About
  /** Studio shot on a grey backdrop. The banner removes the backdrop in the browser (useCutout). */
  'founder-banner': image('Founder · banner portrait', '1086 / 1448', {
    file: 'shruti_founder.webp',
    alt: 'Dr Shruti Pai, Founder and Director of Sagework',
  }),
  /** Beside "How do we build systems that truly help people?". The words are part of the photo. */
  'founder-portrait': image('Founder · portrait', '3 / 4', {
    file: 'founder_shruti.jpeg',
    alt: 'Dr Shruti Pai at a table stacked with books, beside the words Biology, Environment, Behaviour',
  }),
  'adaptation-gap': image('About · Human Adaptation Gap', '4 / 3'),

  // Our Approach. The triad film also plays on the home page.
  'triad-film': video('SAGE Triad · film', '16 / 9', { file: 'sageworks_video.mp4' }),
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
  'sense-sound': video('Five Senses · Sound', '4 / 3', { file: 'sound.mp4' }),
  'sense-smell': video('Five Senses · Smell', '4 / 3', { file: 'smell website.mp4' }),
  'sense-taste': video('Five Senses · Taste', '4 / 3', { file: 'Taste website.mp4' }),
  'sense-touch': video('Five Senses · Touch', '4 / 3', { file: 'touch website.mp4' }),

  // DrGutsy
  /** Shown as a placeholder (GutsyHero) until the hero image is supplied. */
  'gutsy-character': image('DrGutsy · hero image', '3 / 4'),
} satisfies Record<string, MediaSlot>;

export type MediaId = keyof typeof MEDIA;
