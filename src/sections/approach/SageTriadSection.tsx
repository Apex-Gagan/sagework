import { Media } from '../../components/shared/Media';
import { TriadColumns } from '../../components/shared/TriadColumns';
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
        <Media id="triad-film" className="triad-film" />
        <TriadColumns variant="long" />
        <p className="d3" style={{ margin: '64px 0 0', maxWidth: '40ch' }}>
          The SAGE Triad identifies where these three domains reinforce one another and where the
          system needs to change.
        </p>
      </div>
    </section>
  );
}
