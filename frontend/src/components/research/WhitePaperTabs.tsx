import { useState } from 'react';
import { CONTENT, type WhitePaper } from '../../data/content';
import { WhitePaperReader } from './WhitePaperReader';
import { cx } from '../../lib/classes';

const SERIES = CONTENT.whitePaperSeries;

/** The white paper series in tabs, and the window their papers open in. */
export function WhitePaperTabs() {
  const [open, setOpen] = useState(SERIES[0]?.key);
  const [reading, setReading] = useState<WhitePaper | null>(null);

  return (
    <>
      <div className="mb-7 inline-flex flex-wrap gap-0.5 rounded-full bg-white p-1" role="tablist" aria-label="White paper series">
        {SERIES.map(({ key, title }) => (
          <button
            key={key}
            className={cx(
              'rounded-full px-4.5 py-2.5 text-[.9rem] transition-[background,color]',
              open === key ? 'bg-lime' : 'text-ink-2',
            )}
            onClick={() => setOpen(key)}
          >
            {title}
          </button>
        ))}
      </div>
      {SERIES.map(({ key, title, intro, papers }) => (
        <div key={key} hidden={open !== key}>
          <div className="two">
            <div className="col-[1/span_4]">
              <h3 className="d3">{title}</h3>
              <p className="text-muted">{intro}</p>
            </div>
            <div className="col-[6/span_7]" id={`${key}List`}>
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
    <div className="lrow grid-cols-[70px_minmax(0,1fr)]" key={paper.number}>
      <span className="yr text-forest">{paper.number}</span>
      <div>
        <h3>{paper.title}</h3>
        <p className="m-0">{paper.summary}</p>
        {paper.file && (
          <button type="button" className="ul mt-3.5" onClick={() => onRead(paper)}>
            Read the white paper <span className="arr">→</span>
          </button>
        )}
      </div>
    </div>
  ));
}
