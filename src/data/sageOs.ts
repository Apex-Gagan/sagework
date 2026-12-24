export interface SageOsStage {
  name: string;
  /** The stage in a few words: home page. */
  label: string;
  /** What happens in it: Our Approach. */
  detail: string;
}

export const SAGE_OS: SageOsStage[] = [
  {
    name: 'Scan',
    label: 'Establish the current state.',
    detail:
      'Establish the current state through observation, stakeholder input and available data. Agree priorities and a baseline.',
  },
  {
    name: 'Analyse',
    label: 'Identify the drivers.',
    detail:
      'Identify underlying drivers and test assumptions across biology, environment and behaviour.',
  },
  {
    name: 'Generate',
    label: 'Design feasible solutions.',
    detail:
      'Develop feasible options with relevant stakeholders. Assess evidence, cost, value and delivery requirements.',
  },
  {
    name: 'Execute',
    label: 'Implement, evaluate and refine.',
    detail:
      'Agree responsibilities, resources and timelines. Support implementation, review results against the baseline, refine and hand over.',
  },
];
