import type { Entry } from '../../data/entry';

const DATE = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Dated links in rows: articles, blog posts, news. */
export function EntryList({ entries }: { entries: Entry[] }) {
  return (
    <div style={{ borderTop: '1px solid var(--line)' }}>
      {entries.map(({ date, title, source, summary, url }) => (
        <article className="lrow" key={url}>
          <time className="yr" dateTime={date}>
            {DATE.format(new Date(date))}
          </time>
          <div>
            {source && <span className="j">{source}</span>}
            <h3>{title}</h3>
            {summary && <p>{summary}</p>}
            <a className="ul" href={url} target="_blank" rel="noopener">
              Read more ↗
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
