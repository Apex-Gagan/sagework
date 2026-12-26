import { useEffect, type RefObject } from 'react';

/**
 * The header logo (src/assets/brand-logo.png, 1041 x 230): its ink starts 6px in and is 1029px
 * wide, and 217px tall, from the leaf's tip to the foot of the g.
 */
const LOGO_INK = { left: 6 / 1041, width: 1029 / 1041, height: 217 / 230 };
/** Space kept clear above and below the enlarged logo inside the header. */
const LOGO_CLEAR = 6;
/** Where the About banner stacks the name above the portrait; there "Dr" is narrower than the logo. */
const STACKED = '(max-width:760px),(max-aspect-ratio:9 / 10)';
/** The least space kept between the logo, the menu and the Contact button: the header's own gap. */
const NAV_GAP = 24;
const LOGO_VARS = ['--fb-logo-s', '--fb-logo-x', '--fb-nav-x'];

/** Whether two elements of the header sit on the same row (below 1040px the menu wraps under). */
function sameRow(a: HTMLElement, b: HTMLElement) {
  return b.offsetWidth > 0 && Math.abs(a.offsetTop + a.offsetHeight / 2 - (b.offsetTop + b.offsetHeight / 2)) < a.offsetHeight;
}

/**
 * Lays out a hidden page for as long as `measure` runs, out of sight and out of the flow, and
 * hides it again before anything is drawn. Every page stays mounted and only the current one is
 * shown, and a hidden page has no layout to measure.
 */
function measureShown<T>(page: HTMLElement, measure: () => T): T {
  if (!page.hidden) return measure();
  const style = page.getAttribute('style');
  page.style.cssText += ';position:fixed;top:0;left:0;right:0;visibility:hidden;pointer-events:none';
  page.hidden = false;
  try {
    return measure();
  } finally {
    page.hidden = true;
    if (style === null) page.removeAttribute('style');
    else page.setAttribute('style', style);
  }
}

/**
 * On every page, while it is at the top, the header's Sagework logo is enlarged to the size and
 * place where, on the About page, it spans "Dr" of the founder's name, from the left edge of the D
 * to the right edge of the r: enlarged on most screens, a touch smaller on the narrowest landscape
 * ones. The size is taken from the About banner whichever page is open, so the logo does not jump
 * between pages. The menu beside it slides right, as far as the Contact button allows, to make
 * room; where there is still not enough, the logo grows only as far as the menu. It never grows
 * taller than the header (only the widest screens, around 2400px and up, reach that). Where the
 * banner stacks the name above the portrait, the logo keeps its own size.
 *
 * This measures them all and sets --fb-logo-x, --fb-logo-s and --fb-nav-x on the root, with the
 * class fb-logo; founder-banner.css moves and scales the logo and the menu, and puts them back once the page
 * scrolls. Positions are taken in the header's own coordinates, from offsetLeft, which transforms
 * do not change.
 */
export function useEnlargedLogo(header: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = document.documentElement;
    const stacked = window.matchMedia(STACKED);
    const ctx = document.createElement('canvas').getContext('2d');
    let live = true;
    const reset = () => {
      root.classList.remove('fb-logo');
      LOGO_VARS.forEach((v) => root.style.removeProperty(v));
    };

    /** Where the ink of "Dr" starts and ends, across the header. */
    const measureDr = (nav: HTMLElement, heading: HTMLElement) => {
      const [d, r] = heading.querySelectorAll<HTMLElement>('.ln .ch');
      if (!d || !r || !ctx) return null;
      // the letters' boxes include their side bearings: measure the ink itself
      const style = getComputedStyle(heading);
      ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const left = heading.getBoundingClientRect().left - nav.getBoundingClientRect().left;
      return {
        inkLeft: left + d.offsetLeft - ctx.measureText('D').actualBoundingBoxLeft,
        inkRight: left + r.offsetLeft + ctx.measureText('r').actualBoundingBoxRight,
      };
    };

    const place = () => {
      if (!live) return;
      const nav = header.current;
      const link = nav?.querySelector<HTMLElement>('.logo');
      const logo = link?.querySelector<HTMLElement>('.brand-logo');
      const heading = document.querySelector<HTMLElement>('.fbanner-name');
      const page = heading?.closest<HTMLElement>('.view');
      if (!nav || !link || !logo || !heading || !page || stacked.matches) return reset();

      const dr = measureShown(page, () => measureDr(nav, heading));
      if (!dr) return reset();
      const { inkLeft, inkRight } = dr;

      const links = nav.querySelector<HTMLElement>('.links');
      const cta = nav.querySelector<HTMLElement>('.nav-cta');
      let limit = cta && sameRow(link, cta) ? cta.offsetLeft - NAV_GAP : nav.offsetWidth - NAV_GAP;
      let navShift = 0;
      if (links && sameRow(link, links)) {
        const room = Math.max(0, limit - (links.offsetLeft + links.offsetWidth));
        navShift = Math.min(room, Math.max(0, inkRight + NAV_GAP - links.offsetLeft));
        limit = links.offsetLeft + navShift - NAV_GAP;
      }

      // it stays inside the header: on the widest screens "Dr" is taller than the header allows
      const middle = link.offsetTop + link.offsetHeight / 2;
      const headroom = 2 * Math.min(middle, nav.clientHeight - middle) - 2 * LOGO_CLEAR;
      const width = logo.offsetWidth;
      const scale = Math.min(
        (Math.min(inkRight, limit) - inkLeft) / (width * LOGO_INK.width),
        headroom / (logo.offsetHeight * LOGO_INK.height),
      );
      // somewhat smaller than its own size is fine; much smaller and it is left alone
      if (scale < 0.7) return reset();
      const shift = inkLeft - link.offsetLeft - scale * width * LOGO_INK.left;
      root.style.setProperty('--fb-logo-s', scale.toFixed(4));
      root.style.setProperty('--fb-logo-x', `${shift.toFixed(2)}px`);
      root.style.setProperty('--fb-nav-x', `${navShift.toFixed(2)}px`);
      root.classList.add('fb-logo');
    };

    document.fonts.ready.then(place);
    // the name's weight may only start loading once it is first measured, from a hidden page
    document.fonts.addEventListener('loadingdone', place);
    window.addEventListener('resize', place);
    return () => {
      live = false;
      document.fonts.removeEventListener('loadingdone', place);
      window.removeEventListener('resize', place);
      reset();
    };
  }, [header]);
}
