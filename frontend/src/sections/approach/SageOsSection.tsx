import { SageOs } from '../../components/shared/SageOs';
import { sectionId } from '../../routing/views';

/** SAGE OS: the working method, from assessment to action. */
export function SageOsSection() {
  return (
    <section id={sectionId('approach', 'sage-os')} className="anchor sec paper">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">SAGE OS</p>
            <h2 className="d2">A disciplined framework from assessment to action.</h2>
          </div>
        </div>
        <SageOs variant="detail" />
        <p className="os-note">
          Accountability is built into the process. Every agreed engagement defines scope,
          responsibilities and appropriate measures of progress; evaluation informs the decision to
          continue, adjust or expand.
        </p>
      </div>
    </section>
  );
}
