import { sectionId } from '../../routing/views';
import { WisePapers } from './WisePapers';

/** Maternal health: pregnancy, mother to child and the first 1,000 days. */
export function MaternalHealth() {
  return (
    <section id={sectionId('dr-gutsy', 'maternal')} className="anchor sec paper">
      <div className="wrap two">
        <div className="c-l">
          <p className="label">Maternal health</p>
          <h2 className="d2">Pregnancy and the first 1,000 days.</h2>
        </div>
        <div className="c-r">
          <p className="lede" style={{ color: 'var(--ink)' }}>
            Explore nutrition, the maternal microbiome and the conditions that shape pregnancy,
            postpartum and early development.
          </p>
          <WisePapers numbers={['04', '05']} />
        </div>
      </div>
    </section>
  );
}
