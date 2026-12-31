import triadLogo from '../../assets/sage-triad-logo.svg';
import { Media } from '../../components/shared/Media';
import { TriadLeaves } from '../../components/shared/TriadLeaves';
import { sectionId } from '../../routing/views';

/** Where the film turns to white and its own closing logo: the hero shows the scenes before that. */
const SCENES_END = 16.85;

/** The SAGE Triad in full: its film as an opening, with its logo and words, then its three domains. */
export function SageTriadSection() {
  return (
    <>
      <section
        id={sectionId('approach', 'sage-triad')}
        className="thero anchor relative isolate flex items-end overflow-hidden bg-[#23261c] text-white"
      >
        <Media id="triad-film" className="thero-film" sized={false} until={SCENES_END} />
        <div className="thero-scrim"></div>
        <div className="wrap two w-full items-end gap-y-6 py-[clamp(32px,4vw,64px)]">
          <div className="col-[1/span_7]">
            <img className="logo-label" src={triadLogo} alt="The SAGE Triad" />
            <h2 className="d1 text-[clamp(2.3rem,5vw,5.2rem)]">
              Three domains. <span className="lg:block">One human system.</span>
            </h2>
          </div>
          <p className="lede col-[8/span_5] m-0 text-white/88">
            The SAGE Triad identifies where these three domains reinforce one another and where the
            system needs to change.
          </p>
        </div>
      </section>
      <div className="sec">
        <div className="wrap">
          <TriadLeaves variant="long" />
        </div>
      </div>
    </>
  );
}
