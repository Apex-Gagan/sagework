import osLogo from '../../assets/sage-os-logo.svg';
import { SageOs } from '../../components/shared/SageOs';
import { sectionId } from '../../routing/views';

/** SAGE OS: the working method, from assessment to action. */
export function SageOsSection() {
  return (
    <section id={sectionId('approach', 'sage-os')} className="anchor sec bg-paper">
      <div className="wrap">
        <div className="head">
          <div>
            <img className="logo-label" src={osLogo} alt="SAGE OS" />
            <h2 className="d2">A disciplined framework from assessment to action.</h2>
          </div>
        </div>
        <SageOs variant="detail" />
        <p className="mt-head mb-0 max-w-[70ch] text-[1.05rem]">
          Accountability is built into the process. Every agreed engagement defines scope,
          responsibilities and appropriate measures of progress; evaluation informs the decision to
          continue, adjust or expand.
        </p>
      </div>
    </section>
  );
}
