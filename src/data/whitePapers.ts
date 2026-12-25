export interface WhitePaper {
  number: string;
  title: string;
  /** Its scope, in a sentence. */
  summary: string;
  /** Its Word document in the R2 bucket, once there is one to read. */
  file?: string;
}

export const HUMAN_ADAPTATION_SERIES: WhitePaper[] = [
  {
    number: '01',
    title: 'The Human Adaptation Gap',
    summary:
      'An introduction to the mismatch between modern conditions and human biological needs, establishing the wider Sagework systems perspective.',
    file: 'white-papers/Sagework_Human_Adaptation_White_Paper_01_Website_Edition_ES.docx',
  },
  {
    number: '02',
    title: 'The Biology of the Five Senses',
    summary:
      'An examination of sensory inputs and the relationships between environmental conditions, biological responses and lived experience.',
    file: 'white-papers/Sagework_Human_Adaptation_White_Paper_02_Website_Edition_ES.docx',
  },
  {
    number: '03',
    title: 'The Gut–Brain Axis',
    summary:
      'An exploration of communication between the gut and brain, distinguishing biological mechanisms from claims about practical benefits.',
    file: 'white-papers/Sagework_Human_Adaptation_White_Paper_03_Website_Edition_ES.docx',
  },
  {
    number: '04',
    title: 'Circadian Biology',
    summary:
      'An examination of biological timing and its relationship with environmental inputs, daily routines and contemporary schedules.',
    file: 'white-papers/Sagework_Human_Adaptation_White_Paper_04_Website_Edition_ES.docx',
  },
  {
    number: '05',
    title: 'Sleep by Design',
    summary:
      'A focus on the environments, routines and demands surrounding sleep, and the questions they raise when designing for recovery.',
    file: 'white-papers/Sagework_Human_Adaptation_White_Paper_05_Website_Edition_ES.docx',
  },
  {
    number: '06',
    title: 'Stress, Safety & Human Regulation',
    summary:
      'A synthesis of repeated demand, recovery opportunities, adaptive capacity and resilience within the wider human system.',
    file: 'white-papers/Sagework_Human_Adaptation_White_Paper_06_Website_Edition_ES.docx',
  },
];

export const WISE_SERIES: WhitePaper[] = [
  {
    number: '01',
    title: 'The Perimenopause Gap',
    summary:
      'Understanding the transition and the gaps between women’s experiences, available information and appropriate support.',
    file: 'white-papers/WISE_White_Paper_01_Website_Edition_ES.docx',
  },
  {
    number: '02',
    title: 'Puberty, Periods & PCOS',
    summary:
      'Examining the questions facing girls and young women, with attention to development, menstrual health and the distinctions between different conditions and experiences.',
    file: 'white-papers/WISE_White_Paper_02_Website_Edition_ES.docx',
  },
  {
    number: '03',
    title: 'Fertility, Choice & the Reproductive Years',
    summary:
      'Exploring reproductive agency, fertility and infertility within the realities of individual lives and healthcare systems.',
    file: 'white-papers/WISE_White_Paper_03_Website_Edition_ES.docx',
  },
  {
    number: '04',
    title: 'Mother to Child',
    summary:
      'Considering maternal biology and the first human environment, connecting maternal health with the conditions surrounding early development.',
    file: 'white-papers/WISE_White_Paper_04_Website_Edition_ES.docx',
  },
  {
    number: '05',
    title: 'The First 1,000 Days',
    summary:
      'Examining early human development and the biological, nutritional and environmental conditions surrounding the beginning of life.',
    file: 'white-papers/WISE_White_Paper_05_Website_Edition_ES.docx',
  },
  {
    number: '06',
    title: 'Menopause & The Years Beyond',
    summary:
      'Examining what women can meaningfully act on: what works, what may work and what remains unsupported or overstated.',
    file: 'white-papers/WISE_White_Paper_06_Website_Edition_ES.docx',
  },
  {
    number: '07',
    title: 'Designing the Future of Women’s Health',
    summary:
      'Considering what science, healthcare systems, technology and capital should address next, and how evidence can inform those priorities.',
    file: 'white-papers/WISE_White_Paper_07_Website_Edition_ES.docx',
  },
];

export interface WhitePaperSeries {
  key: string;
  title: string;
  /** What the series examines, beside its papers. */
  intro: string;
  papers: WhitePaper[];
}

/** The series in White Papers, each with a tab of its own. The first is open to begin with. */
export const WHITE_PAPER_SERIES: WhitePaperSeries[] = [
  {
    key: 'ha',
    title: 'Human Adaptation Series',
    intro:
      'Examines the relationship between human biology and contemporary environments, behaviours and demands.',
    papers: HUMAN_ADAPTATION_SERIES,
  },
  {
    key: 'wise',
    title: 'WISE: Women’s Health',
    intro:
      'Examines biological transitions across the female life course alongside healthcare, environmental and structural conditions.',
    papers: WISE_SERIES,
  },
];
