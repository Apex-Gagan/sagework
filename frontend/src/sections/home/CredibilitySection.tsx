import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';

/** The founder, then DrGutsy. Her publications are in Knowledge, under Research. */
export function CredibilitySection() {
  return (
    <>
      <div className="sec bg-paper">
        <div className="wrap two items-center">
          <figure className="fphoto col-[1/span_5] [&_img]:object-[74%_50%]">
            <Media id="home-founder" sized={false} />
          </figure>
          <div className="col-[7/span_6]">
            <p className="label">Meet Dr Shruti Pai · Founder and Director</p>
            <h2 className="d2">Science. Business. Design. A single perspective.</h2>
            <p className="text-ink">
              Dr Shruti Pai brings more than two decades of cross-sector experience to Sagework,
              combining scientific research, entrepreneurship and human systems design to translate
              unmet human needs into practical solutions.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-8">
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
      <div className="sec-s">
        <div className="wrap">
          <Link to="dr-gutsy" className="grid grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-end gap-[clamp(24px,6vw,100px)] rounded-[26px] bg-paper p-[clamp(28px,5vw,72px)] transition-transform duration-400 ease-soft hover:-translate-y-1 max-md:grid-cols-1">
            <div>
              <p className="label">
                <span>
                  Our initiative · <span className="normal-case">DrGutsy</span>
                </span>
              </p>
              <h2 className="d2 m-0 max-w-[12ch]">Curiosity backed by evidence.</h2>
            </div>
            <div>
              <p className="lede text-ink">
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
