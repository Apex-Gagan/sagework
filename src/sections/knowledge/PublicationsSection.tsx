import { PublicationsList } from '../../components/research/PublicationsList';
import { sectionId } from '../../routing/views';

/** Academic Research: journal publications and preprints. */
export function PublicationsSection() {
  return (
    <section id={sectionId('knowledge', 'academic-research')} className="anchor sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">Research publications</p>
            <h2 className="d2">Published research and original sources.</h2>
          </div>
          <p>
            Journal publications on infant growth, body composition, breastfeeding and the gut
            microbiome, with preprint manuscripts shown separately from peer-reviewed work.
          </p>
        </div>
        <PublicationsList />
      </div>
    </section>
  );
}
