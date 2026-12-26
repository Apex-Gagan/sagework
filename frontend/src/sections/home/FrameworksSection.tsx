import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';
import { SageOs } from '../../components/shared/SageOs';
import { TriadTree } from '../../components/shared/TriadTree';

/** SAGE Triad and SAGE OS at a glance; Our Approach has the full explanation. */
export function FrameworksSection() {
  return (
    <>
      <div className="sec bg-paper">
        <div className="wrap">
          <div className="head">
            <div>
              <p className="label">The SAGE Triad</p>
              <h2 className="d2">Three domains. One human system.</h2>
            </div>
            <Link to="approach" section="sage-triad" className="ul">
              The SAGE Triad <span className="arr">→</span>
            </Link>
          </div>
          <Media id="triad-film" className="mt-[clamp(8px,2vw,24px)] mb-[clamp(32px,4vw,56px)] rounded-panel max-md:rounded-card" />
          <TriadTree variant="short" />
        </div>
      </div>
      <div className="sec">
        <div className="wrap">
          <div className="head">
            <div>
              <p className="label">SAGE OS</p>
              <h2 className="d2">From assessment to implementation</h2>
            </div>
            <Link to="approach" section="sage-os" className="ul">
              How SAGE OS works <span className="arr">→</span>
            </Link>
          </div>
          <SageOs variant="label" />
        </div>
      </div>
    </>
  );
}
