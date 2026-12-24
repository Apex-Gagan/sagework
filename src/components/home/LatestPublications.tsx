import { PUBLICATIONS } from '../../data/publications';

/** The latest three: title, journal, year and status only. Knowledge has the summaries. */
export function LatestPublications() {
  return (
    <div id="pubsHome" style={{ borderTop: '1px solid var(--line)' }}>
      {PUBLICATIONS.slice(0, 3).map(({ year, title, journal }) => (
        <article className="lrow" key={title}>
          <span className="yr">{year}</span>
          <div>
            <span className="j">{journal}</span>
            <h3>{title}</h3>
          </div>
          <span className="pill peer">Peer-reviewed</span>
        </article>
      ))}
    </div>
  );
}
