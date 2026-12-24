export interface Sector {
  name: string;
  /** Challenges Sagework can help examine there: illustrative, not client outcomes. */
  description: string;
}

/** Sectors We Serve: names from the 26 Nov 2026 deck. */
export const SECTORS: Sector[] = [
  {
    name: 'Healthcare & care settings',
    description:
      'Patient and staff experience, navigation, waiting environments and care delivery conditions.',
  },
  {
    name: 'Schools & universities',
    description:
      'Learning environments, concentration, timetables, movement, access to nourishment and educators’ working conditions.',
  },
  {
    name: 'Workplaces & leadership teams',
    description:
      'Employee experience, fatigue, recovery opportunities, workplace practices and sustainable performance.',
  },
  {
    name: 'Architecture & built environment',
    description:
      'Human-centred design briefs, sensory experience, accessibility and usability in collaboration with design professionals.',
  },
  {
    name: 'Food, hospitality & community',
    description:
      'Food environments, service experience, nutrition, accessibility and operational feasibility.',
  },
  {
    name: 'Health founders & research partners',
    description:
      'Evidence assessment, strategic development and practical evaluation of emerging health solutions.',
  },
];

/** The formats a piece of work can take. */
export interface EngagementModel {
  name: string;
  /** How it runs over time, for the drawing beside it. */
  shape: 'project' | 'advisory' | 'workshops' | 'partnership';
}

export const ENGAGEMENT_MODELS: EngagementModel[] = [
  { name: 'Focused projects', shape: 'project' },
  { name: 'Ongoing advisory', shape: 'advisory' },
  { name: 'Leadership workshops', shape: 'workshops' },
  { name: 'Strategic partnerships', shape: 'partnership' },
];

export interface Application {
  name: string;
  challenge: string;
  response: string;
}

/**
 * SAGE OS in practice: hypothetical scenarios from the founder interview. Always shown as
 * "Illustrative applications", never as case studies or achieved results.
 */
export const APPLICATIONS: Application[] = [
  {
    name: 'Workplace wellbeing',
    challenge: 'A wellbeing programme is available, but participation is low.',
    response:
      'Sagework examines work patterns, break access and facilities, identifies barriers and helps design a feasible trial. Evaluation may consider access, participation, usefulness, workload and service impact.',
  },
  {
    name: 'Education',
    challenge: 'Students struggle to concentrate while educators feel stretched.',
    response:
      'Sagework assesses timetables, movement, meals, sensory conditions and staff preparation time; develops changes with educators; and reviews the agreed indicators after a trial.',
  },
  {
    name: 'Healthcare',
    challenge: 'Patients and families find waiting areas uncomfortable or confusing.',
    response:
      'Sagework assesses visitor journeys, information, seating and sensory conditions, then works with clinical and design teams on feasible improvements and evaluation.',
  },
];
