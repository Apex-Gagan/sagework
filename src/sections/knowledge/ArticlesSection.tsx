import { EntryList } from '../../components/shared/EntryList';
import { ContentToCome, Pending } from '../../components/shared/Pending';
import { ARTICLES } from '../../data/articles';
import { sectionId } from '../../routing/views';

/** Articles & Blogs, from data/articles.ts, or a placeholder until there are some. */
export function ArticlesSection() {
  return (
    <Pending>
      <section id={sectionId('knowledge', 'articles')} className="anchor sec paper">
        <div className="wrap two">
          <div className="c-l">
            <p className="label">Articles &amp; blogs</p>
            <h2 className="d2">Bringing research into the wider conversation.</h2>
          </div>
          <div className="c-r">
            <p className="lede" style={{ color: 'var(--ink)' }}>
              Plain-language research explanations, analysis of health claims, commentary on new
              findings and perspectives on food, environments and human systems.
            </p>
            {ARTICLES.length === 0 && (
              <ContentToCome title="First articles and blogs" owner="content creator">
                Titles, summaries and publication dates for the launch set.
              </ContentToCome>
            )}
          </div>
        </div>
        {ARTICLES.length > 0 && (
          <div className="wrap" style={{ marginTop: 'clamp(40px,5vw,72px)' }}>
            <EntryList entries={ARTICLES} />
          </div>
        )}
      </section>
    </Pending>
  );
}
