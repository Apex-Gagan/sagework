/** A dated item in a list of links: an article, a blog post, a news story. */
export interface Entry {
  /** Year-month-day, such as '2027-01-15'. */
  date: string;
  title: string;
  /** Where it was published, when that is not Sagework. */
  source?: string;
  /** A sentence or two about it. */
  summary?: string;
  url: string;
}
