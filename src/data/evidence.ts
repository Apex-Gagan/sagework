export const EVIDENCE_TOPICS = [
  'Clinical nutrition and food systems',
  'Gut microbiome and gut–brain communication',
  'Maternal, infant and early-life biology',
  "Women's health across the life course",
  'Sensory biology and environmental conditions',
  'Circadian rhythms and sleep',
  'Stress, recovery and human regulation',
  'Behaviour and everyday practices',
] as const;

export type EvidenceTopic = (typeof EVIDENCE_TOPICS)[number];

export interface EvidenceSource {
  text: string;
  topics: EvidenceTopic[];
  /** Where to view it. */
  url: string;
}

/**
 * The library, filed by topic. The first six are the Five Senses references (references.ts) under
 * their full titles; the rest are from the client's starter set.
 */
export const EVIDENCE_SOURCES: EvidenceSource[] = [
  {
    text: 'Recommendations for daytime, evening, and nighttime indoor light exposure to best support physiology, sleep, and wakefulness in healthy adults.',
    topics: ['Sensory biology and environmental conditions', 'Circadian rhythms and sleep'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/35298459/',
  },
  {
    text: 'WHO Environmental Noise Guidelines for the European Region: A Systematic Review on Environmental Noise and Cardiovascular and Metabolic Effects: A Summary.',
    topics: [
      'Sensory biology and environmental conditions',
      'Stress, recovery and human regulation',
    ],
    url: 'https://pubmed.ncbi.nlm.nih.gov/29470452/',
  },
  {
    text: 'The Nobel Prize in Physiology or Medicine 2004, Richard Axel and Linda Buck: odorant receptors and the organization of the olfactory system (landmark science).',
    topics: ['Sensory biology and environmental conditions'],
    url: 'https://www.nobelprize.org/prizes/medicine/2004/press-release/',
  },
  {
    text: 'Impact of decreasing the proportion of higher energy foods and reducing portion sizes on food purchased in worksite cafeterias: a stepped-wedge randomised controlled trial in 19 cafeterias (Reynolds et al., PLOS Medicine, 2021).',
    topics: ['Clinical nutrition and food systems', 'Behaviour and everyday practices'],
    url: 'https://doi.org/10.1371/journal.pmed.1003743',
  },
  {
    text: 'The Nobel Prize in Physiology or Medicine 2021, David Julius and Ardem Patapoutian: receptors for temperature and touch (landmark science).',
    topics: ['Sensory biology and environmental conditions'],
    url: 'https://www.nobelprize.org/prizes/medicine/2021/press-release/',
  },
  {
    text: 'A systematic review and multivariate meta-analysis of the physical and mental health benefits of touch interventions.',
    topics: [
      'Sensory biology and environmental conditions',
      'Stress, recovery and human regulation',
    ],
    url: 'https://pubmed.ncbi.nlm.nih.gov/38589702/',
  },
  {
    text: 'A systematic review and meta-analysis on light therapy for sleep disorders in shift workers.',
    topics: ['Sensory biology and environmental conditions'],
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11696139/',
  },
  {
    text: 'The Prevalence of Olfactory Dysfunction in the General Population: A Systematic Review and Meta-analysis.',
    topics: ['Sensory biology and environmental conditions'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/32746612/',
  },
  {
    text: 'Which Healthy Eating Nudges Work Best? A Meta-Analysis of Field Experiments.',
    topics: ['Behaviour and everyday practices'],
    url: 'https://doi.org/10.1287/mksc.2018.1128',
  },
  {
    text: 'Efficacy of Ergonomic Interventions on Work-Related Musculoskeletal Pain: A Systematic Review and Meta-Analysis.',
    topics: ['Sensory biology and environmental conditions'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/40364066/',
  },
  {
    text: 'A systematic review and meta-analysis of randomized controlled trials examining the effect of ultra-processed food on energy intake and weight gain.',
    topics: ['Clinical nutrition and food systems'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/42746678/',
  },
  {
    text: 'Gut-microbiota-targeted diets modulate human immune status, Wastyk et al., Cell 2021.',
    topics: ['Gut microbiome and gut–brain communication'],
    url: 'https://doi.org/10.1016/j.cell.2021.06.019',
  },
  {
    text: 'Immediate or early skin-to-skin contact for mothers and healthy newborns, Cochrane 2025.',
    topics: ['Maternal, infant and early-life biology'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/41120189/',
  },
  {
    text: 'Investigating the effects of probiotics during the menopause transition: A systematic review & meta-analysis.',
    topics: ["Women's health across the life course"],
    url: 'https://doi.org/10.1016/j.clnesp.2025.07.009',
  },
  {
    text: 'A systematic overview and second-order meta-analysis of nature-based interventions for stress, anxiety and depression.',
    topics: ['Stress, recovery and human regulation'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/42209746/',
  },
  {
    text: 'Carbohydrate quality and human health: a series of systematic reviews and meta-analyses (Reynolds et al., The Lancet, 2019; foundational).',
    topics: ['Gut microbiome and gut–brain communication'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/30638909/',
  },
  {
    text: 'Calories Purchased by Hospital Employees After Implementation of a Cafeteria Traffic Light–Labeling and Choice Architecture Program.',
    topics: ['Clinical nutrition and food systems'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/31290988/',
  },
];
