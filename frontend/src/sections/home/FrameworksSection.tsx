import osLogo from '../../assets/sage-os-logo.svg';
import triadLogo from '../../assets/sage-triad-logo.svg';
import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';
import { SageOs } from '../../components/shared/SageOs';
import { TriadLeaves } from '../../components/shared/TriadLeaves';

/** SAGE Triad and SAGE OS at a glance; Our Approach has the full explanation. */
export function FrameworksSection() {
  return (
    <>
      <div className="sec bg-paper">
        <div className="wrap">
          <div className="head">
            <div>
              <img className="logo-label" src={triadLogo} alt="The SAGE Triad" />
              <h2 className="d2">Three domains. One human system.</h2>
            </div>
            <Link to="approach" section="sage-triad" className="ul">
              The SAGE Triad <span className="arr">→</span>
            </Link>
          </div>
          <Media id="triad-film" className="mb-head rounded-panel max-md:rounded-card" />
          <TriadLeaves variant="short" />
        </div>
      </div>
      <div className="sec">
        <div className="wrap">
          <div className="head">
            <div>
              <img className="logo-label" src={osLogo} alt="SAGE OS" />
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
