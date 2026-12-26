import { CONTENT, type Publication } from '../../data/content';

const GROUPS: { kind: Publication['kind']; title: string; link: string }[] = [
  { kind: 'peer', title: 'Peer-reviewed publications', link: 'Read the publication ↗' },
  { kind: 'pre', title: 'Preprint manuscripts', link: 'View the manuscript ↗' },
];

/** Journal publications, with preprints listed apart from peer-reviewed work. */
export function PublicationsList() {
  return (
    <div>
      {GROUPS.map(({ kind, title, link }) => {
        const items = CONTENT.publications.filter((publication) => publication.kind === kind);
        return (
          <div className="not-first:mt-[clamp(48px,6vw,80px)]" key={kind}>
            <h3 className="mb-4.5 font-display text-[1.3rem] font-medium tracking-[-.02em]">
              {title} <span className="text-muted">({items.length})</span>
            </h3>
            <div className="border-t border-line">
              {items.map(({ year, title: name, journal, summary, url }) => (
                <article className="lrow" key={name}>
                  <span className="yr">{year}</span>
                  <div>
                    <span className="j">{journal}</span>
                    <h4>{name}</h4>
                    <p>{summary}</p>
                    <a className="ul" href={url} target="_blank" rel="noopener">
                      {link}
                    </a>
                  </div>
                  <span className={`pill ${kind}`}>
                    {kind === 'pre' ? 'Preprint' : 'Peer-reviewed'}
                  </span>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
