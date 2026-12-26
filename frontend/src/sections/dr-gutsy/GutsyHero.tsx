import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';

const TAGS = [
  'Hormonal health',
  'Periods & PCOS',
  'Fertility',
  'Pregnancy & the first 1,000 days',
  'Perimenopause',
  'Menopause',
  'The gut–hormone connection',
];

/** What DrGutsy is and the character behind it, beside the hero image (a placeholder until it is supplied). */
export function GutsyHero() {
  return (
    <>
      <div className="pt-[clamp(40px,5vw,72px)] pb-[clamp(56px,7vw,100px)]">
        <div className="wrap two items-center">
          <div className="col-[1/span_7]">
            <p className="label">
              <span>
                Our initiatives · <span className="normal-case">DrGutsy</span>
              </span>
            </p>
            <h1 className="d1">Women’s health, understood through science.</h1>
            <p className="lede mt-7">
              DrGutsy is Sagework’s women’s health education initiative, created by Dr Shruti Pai to
              help women understand their biology, ask informed questions and navigate the
              transitions of life with confidence.
            </p>
            <p className="text-muted">
              The DrGutsy character brings curiosity, empathy and scientific rigour to conversations
              about hormonal health, fertility, maternal health, midlife and the gut microbiome.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-8">
              <Link to="dr-gutsy" section="questions" className="btn btn-dark">
                Explore the questions <span className="arr">↓</span>
              </Link>
              <Link to="knowledge" section="white-papers" className="ul">
                The WISE series <span className="arr">→</span>
              </Link>
            </div>
          </div>
          <div className="col-[8/span_5]">
            <Media
              id="gutsy-character"
              placeholder
              className="h-auto w-full rounded-panel bg-paper max-lg:mt-7"
            />
          </div>
        </div>
      </div>
      <div className="wrap pb-[clamp(48px,6vw,80px)]">
        <div className="flex flex-wrap gap-2">
          {TAGS.map((tag) => (
            <span key={tag} className="rounded-full bg-paper px-3.5 py-2 text-[.9rem]">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
