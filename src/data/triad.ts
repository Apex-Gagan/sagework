export interface TriadDomain {
  name: string;
  /** The domain in a phrase: all the home page shows. */
  phrase: string;
  /** What it covers: added on Our Approach. */
  detail: string;
}

export const TRIAD: TriadDomain[] = [
  {
    name: 'Biology',
    phrase: 'Put human needs into the design brief.',
    detail: 'Consider nutrition, sleep, recovery, physiological needs and individual variation.',
  },
  {
    name: 'Environment',
    phrase: 'Design conditions that enable performance.',
    detail: 'Assess spaces, sensory conditions, resources and access to supportive environments.',
  },
  {
    name: 'Behaviour',
    phrase: 'Align practices people can sustain.',
    detail: 'Examine routines, culture, incentives and the opportunities people have to act.',
  },
];
