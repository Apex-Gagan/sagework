import type { Addresses } from '../routing/views';

/*
 * Everything on the site that is a list to add to. It lives in the Neon database; Django reads it
 * (backend/content/content.sql) and puts it in every page it serves, where this module picks it up.
 */

export interface Thesis {
  archive: string;
  title: string;
  summary: string;
  url: string;
  /** Dr Shruti Pai's ResearchGate profile. */
  profileUrl: string;
}

export interface Publication {
  /** Peer-reviewed, or a preprint. */
  kind: 'peer' | 'pre';
  year: number;
  title: string;
  journal: string;
  summary: string;
  url: string;
}

export interface WhitePaper {
  number: string;
  title: string;
  /** Its scope, in a sentence. */
  summary: string;
  /** Its Word document in the R2 bucket, or empty while there is none to read. */
  file: string;
}

export interface WhitePaperSeries {
  key: string;
  title: string;
  /** What the series examines, beside its papers. */
  intro: string;
  papers: WhitePaper[];
}

export interface EvidenceSource {
  text: string;
  /** Names from `evidenceTopics`. */
  topics: string[];
  url: string;
}

/** One sense's figure in The Five Senses on About, beside its film. */
export interface SenseStat {
  sense: 'sight' | 'sound' | 'smell' | 'taste' | 'touch';
  /** Such as 'Design for cognition'. */
  focus: string;
  /** As shown, such as '26%' or '22.2%'. */
  figure: string;
  /** The evidence in one line, read on from the figure. */
  finding: string;
  /** The design imperative, in bold. */
  imperative: string;
  /** The confirmed primary reference, or empty while it is still to be confirmed. */
  sourceUrl: string;
}

/** A dated link: an article, a blog post, a news story. */
export interface Entry {
  /** Year-month-day, such as '2027-01-15'. */
  date: string;
  title: string;
  /** Where it was published, or empty when that is Sagework. */
  source: string;
  /** A sentence or two about it, or empty. */
  summary: string;
  url: string;
}

export interface Podcast {
  /** From the episode's YouTube address, youtube.com/watch?v=<videoId>. */
  videoId: string;
  title: string;
  guest: string;
  show: string;
  /** The YouTube channel it is on. */
  channel: string;
  description: string;
}

export interface Reel {
  /** Shortcode from the reel's address, instagram.com/reel/<code>/. */
  code: string;
  /** Short title, shown on the card. */
  title: string;
  /** Topic, shown as a tag on the card. */
  tag: string;
  /** Length in seconds. */
  seconds: number;
  /**
   * The reel's video file in the R2 bucket, or empty. With one, the reel plays by itself, muted,
   * when it reaches the middle of the row, and plays with sound when tapped.
   */
  file: string;
  /** Cover image in the R2 bucket, for a reel without a `file`, or empty. */
  poster: string;
}

export interface Service {
  name: string;
  /** One line: home page. */
  summary: string;
  /** What Sagework does: What We Do. */
  detail: string;
  /** Indicative only: scope is agreed for each engagement. */
  deliverables: string;
}

export interface Sector {
  name: string;
  /** Challenges Sagework can help examine there: illustrative, not client outcomes. */
  description: string;
}

/** A format a piece of work can take. */
export interface EngagementModel {
  name: string;
  /** Which icon its card carries. */
  icon: 'project' | 'advisory' | 'workshops' | 'partnership';
}

/** SAGE OS in practice: a hypothetical scenario, never a case study or an achieved result. */
export interface Application {
  name: string;
  challenge: string;
  response: string;
}

/** A client project, on the Photo Gallery. */
export interface Project {
  /** All that is said of whose it is: the client asked for no names of institutes. */
  sector: 'Healthcare' | 'Institutions' | 'Hospitality' | 'Offices';
  /** The finished photo, in the R2 bucket. */
  image: string;
  imageAlt: string;
  /** The same place earlier, or empty. With one, the project is a before-and-after slider. */
  beforeImage: string;
  beforeAlt: string;
  /** What the slider's sides are called, such as 'Before' and 'After'. */
  beforeLabel: string;
  afterLabel: string;
}

/** One of DrGutsy's five personalities, as the Sep 2026 pilot deck sets them out. */
export interface GutsyPersonality {
  name: string;
  /** Other names she goes by, or empty: "Researcher · Adventurer". */
  alsoCalled: string;
  /** What drives her: "Empathy and compassion". */
  drivenBy: string;
  personality: string;
  aura: string;
  /** How women see her, in their own words, without quotation marks. */
  perception: string;
  /** Her portrait in the R2 bucket, shown at 9:16. */
  image: string;
  /** The middle of her glasses, in percent of the portrait's width and height. */
  faceX: number;
  faceY: number;
  /** How wide her glasses are, in percent of the portrait's width; 0: shown as it is. */
  faceWidth: number;
  /** Her place in the hero's fan, left to right. The list itself is in the cards' order. */
  heroPosition: number;
}

export interface Question {
  topic: string;
  question: string;
  answer: string;
}

export type SocialNetwork = 'instagram' | 'facebook' | 'tiktok' | 'youtube' | 'linkedin';

export interface SocialLink {
  network: SocialNetwork;
  /** The network's name, shown when the icon is hovered. */
  name: string;
  /** The account, read out with the name by screen readers. */
  account: string;
  url: string;
}

interface SiteContent {
  settings: { showPending: boolean; showBooks: boolean };
  thesis: Thesis;
  publications: Publication[];
  whitePaperSeries: WhitePaperSeries[];
  evidenceTopics: string[];
  evidenceSources: EvidenceSource[];
  senseStats: SenseStat[];
  articles: Entry[];
  news: Entry[];
  podcasts: Podcast[];
  /** Dr Shruti Pai's reels: The Sagework Edit, on About. */
  reels: Reel[];
  services: Service[];
  sectors: Sector[];
  engagementModels: EngagementModel[];
  applications: Application[];
  projects: Project[];
  gutsyPersonalities: GutsyPersonality[];
  /** DrGutsy's own reels, on DrGutsy. */
  gutsyReels: Reel[];
  questions: Question[];
  /** DrGutsy's own accounts, beside her reels. */
  gutsySocialLinks: SocialLink[];
  /** Sagework's accounts: the footer's icons. */
  socialLinks: SocialLink[];
}

/** What Django put in the page (backend/pages/views.py). */
const siteData: { addresses: Addresses; content: SiteContent; mediaBaseUrl: string } = JSON.parse(
  document.getElementById('site-data')!.textContent!,
);

export const ADDRESSES = siteData.addresses;
export const CONTENT = siteData.content;
/** Address of the Cloudflare R2 bucket with every photo and video. */
export const MEDIA_BASE_URL = siteData.mediaBaseUrl;
