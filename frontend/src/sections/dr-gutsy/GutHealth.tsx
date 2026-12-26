import { Link } from '../../components/navigation/Link';
import { sectionId } from '../../routing/views';

/** Gut health: where Dr Shruti's microbiome research meets women's health. */
export function GutHealth() {
  return (
    <section id={sectionId('dr-gutsy', 'gut-health')} className="anchor sec paper">
      <div className="wrap two">
        <div className="c-l">
          <p className="label">Gut health</p>
          <h2 className="d2">The gut–hormone connection.</h2>
        </div>
        <div className="c-r">
          <p className="lede" style={{ color: 'var(--ink)' }}>
            Explore the relationships between nutrition, the microbiome and hormonal health,
            distinguishing established science from emerging research.
          </p>
          <div className="row mt">
            <Link to="knowledge" section="explainers" className="btn btn-line">
              A journey through the gut <span className="arr">→</span>
            </Link>
            <Link to="knowledge" section="research" className="ul">
              Academic research <span className="arr">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
