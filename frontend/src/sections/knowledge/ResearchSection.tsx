import { CopyButton } from '../../components/shared/CopyButton';
import { CONTENT } from '../../data/content';
import { sectionId } from '../../routing/views';

const { thesis } = CONTENT;

/** Research: Dr Shruti Pai's academic work and doctoral thesis. The Knowledge page puts its tabs below. */
export function ResearchSection() {
  return (
    <section id={sectionId('knowledge', 'research')} className="anchor">
      <div className="sec-s bg-paper">
        <div className="wrap two items-center">
          <div className="col-[1/span_6]">
            <p className="label">Dr Shruti Pai's academic research</p>
            <h2 className="d2">From early-life biology to a connected understanding of health.</h2>
            <p className="text-muted">
              Dr Shruti Pai’s academic research focuses on clinical nutrition, the maternal and
              infant gut microbiome, growth and body composition. This work informs her wider
              interest in the connections between biology, environment and behaviour.
            </p>
          </div>
          <div className="col-[8/span_5]">
            <div className="rounded-card border border-line bg-white p-[clamp(26px,3vw,40px)]">
              <p className="label">Doctoral thesis · {thesis.archive}</p>
              <h3 className="d3">{thesis.title}</h3>
              <p className="text-muted text-[.86rem]">{thesis.summary}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a className="btn btn-dark" href={thesis.url} target="_blank" rel="noopener">
                  Read the PhD thesis ↗
                </a>
                <a
                  className="btn btn-line"
                  href={thesis.profileUrl}
                  target="_blank"
                  rel="noopener"
                >
                  ResearchGate ↗
                </a>
              </div>
              <div className="mt-4.5 flex flex-wrap items-center gap-3 rounded-xl bg-paper px-4 py-3.5 text-[.86rem] break-all">
                <span>
                  {'Cite or link: '}
                  <strong className="font-medium">{thesis.handle}</strong>
                </span>
                <CopyButton value={thesis.handle} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
