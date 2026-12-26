import { useState } from 'react';
import { CONTENT, type Podcast } from '../../data/content';
import { sectionId } from '../../routing/views';

/** Podcast: the episodes on News & Media. */
export function PodcastSection() {
  return (
    <section id={sectionId('news', 'podcast')} className="anchor sec bg-paper">
      {CONTENT.podcasts.map((episode) => (
        <Episode key={episode.videoId} {...episode} />
      ))}
    </section>
  );
}

/**
 * An episode that plays in place. Until it is pressed only the cover shows, so nothing is loaded
 * from YouTube. The channel bar under the video stays visible throughout; YouTube does not allow
 * anything to be drawn over its player, so it sits below it, inside the same frame.
 */
function Episode({ videoId, title, guest, show, channel, description }: Podcast) {
  const [playing, setPlaying] = useState(false);
  const url = `https://www.youtube.com/watch?v=${videoId}`;
  // The privacy-enhanced player: YouTube sets no cookies until the visitor plays the video.
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`;
  const thumbnail = (quality: 'maxresdefault' | 'hqdefault') =>
    `https://i.ytimg.com/vi/${videoId}/${quality}.jpg`;

  return (
    <div className="wrap two items-center not-first:mt-[clamp(56px,7vw,104px)]">
      <figure className="col-[1/span_6] overflow-hidden rounded-card bg-white shadow-[0_24px_60px_-28px_rgba(12,13,11,.45)]">
        <div className="relative aspect-video bg-ink">
          {playing ? (
            <iframe
              className="absolute inset-0 size-full"
              src={embedUrl}
              title={`${title} · ${show}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              className="group absolute inset-0 size-full overflow-hidden focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-lime"
              onClick={() => setPlaying(true)}
              aria-label={`Play ${title}`}
            >
              <img
                className="size-full object-cover transition-transform duration-800 ease-soft group-hover:scale-[1.03]"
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
              <span className="absolute top-1/2 left-1/2 -mt-[38px] -ml-[38px] grid size-19 place-items-center rounded-full bg-white/92 shadow-[0_10px_30px_rgba(0,0,0,.25)] [transition:scale_.3s_var(--ease-soft),background_.3s] group-hover:scale-108 group-hover:bg-lime"
                aria-hidden="true"
              >
                <svg className="ml-1" width="26" height="26" viewBox="0 0 24 24">
                  <path d="M7 4.5v15l12-7.5z" fill="#0C0D0B" />
                </svg>
              </span>
            </button>
          )}
        </div>
        <figcaption className="flex items-center border-t border-line bg-white px-4.5 py-3.5">
          <a
            className="group flex min-w-0 items-center gap-3 text-ink"
            href={url}
            target="_blank"
            rel="noopener"
            aria-label={`${channel} on YouTube`}
          >
            <svg
              className="flex-none"
              viewBox="0 0 28 20"
              width="28"
              height="20"
              aria-hidden="true"
            >
              <path
                d="M27.4 3.1A3.5 3.5 0 0 0 25 .6C22.8 0 14 0 14 0S5.2 0 3 .6A3.5 3.5 0 0 0 .6 3.1C0 5.3 0 10 0 10s0 4.7.6 6.9A3.5 3.5 0 0 0 3 19.4c2.2.6 11 .6 11 .6s8.8 0 11-.6a3.5 3.5 0 0 0 2.4-2.5c.6-2.2.6-6.9.6-6.9s0-4.7-.6-6.9z"
                fill="#FF0033"
              />
              <path d="M11.2 14.3V5.7l7.3 4.3z" fill="#fff" />
            </svg>
            <span className="flex min-w-0 flex-col leading-[1.3]">
              <b className="text-[.95rem] font-semibold underline-offset-3 group-hover:underline">
                {channel}
              </b>
              <span className="text-[.8rem] text-muted">{show} · YouTube</span>
            </span>
          </a>
        </figcaption>
      </figure>
      <div className="col-[8/span_5]">
        <p className="label">Podcast · {show}</p>
        <h2 className="d2 text-[clamp(2rem,3.6vw,3.2rem)]">{title}</h2>
        <p className="mb-4 text-[.92rem] text-ink-2">
          {guest} on <b className="font-semibold text-ink">{show}</b> · {channel}
        </p>
        <p>{description}</p>
        <div className="flex flex-wrap items-center gap-3 mt-8">
          <a className="btn btn-dark" href={url} target="_blank" rel="noopener">
            Watch on YouTube <span className="arr">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
