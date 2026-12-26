import type { EngagementModel } from './sectors';

/**
 * How thick every line is. It is the bullseye's own weight, taken like its rings from the SAGE OS
 * logo in the client's logo file (page 11) and scaled to the 256 x 256 grid the icons are drawn on.
 */
export const ICON_LINE = 19.7;

/** An icon for each engagement model, drawn the way that bullseye is: one colour, one line weight. */
export const ENGAGEMENT_ICONS: Record<EngagementModel['shape'], string> = {
  /** the bullseye itself */
  project:
    'M25.8 128a102.2 102.2 0 1 0 204.4 0a102.2 102.2 0 1 0 -204.4 0zM69.4 128a58.6 58.6 0 1 0 117.2 0a58.6 58.6 0 1 0 -117.2 0zM110.1 128a17.9 17.9 0 1 0 35.8 0a17.9 17.9 0 1 0 -35.8 0z',
  /** a conversation */
  advisory:
    'M25.2 119.0A72 72 0 1 1 53.8 153.1L13.7 157.7zM60 92h.01M92 92h.01M124 92h.01M179.7 95.4A66 66 0 0 1 227.2 184.7L239.3 221.5L201.0 216.0A66 66 0 0 1 101.4 173.7',
  /** someone leading a session */
  workshops:
    'M50 214H44a18 18 0 0 1-18-18V50a18 18 0 0 1 18-18H212a18 18 0 0 1 18 18V196a18 18 0 0 1-18 18H206M102 106a26 26 0 1 0 52 0a26 26 0 1 0 -52 0zM78.0 216.0A50 50 0 0 1 178.0 216.0',
  /** a handshake, on the centre lines of the one in Phosphor Icons (MIT licence) */
  partnership:
    'M239.3 118.6L216 131.6L184 70.6L207.6 57.4a10 10 0 0 1 13.8 4.3L244 105a10 10 0 0 1-4.7 13.6zM40 131.6L16.7 118.6A10 10 0 0 1 12 105L34.6 61.7a10 10 0 0 1 13.8-4.3L72 70.6zM72 70.6L128 56L184 70.6M184 72H144L98.3 116.3a8 8 0 0 0 1.4 12.4C117.2 139.9 141 139 160 120L200 152M216 132L200 152L160 192L96 176L40 132M122 217L80 206.500L56 189',
};
