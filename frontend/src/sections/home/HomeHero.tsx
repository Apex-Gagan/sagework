import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';

/** Hero and brand promise. */
export function HomeHero() {
  return (
    <div className="vhero hhero">
      <Media id="home-hero" className="vhero-video ph-dark" sized={false} priority />
      <div className="vhero-scrim"></div>
      <div className="wrap vhero-copy">
        <div>
          <p className="label">Evidence-led advisory &amp; design practice</p>
          <h1 className="d1">DESIGNING HUMAN SYSTEMS FOR HEALTH, RESILIENCE AND PERFORMANCE</h1>
          <p className="lede">
            Sagework helps leaders, institutions and organisations identify Human Adaptation Gaps
            and design practical systems that support both people and organisational performance.
          </p>
          <div className="row mt">
            <Link to="about" section="sagework" className="btn btn-dark">
              Explore Sagework <span className="arr">→</span>
            </Link>
            <Link to="about" section="hero" className="ul">
              Meet Dr Shruti Pai <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
