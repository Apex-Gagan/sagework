import { EntryList } from '../../components/shared/EntryList';
import { ContentToCome, Pending } from '../../components/shared/Pending';
import { CONTENT } from '../../data/content';
import { sectionId } from '../../routing/views';

/** Articles & Blogs, or a placeholder until there are some. */
export function ArticlesSection() {
  return (
    <Pending>
      <section id={sectionId('knowledge', 'articles')} className="anchor sec bg-paper">
        <div className="wrap two">
          <div className="col-[1/span_5]">
            <p className="label">Articles &amp; blogs</p>
            <h2 className="d2">Bringing research into the wider conversation.</h2>
          </div>
          <div className="col-[7/span_6]">
            <p className="lede text-ink">
              Plain-language research explanations, analysis of health claims, commentary on new
              findings and perspectives on food, environments and human systems.
            </p>
            {CONTENT.articles.length === 0 && (
              <ContentToCome title="First articles and blogs" owner="content creator">
                Titles, summaries and publication dates for the launch set.
              </ContentToCome>
            )}
          </div>
        </div>
        {CONTENT.articles.length > 0 && (
          <div className="wrap mt-[clamp(40px,5vw,72px)]">
            <EntryList entries={CONTENT.articles} />
          </div>
        )}
      </section>
    </Pending>
  );
}
