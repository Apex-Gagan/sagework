export type SenseKey = 'sight' | 'sound' | 'smell' | 'taste' | 'touch';

export interface Sense {
  key: SenseKey;
  name: string;
  /** What Sagework looks at in a place, for this sense. */
  considers: string;
}

export const SENSES: Sense[] = [
  { key: 'sight', name: 'Sight', considers: 'Lighting, visual clarity and orientation.' },
  { key: 'sound', name: 'Sound', considers: 'Acoustic comfort, communication and privacy.' },
  {
    key: 'smell',
    name: 'Smell',
    considers: 'Ventilation, odour sources and individual sensitivities.',
  },
  {
    key: 'taste',
    name: 'Taste',
    considers: 'Food quality, accessibility, appeal and cultural relevance.',
  },
  {
    key: 'touch',
    name: 'Touch',
    considers: 'Physical comfort, seating, surfaces and usability.',
  },
];
