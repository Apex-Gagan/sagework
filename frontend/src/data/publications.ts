export type PublicationKind = 'peer' | 'pre';

export interface Publication {
  year: number;
  kind: PublicationKind;
  title: string;
  journal: string;
  summary: string;
  url: string;
}

export const PUBLICATIONS: Publication[] = [
  {
    year: 2025,
    kind: 'peer',
    title:
      'Temporal burden of WHO Critical-priority Enterobacteriaceae in the infant gut during early life influenced by maternal postpartum antibiotic exposure',
    journal: 'Indian Journal of Medical Microbiology',
    summary:
      'Research examining the burden of critical-priority Enterobacteriaceae in the infant gut in relation to maternal postpartum antibiotic exposure.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/41067705/',
  },
  {
    year: 2025,
    kind: 'peer',
    title: 'Exclusive Breastfeeding and Body Composition in Indian Infants: A Prospective Study',
    journal: 'Indian Pediatrics',
    summary:
      'A prospective study examining exclusive breastfeeding and body composition in Indian infants.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/40627317/',
  },
  {
    year: 2024,
    kind: 'peer',
    title:
      'Comparison of growth patterns in the first year of life between term small for gestational age and appropriate for gestational age South Indian infants',
    journal: 'BMJ Paediatrics Open',
    summary:
      'Research comparing growth patterns during the first year of life in term infants born small or appropriate for gestational age.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/38719565/',
  },
  {
    year: 2023,
    kind: 'peer',
    title:
      'Comparison of Anthropometry and Body Composition Using Air Displacement Plethysmography in Term Small for Gestational Age and Appropriate for Gestational Age Neonates',
    journal: 'Indian Pediatrics',
    summary:
      'A study comparing anthropometry and body composition in term newborns using air displacement plethysmography.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/37700583/',
  },
  {
    year: 2022,
    kind: 'peer',
    title:
      'Intraindividual double burden of malnutrition: The contribution of the infant gut microbiome',
    journal: 'Asia Pacific Journal of Clinical Nutrition',
    summary:
      "A review examining the infant gut microbiome's potential contribution to the coexistence of different forms of malnutrition within an individual.",
    url: 'https://pubmed.ncbi.nlm.nih.gov/35766551/',
  },
  {
    year: 2026,
    kind: 'pre',
    title:
      'The Gut Microbiome as a Metabolic Signalling Organ in Obesity: From Energy Harvest to Immune Regulation',
    journal: 'Preprints.org',
    summary:
      'A manuscript exploring the gut microbiome as a metabolic signalling organ in obesity.',
    url: 'https://doi.org/10.20944/preprints202608.0523.v1',
  },
  {
    year: 2026,
    kind: 'pre',
    title: 'Modulating the Gut Microbiome in Obesity',
    journal: 'Preprints.org',
    summary:
      'A narrative review examining microbiome-targeted interventions for obesity prevention and treatment.',
    url: 'https://doi.org/10.20944/preprints202604.0999.v1',
  },
  {
    year: 2025,
    kind: 'pre',
    title: 'The Gut Microbiome and Ocular Health',
    journal: 'Preprints.org',
    summary:
      'A manuscript exploring the relationship between the gut microbiome and ocular health through the gut–eye axis.',
    url: 'https://doi.org/10.20944/preprints202512.1043.v1',
  },
];
