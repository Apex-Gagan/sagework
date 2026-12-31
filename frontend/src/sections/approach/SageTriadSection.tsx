import { Media } from '../../components/shared/Media';
import { TriadTree } from '../../components/shared/TriadTree';
import { sectionId } from '../../routing/views';

/** The SAGE Triad in full: biology, environment, behaviour. */
export function SageTriadSection() {
  return (
    <section id={sectionId('approach', 'sage-triad')} className="anchor sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">The SAGE Triad</p>
            <h2 className="d2">Three domains. One human system.</h2>
          </div>
        </div>
        <Media id="triad-film" className="mt-[clamp(8px,2vw,24px)] mb-[clamp(32px,4vw,56px)] rounded-panel max-md:rounded-card" />
        <TriadTree variant="long" />
        <p className="d3 mt-head mb-0 max-w-[40ch]">
          The SAGE Triad identifies where these three domains reinforce one another and where the
          system needs to change.
        </p>
      </div>
    </section>
  );
}
