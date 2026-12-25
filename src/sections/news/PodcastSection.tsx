import { useState } from 'react';
import { PODCASTS, type Podcast } from '../../data/news';
import { sectionId } from '../../routing/views';

/** Podcast: the episodes on News & Media. */
export function PodcastSection() {
  return (
    <section id={sectionId('news', 'podcast')} className="anchor sec paper">
      {PODCASTS.map((episode) => (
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
    <div className="wrap two podcast">
      <figure className="podcast-player">
        <div className="podcast-stage">
          {playing ? (
            <iframe
              src={embedUrl}
              title={`${title} · ${show}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              className="podcast-cover"
              onClick={() => setPlaying(true)}
              aria-label={`Play ${title}`}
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
            </button>
          )}
        </div>
        <figcaption className="podcast-bar">
          <a
            className="podcast-channel"
            href={url}
            target="_blank"
            rel="noopener"
            aria-label={`${channel} on YouTube`}
          >
            <svg
              className="podcast-yt"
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
            <span className="podcast-channel-text">
              <b>{channel}</b>
              <span>{show} · YouTube</span>
            </span>
          </a>
        </figcaption>
      </figure>
      <div className="c-r">
        <p className="label">Podcast · {show}</p>
        <h2 className="d2">{title}</h2>
        <p className="podcast-show">
          {guest} on <b>{show}</b> · {channel}
        </p>
        <p>{description}</p>
        <div className="row mt">
          <a className="btn btn-dark" href={url} target="_blank" rel="noopener">
            Watch on YouTube <span className="arr">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
}
