import { PersonalityFan } from '../../components/gutsy/PersonalityFan';
import { Link } from '../../components/navigation/Link';

/**
 * What DrGutsy is for, and whom, in the words of the 28 Sep 2026 pilot deck, beside her five
 * personalities fanned out. Picking one opens her in the next section.
 */
export function GutsyHero({ onMeet }: { onMeet: (index: number) => void }) {
  return (
    <div className="overflow-x-clip pt-[clamp(40px,5vw,72px)] pb-[clamp(56px,7vw,100px)]">
      <div className="wrap two items-center">
        <div className="col-[1/span_6]">
          <p className="label">
            <span>
              Our initiatives · <span className="normal-case">DrGutsy</span>
            </span>
          </p>
          <h1 className="d1">Be Curious. Stay Gutsy.</h1>
          <p className="lede mt-7">Simplifying science for women to embody health and happiness.</p>
          <p className="text-muted">
            Making the science of women’s health easier to understand, trust and use. DrGutsy is a
            brainchild of Dr Shruti Pai.
          </p>
          <p className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-paper py-2 pr-4 pl-3.5 text-[.9rem] whitespace-nowrap text-ink-2 max-sm:text-[.82rem]">
            <span className="size-2 rounded-full bg-amber" aria-hidden="true" />
            For perimenopausal women, 40–60 years
          </p>
          <div className="mt-8">
            <Link to="drgutsy" section="personalities" className="btn btn-dark">
              Meet the five personalities <span className="arr">↓</span>
            </Link>
          </div>
        </div>
        <div className="col-[7/span_6] max-lg:mt-10">
          <PersonalityFan onPick={onMeet} />
        </div>
      </div>
    </div>
  );
}
