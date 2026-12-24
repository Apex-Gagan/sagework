import { useState } from 'react';
import { HUMAN_ADAPTATION_SERIES, WISE_SERIES, type WhitePaper } from '../../data/whitePapers';

type Series = 'ha' | 'wise';

const SERIES: { key: Series; label: string }[] = [
  { key: 'ha', label: 'Human Adaptation Series' },
  { key: 'wise', label: "WISE: Women's Health" },
];

export function WhitePaperSeries() {
  const [series, setSeries] = useState<Series>('ha');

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
            <PaperRows papers={HUMAN_ADAPTATION_SERIES} />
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
            <PaperRows papers={WISE_SERIES} />
          </div>
        </div>
      </div>
    </>
  );
}

function PaperRows({ papers }: { papers: WhitePaper[] }) {
  return papers.map(({ number, title, summary }) => (
    <div className="lrow" key={number} style={{ gridTemplateColumns: '70px minmax(0,1fr)' }}>
      <span className="yr" style={{ color: 'var(--forest)' }}>
        {number}
      </span>
      <div>
        <h3>{title}</h3>
        <p style={{ margin: 0 }}>{summary}</p>
      </div>
    </div>
  ));
}
