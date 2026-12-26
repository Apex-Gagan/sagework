import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CONTENT, type SocialNetwork } from '../../data/content';
import { prefersReducedMotion } from '../../lib/motion';

/** Brand marks on a 24 × 24 grid, drawn in the current colour. */
const ICONS: Record<SocialNetwork, ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.25" />
    </>
  ),
  facebook: (
    <path d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v2H7v4h2v7h4v-7h3l1-4h-4V9c0-.6.4-1 1-1z" />
  ),
  tiktok: (
    <path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.2v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.6a5.8 5.8 0 1 0 5 5.8V9.1a7.3 7.3 0 0 0 4.3 1.4V7.3a4.3 4.3 0 0 1-3.2-1.5z" />
  ),
  youtube: (
    <>
      <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.5 2.5 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8z" />
      <path className="soc-play" d="M10 15.1V8.9l5.4 3.1z" />
    </>
  ),
  linkedin: (
    <>
      <path d="M3.3 8.8h3.2V20H3.3z" />
      <circle cx="4.9" cy="5.4" r="1.9" />
      <path d="M9.9 8.8H13v1.5c.5-.9 1.6-1.8 3.3-1.8 3.4 0 4.4 2.2 4.4 5.2V20h-3.3v-5.6c0-1.4-.1-3-1.9-3s-2.2 1.4-2.2 2.9V20H9.9z" />
    </>
  ),
};

/**
 * Logos to set beside text, where a bare mark would read as part of a word: LinkedIn's "in" cut
 * out of a rounded square, as wide and as tall as the Instagram outline (2 to 22 on the grid).
 */
const LOGOS: Partial<Record<SocialNetwork, ReactNode>> = {
  linkedin: (
    <path
      fillRule="evenodd"
      d="M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3zM6.78 10.23h1.92v6.72H6.78zM7.74 7.05a1.14 1.14 0 1 0 0 2.28a1.14 1.14 0 1 0 0-2.28zM10.74 10.23H12.6v.9c.3-.54.96-1.08 1.98-1.08 2.04 0 2.64 1.32 2.64 3.12v3.78h-1.98v-3.36c0-.84-.06-1.8-1.14-1.8s-1.32.84-1.32 1.74v3.42h-1.98z"
    />
  ),
};

/**
 * One network's brand mark, drawn in the current colour. `logo` gives the network's full logo
 * where it has one, for setting beside text. `size` is in pixels, or any CSS length.
 */
export function SocialIcon({
  network,
  size = 20,
  logo = false,
}: {
  network: SocialNetwork;
  size?: number | string;
  logo?: boolean;
}) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      {(logo && LOGOS[network]) || ICONS[network]}
    </svg>
  );
}

/**
 * Round icons for Sagework's social accounts. At rest they are quiet; on hover or focus each one
 * fills with its network's colour and its mark moves in its own way. They rise in one after
 * another the first time they scroll into view.
 */
export function SocialLinks() {
  const listRef = useRef<HTMLUListElement>(null);
  const [waiting, setWaiting] = useState(!prefersReducedMotion);

  useEffect(() => {
    if (!waiting) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setWaiting(false);
        observer.disconnect();
      },
      { rootMargin: '0px 0px -40px 0px' },
    );
    observer.observe(listRef.current!);
    return () => observer.disconnect();
  }, [waiting]);

  return (
    <ul ref={listRef} className={waiting ? 'soc waiting' : 'soc'} aria-label="Follow us">
      {CONTENT.socialLinks.map(({ network, name, account, url }, index) => (
        <li key={network} style={{ '--i': index } as CSSProperties}>
          <a
            className={`soc-link soc-${network}`}
            href={url}
            target="_blank"
            rel="noopener"
            aria-label={`${name}: ${account}`}
            data-name={name}
          >
            <SocialIcon network={network} />
          </a>
        </li>
      ))}
    </ul>
  );
}
