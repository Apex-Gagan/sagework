export type SocialNetwork = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'linkedin';

export interface SocialLink {
  network: SocialNetwork;
  /** The network's name, shown when the icon is hovered. */
  name: string;
  /** The account, read out with the name by screen readers. */
  account: string;
  url: string;
}

/** Sagework's social accounts: Dr Shruti Pai's own, and Simply Sage's. */
export const SOCIAL_LINKS: SocialLink[] = [
  {
    network: 'instagram',
    name: 'Instagram',
    account: '@drshrutipai',
    url: 'https://www.instagram.com/drshrutipai/',
  },
  {
    network: 'facebook',
    name: 'Facebook',
    account: 'Simply Sage',
    url: 'https://www.facebook.com/thesimplysage',
  },
  {
    network: 'tiktok',
    name: 'TikTok',
    account: '@simplysage22',
    url: 'https://www.tiktok.com/@simplysage22',
  },
  {
    network: 'youtube',
    name: 'YouTube',
    account: '@thesimplysage',
    url: 'https://www.youtube.com/@thesimplysage',
  },
  {
    network: 'linkedin',
    name: 'LinkedIn',
    account: 'Dr Shruti Pai',
    url: 'https://www.linkedin.com/in/dr-shruti-pai-ph-d-50b10625a/',
  },
];
