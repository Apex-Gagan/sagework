export interface Service {
  name: string;
  /** One line: home page. */
  summary: string;
  /** What Sagework does: What We Do. */
  detail: string;
  /** Indicative only: scope is agreed for each engagement. */
  deliverables: string;
}

/** The five services agreed in the 26 Nov 2026 deck, worded as in the 24 Dec 2026 editorial script. */
export const SERVICES: Service[] = [
  {
    name: 'Consulting & Systems Design',
    summary: 'Design better environments, programmes and operating practices.',
    detail:
      'Design environments, programmes and operating practices that respond to the needs of the people they serve.',
    deliverables: 'Design brief, recommendations, implementation roadmap.',
  },
  {
    name: 'Strategic & Board Advisory',
    summary: 'Inform leadership decisions on health, resilience and organisational performance.',
    detail:
      'Bring evidence and human systems thinking into strategic decisions, resource allocation and long-term organisational priorities.',
    deliverables: 'Decision briefs, evidence reviews, strategic advisory.',
  },
  {
    name: 'Assessment, Evaluation & Audit',
    summary: 'Identify gaps, risks and priorities for measurable improvement.',
    detail:
      'Assess existing systems through biology, environment and behaviour; identify gaps and prioritise action.',
    deliverables: 'Baseline assessment, gap analysis, evaluation framework.',
  },
  {
    name: 'Education & Knowledge Translation',
    summary: 'Turn scientific evidence into usable knowledge and decisions.',
    detail:
      'Translate scientific research into practical learning and informed decisions for leaders and teams.',
    deliverables: 'Briefings, workshops, evidence resources.',
  },
  {
    name: 'Strategic Partnerships & Innovation',
    summary: 'Collaborate on evidence-led solutions to human challenges.',
    detail:
      'Explore shared opportunities with researchers, founders and organisations developing evidence-led solutions.',
    deliverables: 'Strategic fit assessment, advisory or research collaboration.',
  },
];
