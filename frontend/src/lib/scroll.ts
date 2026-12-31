import { prefersReducedMotion } from './motion';

/** What a visitor does to take the page over: from then on it is theirs, and nothing moves it. */
const TAKEOVERS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** How long a place is kept after arriving, while late fonts and pictures still move the page. */
const SETTLE = 3000;

/** Ends the glide under way, if there is one. */
let stop = () => {};

/**
 * Scrolls the page to where `aim` says, and makes sure it gets there. The browser's own smooth
 * scroll takes its aim once and can be cut short, which leaves the page partway, with the section
 * before still showing. This one aims again on every frame, always ends in place, and stays there
 * while the page settles, however few frames a slow device draws. A visitor who scrolls, taps or
 * presses a key takes over at once.
 */
export function glide(aim: () => number, { instant = false } = {}): () => void {
  stop();
  let frame = 0;
  let timer = 0;
  let kept: number | null = null;

  const put = () => {
    const last = document.documentElement.scrollHeight - window.innerHeight;
    const top = Math.max(0, Math.min(last, aim()));
    if (Math.abs(window.scrollY - top) >= 1) {
      // moved since, and not by the page settling: the visitor dragged the scroll bar
      if (kept !== null && Math.abs(window.scrollY - kept) > 1) return end();
      window.scrollTo({ top, behavior: 'instant' });
    }
    kept = window.scrollY;
  };
  const settling = new ResizeObserver(put);

  const end = () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    settling.disconnect();
    TAKEOVERS.forEach((type) => window.removeEventListener(type, end));
  };
  const arrive = () => {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    put();
    settling.observe(document.body);
    timer = window.setTimeout(end, SETTLE);
  };

  stop = end;
  TAKEOVERS.forEach((type) => window.addEventListener(type, end, { passive: true }));

  const from = window.scrollY;
  const distance = Math.abs(aim() - from);
  if (instant || prefersReducedMotion || distance < 1) {
    arrive();
    return end;
  }

  const lasts = Math.min(950, 420 + distance * 0.12);
  let began: number | null = null;
  const step = (now: number) => {
    began ??= now;
    const t = Math.min(1, (now - began) / lasts);
    if (t === 1) {
      arrive();
      return;
    }
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    window.scrollTo({ top: from + (aim() - from) * eased, behavior: 'instant' });
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  timer = window.setTimeout(arrive, lasts + 150);
  return end;
}

/**
 * Scrolls so that the element sits `offset` px below the top. Left out, that is the element's own
 * scroll margin: `.anchor` gives sections the height of the sticky header.
 */
export function scrollToElement(
  element: HTMLElement | null,
  { offset, instant }: { offset?: number; instant?: boolean } = {},
): () => void {
  if (!element) return () => {};
  const margin = () => offset ?? (parseFloat(getComputedStyle(element).scrollMarginTop) || 0);
  return glide(() => element.getBoundingClientRect().top + window.scrollY - margin(), { instant });
}
