import { ContentToCome } from '../../components/shared/Pending';
import { SocialIcon } from '../../components/shared/SocialLinks';
import { SHOW_PENDING_CONTENT } from '../../config/launch';
import { CONTENT, type Entry } from '../../data/content';
import { cx } from '../../lib/classes';
import { sectionId } from '../../routing/views';

const DATE = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Articles & Blogs: Dr Shruti Pai's posts and articles, the latest first and widest. Until the
 * `articles` table has some, the section is a placeholder, shown only with the pending content.
 */
export function ArticlesSection() {
  const { articles } = CONTENT;
  if (articles.length === 0 && !SHOW_PENDING_CONTENT) return null;
  return (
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
          {articles.length === 0 && (
            <ContentToCome title="First articles and blogs" owner="content creator">
              Titles, summaries and publication dates for the launch set.
            </ContentToCome>
          )}
        </div>
      </div>
      {articles.length > 0 && (
        <div className="wrap mt-[clamp(40px,5vw,72px)] grid gap-[clamp(14px,1.6vw,22px)] md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, index) => (
            <ArticleCard key={article.url} {...article} lead={index === 0} />
          ))}
        </div>
      )}
    </section>
  );
}

/**
 * One article, opening where it was published. The whole card is its link; the title carries the
 * link's name. The first card, the latest, takes two columns and shows its title larger.
 */
function ArticleCard({ date, title, source, summary, url, lead }: Entry & { lead: boolean }) {
  const onLinkedIn = source.toLowerCase() === 'linkedin';
  return (
    <article
      className={cx(
        'group relative flex min-w-0 flex-col rounded-card border border-line bg-white p-[clamp(24px,2.6vw,36px)] transition-[translate,border-color,box-shadow] duration-400 ease-soft focus-within:-translate-y-1 hover:-translate-y-1 hover:border-moss hover:shadow-[0_22px_50px_-30px_rgba(89,117,11,.35)]',
        lead && 'md:col-span-2',
      )}
    >
      <p className="m-0 flex items-center justify-between gap-4 text-[.82rem] text-muted">
        <span className="flex items-center gap-2 font-medium text-forest">
          {onLinkedIn && <SocialIcon network="linkedin" size={18} logo />}
          {source || 'Sagework'}
        </span>
        <time dateTime={date}>{DATE.format(new Date(date))}</time>
      </p>
      <h3
        className={cx(
          'mt-[clamp(22px,2.4vw,34px)] mb-3 font-display font-medium tracking-[-.03em] text-balance',
          lead
            ? 'text-[clamp(1.7rem,2.9vw,2.6rem)] leading-[1.06]'
            : 'text-[clamp(1.35rem,1.8vw,1.6rem)] leading-[1.15]',
        )}
      >
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-forest"
        >
          {title}
          <span className="sr-only">{`, on ${source || 'Sagework'} (opens in a new tab)`}</span>
        </a>
      </h3>
      {summary && (
        <p
          className={cx(
            'mb-0 text-ink-2',
            lead ? 'max-w-[52ch] text-[1.02rem]' : 'text-[.94rem]',
          )}
        >
          {summary}
        </p>
      )}
      {/* The card's link says it to screen readers; this is what it looks like. */}
      <span className="mt-auto self-start pt-6" aria-hidden="true">
        <span className="ul text-[.92rem] group-hover:[background-position:100%_100%] group-hover:[background-size:0_1px]">
          {source ? `Read on ${source}` : 'Read the article'}
          <span className="arr group-hover:translate-x-1">↗</span>
        </span>
      </span>
    </article>
  );
}
