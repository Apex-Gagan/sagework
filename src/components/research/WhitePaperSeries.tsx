import { useState } from 'react';
import { HUMAN_ADAPTATION_SERIES, WISE_SERIES, type WhitePaper } from '../../data/whitePapers';
import { WhitePaperReader } from './WhitePaperReader';

type Series = 'ha' | 'wise';

const SERIES: { key: Series; label: string }[] = [
  { key: 'ha', label: 'Human Adaptation Series' },
  { key: 'wise', label: "WISE: Women's Health" },
];

export function WhitePaperSeries() {
  const [series, setSeries] = useState<Series>('ha');
  const [reading, setReading] = useState<WhitePaper | null>(null);

  return (
    <>
      <div className="seg" role="tablist" aria-label="White paper series">
        {SERIES.map(({ key, label }) => (
          <button
            key={key}
            className={series === key ? 'on' : undefined}
            onClick={() => setSeries(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div hidden={series !== 'ha'}>
        <div className="two">
          <div className="c-l4">
            <h3 className="d3">Human Adaptation Series</h3>
            <p className="grey">
              Examines the relationship between human biology and contemporary environments,
              behaviours and demands.
            </p>
          </div>
          <div className="c-r7" id="haList">
            <PaperRows papers={HUMAN_ADAPTATION_SERIES} onRead={setReading} />
          </div>
        </div>
      </div>
      <div hidden={series !== 'wise'}>
        <div className="two">
          <div className="c-l4">
            <h3 className="d3">WISE: Women’s Health</h3>
            <p className="grey">
              Examines biological transitions across the female life course alongside healthcare,
              environmental and structural conditions.
            </p>
          </div>
          <div className="c-r7" id="wiseList">
            <PaperRows papers={WISE_SERIES} onRead={setReading} />
          </div>
        </div>
      </div>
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
