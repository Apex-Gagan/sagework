import { useState } from 'react';
import { WHITE_PAPER_SERIES, type WhitePaper } from '../../data/whitePapers';
import { WhitePaperReader } from './WhitePaperReader';

/** The white paper series in tabs, and the window their papers open in. */
export function WhitePaperTabs() {
  const [open, setOpen] = useState(WHITE_PAPER_SERIES[0].key);
  const [reading, setReading] = useState<WhitePaper | null>(null);

  return (
    <>
      <div className="seg" role="tablist" aria-label="White paper series">
        {WHITE_PAPER_SERIES.map(({ key, title }) => (
          <button
            key={key}
            className={open === key ? 'on' : undefined}
            onClick={() => setOpen(key)}
          >
            {title}
          </button>
        ))}
      </div>
      {WHITE_PAPER_SERIES.map(({ key, title, intro, papers }) => (
        <div key={key} hidden={open !== key}>
          <div className="two">
            <div className="c-l4">
              <h3 className="d3">{title}</h3>
              <p className="grey">{intro}</p>
            </div>
            <div className="c-r7" id={`${key}List`}>
              <PaperRows papers={papers} onRead={setReading} />
            </div>
          </div>
        </div>
      ))}
      <WhitePaperReader paper={reading} onClose={() => setReading(null)} />
    </>
  );
}

interface PaperRowsProps {
  papers: WhitePaper[];
  onRead: (paper: WhitePaper) => void;
}

function PaperRows({ papers, onRead }: PaperRowsProps) {
  return papers.map((paper) => (
    <div className="lrow" key={paper.number} style={{ gridTemplateColumns: '70px minmax(0,1fr)' }}>
      <span className="yr" style={{ color: 'var(--forest)' }}>
        {paper.number}
      </span>
      <div>
        <h3>{paper.title}</h3>
        <p style={{ margin: 0 }}>{paper.summary}</p>
        {paper.file && (
          <button type="button" className="ul read" onClick={() => onRead(paper)}>
            Read the white paper <span className="arr">→</span>
          </button>
        )}
      </div>
    </div>
  ));
}
