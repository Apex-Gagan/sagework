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
      <div className="hero">
        <div className="wrap two" style={{ alignItems: 'center' }}>
          <div style={{ gridColumn: '1 / span 7' }}>
            <p className="label">
              <span>
                Our initiatives · <span className="keep-case">DrGutsy</span>
              </span>
            </p>
            <h1 className="d1">Women’s health, understood through science.</h1>
            <p className="lede">
              DrGutsy is Sagework’s women’s health education initiative, created by Dr Shruti Pai to
              help women understand their biology, ask informed questions and navigate the
              transitions of life with confidence.
            </p>
            <p className="grey">
              The DrGutsy character brings curiosity, empathy and scientific rigour to conversations
              about hormonal health, fertility, maternal health, midlife and the gut microbiome.
            </p>
            <div className="row mt">
              <Link to="dr-gutsy" section="questions" className="btn btn-dark">
                Explore the questions <span className="arr">↓</span>
              </Link>
              <Link to="knowledge" section="white-papers" className="ul">
                The WISE series <span className="arr">→</span>
              </Link>
            </div>
          </div>
          <div className="gutsy-art" style={{ gridColumn: '8 / span 5' }}>
            <Media id="gutsy-character" placeholder />
          </div>
        </div>
      </div>
      <div className="wrap" style={{ paddingBottom: 'clamp(48px,6vw,80px)' }}>
        <div className="tags" style={{ margin: 0 }}>
          {TAGS.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
    </>
  );
}
