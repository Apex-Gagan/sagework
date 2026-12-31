import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';

/** Hero and brand promise. */
export function HomeHero() {
  return (
    <div className="relative isolate flex min-h-[clamp(560px,calc(100svh-var(--navh,73px)),1080px)] items-end overflow-hidden bg-[#23261c] text-white">
      <Media id="home-hero" className="vhero-video ph-dark" sized={false} priority />
      <div className="vhero-scrim"></div>
      <div className="wrap flex w-full flex-wrap items-end justify-between gap-8 py-[clamp(32px,4vw,64px)]">
        <div className="vhero-copy max-w-[1000px]">
          <p className="label text-white/90">Evidence-led advisory &amp; design practice</p>
          {/* on the smallest phones it shrinks, so that PERFORMANCE still fits on a line */}
          <h1 className="d1 text-[clamp(min(11vw,2.6rem),5.6vw,5.9rem)]">DESIGNING HUMAN SYSTEMS FOR HEALTH, RESILIENCE AND PERFORMANCE</h1>
          <p className="lede mt-6 mb-0 text-white/88">
            Sagework helps leaders, institutions and organisations identify Human Adaptation Gaps
            and design practical systems that support both people and organisational performance.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-8">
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
