import { Link } from '../../components/navigation/Link';

/** The challenge, and Sagework's answer to it, in brief. */
export function ChallengeSection() {
  return (
    <div className="sec">
      <div className="wrap two max-lg:gap-y-14">
        <div className="col-[1/span_6]">
          <p className="label">The challenge</p>
          <h2 className="d2">
            When systems work against people, performance becomes harder to sustain.
          </h2>
          <p className="text-muted">
            Sagework identifies the gap between what people need and what their environments and
            daily practices demand.
          </p>
          <Link to="about" section="adaptation-gap" className="ul">
            The Human Adaptation Gap <span className="arr">→</span>
          </Link>
        </div>
        <div className="col-[8/span_5]">
          <p className="label">About Sagework</p>
          <h2 className="d3">From evidence to institutional action</h2>
          <p className="lede text-ink">
            We work with leaders to align environments, operating practices and human needs,
            translating scientific insight into feasible solutions.
          </p>
          <Link to="about" className="ul">
            About Sagework <span className="arr">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
