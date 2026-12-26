import { LEAF_PATH } from '../../data/leaf';

/** Where the SAGE OS dots stand at each stage, in a box of 300 by 300. */
export interface Dot {
  x: number;
  y: number;
  r: number;
  tone: 'loose' | 'biology' | 'environment' | 'behaviour' | 'option' | 'chosen' | 'leaf';
}

const COUNT = 54;

/** Scan: everything that is there, in no order. The same scatter every time. */
function scatter(): Dot[] {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dots: Dot[] = [];
  while (dots.length < COUNT) {
    const x = 14 + random() * 272;
    const y = 14 + random() * 272;
    if (dots.every((dot) => Math.hypot(dot.x - x, dot.y - y) > 21)) {
      dots.push({ x, y, r: 3 + random() * 3.6, tone: 'loose' });
    }
  }
  return dots;
}

/** Analyse: sorted into the three domains, placed as in the SAGE Triad. */
function clusters(): Dot[] {
  const domains = [
    { x: 74, y: 88, tone: 'biology' },
    { x: 212, y: 88, tone: 'environment' },
    { x: 143, y: 214, tone: 'behaviour' },
  ] as const;
  const each = COUNT / domains.length;
  return domains.flatMap((domain) =>
    Array.from({ length: each }, (_, i) => {
      // a sunflower head: each dot a golden angle on from the last
      const angle = i * 2.39996;
      const distance = 12.6 * Math.sqrt(i);
      return {
        x: domain.x + Math.cos(angle) * distance,
        y: domain.y + Math.sin(angle) * distance,
        r: 6.4 - i * 0.18,
        tone: domain.tone,
      };
    }),
  );
}

/** Generate: options branching from one point, one of them taken forward. */
function branches(): Dot[] {
  const stems = 6;
  const each = COUNT / stems;
  return Array.from({ length: stems }, (_, stem) => {
    const lean = -62 + (124 / (stems - 1)) * stem;
    return Array.from({ length: each }, (_, i): Dot => {
      const step = (i + 1) / each;
      const angle = (lean * (0.55 + 0.45 * step) * Math.PI) / 180;
      return {
        x: 150 + Math.sin(angle) * step * 158,
        y: 284 - Math.cos(angle) * step * 262,
        r: 2.6 + step * 3.4,
        tone: stem === 3 ? 'chosen' : 'option',
      };
    });
  }).flat();
}

/** Execute: all of them in one line, the Sagework leaf. */
function leaf(): Dot[] {
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', LEAF_PATH);
  const length = path.getTotalLength();
  const scale = 284 / 464;
  return Array.from({ length: COUNT }, (_, i) => {
    const point = path.getPointAtLength((length * i) / (COUNT - 1));
    return {
      x: 128 + (point.x - 109) * scale,
      y: 8 + point.y * scale,
      r: 5.4,
      tone: 'leaf' as const,
    };
  });
}

export const SCATTER = scatter();

/** One arrangement of the same dots for each stage, in the order of SAGE_OS. */
export const ARRANGEMENTS = [SCATTER, clusters(), branches(), leaf()];
