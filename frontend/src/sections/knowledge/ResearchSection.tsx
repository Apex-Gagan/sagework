import { CopyButton } from '../../components/shared/CopyButton';
import { RESEARCHGATE_PROFILE, THESIS } from '../../data/thesis';
import { sectionId } from '../../routing/views';

/** Research: Dr Shruti Pai's academic work and doctoral thesis. The Knowledge page puts its tabs below. */
export function ResearchSection() {
  return (
    <section id={sectionId('knowledge', 'research')} className="anchor">
      <div className="sec s paper">
        <div className="wrap two" style={{ alignItems: 'center' }}>
          <div className="c-l6">
            <p className="label">Dr Shruti Pai's academic research</p>
            <h2 className="d2">From early-life biology to a connected understanding of health.</h2>
            <p className="grey">
              Dr Shruti Pai’s academic research focuses on clinical nutrition, the maternal and
              infant gut microbiome, growth and body composition. This work informs her wider
              interest in the connections between biology, environment and behaviour.
            </p>
          </div>
          <div style={{ gridColumn: '8 / span 5' }}>
            <div className="bord" style={{ padding: 'clamp(26px,3vw,40px)' }}>
              <p className="label">Doctoral thesis · {THESIS.archive}</p>
              <h3 className="d3">{THESIS.title}</h3>
              <p className="grey small">{THESIS.summary}</p>
              <div className="row" style={{ marginTop: '20px' }}>
                <a className="btn btn-dark" href={THESIS.url} target="_blank" rel="noopener">
                  Read the PhD thesis ↗
                </a>
                <a
                  className="btn btn-line"
                  href={RESEARCHGATE_PROFILE}
                  target="_blank"
                  rel="noopener"
                >
                  ResearchGate ↗
                </a>
              </div>
              <div className="cite">
                <span>
                  {'Cite or link: '}
                  <strong style={{ fontWeight: '500' }}>{THESIS.handle}</strong>
                </span>
                <CopyButton value={THESIS.handle} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
