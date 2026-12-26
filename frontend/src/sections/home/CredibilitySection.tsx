import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';

/** The founder, then DrGutsy. Her publications are in Knowledge, under Research. */
export function CredibilitySection() {
  return (
    <>
      <div className="sec paper">
        <div className="wrap two hfounder">
          <figure className="fphoto" style={{ gridColumn: '1 / span 5' }}>
            <Media id="home-founder" sized={false} />
          </figure>
          <div style={{ gridColumn: '7 / span 6' }}>
            <p className="label">Meet Dr Shruti Pai · Founder and Director</p>
            <h2 className="d2">Science. Business. Design. A single perspective.</h2>
            <p style={{ color: 'var(--ink)' }}>
              Dr Shruti Pai brings more than two decades of cross-sector experience to Sagework,
              combining scientific research, entrepreneurship and human systems design to translate
              unmet human needs into practical solutions.
            </p>
            <div className="row mt">
              <Link to="about" section="hero" className="btn btn-dark">
                Meet the founder <span className="arr">→</span>
              </Link>
              <a
                className="btn btn-line"
                href="https://shodhganga.inflibnet.ac.in/handle/10603/677114"
                target="_blank"
                rel="noopener"
              >
                PhD thesis ↗
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="sec s">
        <div className="wrap">
          <Link to="dr-gutsy" className="feature paper gutsy-row">
            <div>
              <p className="label">
                <span>
                  Our initiative · <span className="keep-case">DrGutsy</span>
                </span>
              </p>
              <h2 className="d2">Curiosity backed by evidence.</h2>
            </div>
            <div>
              <p className="lede">
                DrGutsy makes women’s health science accessible, helping women ask informed
                questions across every life stage.
              </p>
              <span className="ul">
                Explore DrGutsy <span className="arr">→</span>
              </span>
            </div>
          </Link>
        </div>
      </div>
    </>
  );
}
