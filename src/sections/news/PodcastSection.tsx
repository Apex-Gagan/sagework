import { sectionId } from '../../routing/views';

const PODCAST = {
  url: 'https://www.youtube.com/watch?v=Ep8o_8JPGUI',
  videoId: 'Ep8o_8JPGUI',
  title: 'Gut, Growth and Guidance',
  show: 'Expressions Podcast',
  channel: 'The New Indian Express',
  description:
    'Dr Shruti Pai joins The New Indian Express’s Expressions Podcast to talk about the gut, growth and guidance.',
};

const thumbnail = (quality: 'maxresdefault' | 'hqdefault') =>
  `https://i.ytimg.com/vi/${PODCAST.videoId}/${quality}.jpg`;

/** Podcast: the episode on YouTube, with its cover linking straight to it. */
export function PodcastSection() {
  return (
    <section id={sectionId('news', 'podcast')} className="anchor sec paper">
      <div className="wrap two podcast">
        <a
          className="podcast-cover"
          href={PODCAST.url}
          target="_blank"
          rel="noopener"
          aria-label={`Watch ${PODCAST.title} on YouTube`}
        >
          <img
            src={thumbnail('maxresdefault')}
            alt=""
            loading="lazy"
            decoding="async"
            onError={(event) => {
              // Not every video has a full-size thumbnail.
              const fallback = thumbnail('hqdefault');
              if (event.currentTarget.src !== fallback) event.currentTarget.src = fallback;
            }}
          />
          <span className="podcast-play" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24">
              <path d="M7 4.5v15l12-7.5z" fill="#0C0D0B" />
            </svg>
          </span>
        </a>
        <div className="c-r">
          <p className="label">Podcast · {PODCAST.show}</p>
          <h2 className="d2">{PODCAST.title}</h2>
          <p className="podcast-show">
            Dr Shruti Pai on <b>{PODCAST.show}</b> · {PODCAST.channel}
          </p>
          <p>{PODCAST.description}</p>
          <div className="row mt">
            <a className="btn btn-dark" href={PODCAST.url} target="_blank" rel="noopener">
              Watch on YouTube <span className="arr">↗</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
