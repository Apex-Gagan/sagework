import { sectionId } from '../../routing/views';
import { WisePapers } from './WisePapers';

/** Midlife health: perimenopause, menopause and the years beyond. */
export function MidlifeHealth() {
  return (
    <section id={sectionId('dr-gutsy', 'midlife')} className="anchor sec">
      <div className="wrap two">
        <div className="c-l">
          <p className="label">Midlife health</p>
          <h2 className="d2">Perimenopause, menopause and the years beyond.</h2>
        </div>
        <div className="c-r">
          <p className="lede" style={{ color: 'var(--ink)' }}>
            Understand perimenopause, menopause and the questions women can raise with qualified
            professionals.
          </p>
          <WisePapers numbers={['01', '06']} />
        </div>
      </div>
    </section>
  );
}
