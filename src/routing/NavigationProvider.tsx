import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { scrollBehavior } from '../lib/motion';
import { NavigationContext, type Navigation, type NavigationIntent } from './NavigationContext';
import {
  pageTitle,
  routeFromLocation,
  routePath,
  sectionId,
  type Route,
  type ViewName,
} from './views';

/** How the current address was reached: a link, Back or Forward, or loading the site. */
type Arrival = 'link' | 'history' | 'load';

interface Current extends Route {
  visit: number;
  arrival: Arrival;
}

/** Where each history entry was last scrolled to, kept for a reload in the same tab. */
const SCROLLS = 'sagework:scrolls';

const entryKey = (state: unknown) =>
  typeof state === 'object' && state && 'key' in state && typeof state.key === 'string'
    ? state.key
    : null;

const newKey = () => Math.random().toString(36).slice(2, 10);

/** Gives the current history entry a key if it has none, and returns its key. */
function keyEntry(): string {
  const key = entryKey(window.history.state);
  if (key) return key;
  const made = newKey();
  window.history.replaceState({ ...window.history.state, key: made }, '');
  return made;
}

function readScrolls(): Map<string, number> {
  try {
    return new Map(JSON.parse(sessionStorage.getItem(SCROLLS) ?? '[]'));
  } catch {
    return new Map();
  }
}

function isReturn(): boolean {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  return entry?.type === 'reload' || entry?.type === 'back_forward';
}

/**
 * Path router: `/about` opens a page, `/about#founder` a section within it. Every page stays
 * mounted and only the current one is shown, so pages keep their state (forms, WebGL) between
 * visits. The router does the scrolling itself, as the browser's own scroll restoration cannot
 * tell the pages apart: a new page opens at its top or at the section asked for, and Back, Forward
 * and reloading return to where the page was left.
 */
export function NavigationProvider({ children }: { children: ReactNode }) {
  const [{ view, section, visit, arrival }, setLocation] = useState<Current>(() => ({
    ...routeFromLocation(),
    visit: 0,
    arrival: 'load',
  }));
  const intent = useRef<NavigationIntent>({});
  const previousView = useRef<ViewName | null>(null);
  const entry = useRef('');
  const scrolls = useRef<Map<string, number>>(new Map());

  if (!entry.current) {
    window.history.scrollRestoration = 'manual';
    entry.current = keyEntry();
    if (isReturn()) scrolls.current = readScrolls();
  }

  const arrive = useCallback((route: Route, how: Arrival) => {
    setLocation((current) => ({ ...route, visit: current.visit + 1, arrival: how }));
  }, []);

  const navigate = useCallback<Navigation['navigate']>(
    (to) => {
      const { pathname, hash } = window.location;
      if (routePath(to) === `${pathname}${hash}`) {
        arrive(to, 'link');
        return;
      }
      const key = newKey();
      window.history.pushState({ key }, '', routePath(to));
      entry.current = key;
      arrive(routeFromLocation(), 'link');
    },
    [arrive],
  );

  useEffect(() => {
    const onScroll = () => scrolls.current.set(entry.current, window.scrollY);
    const onPop = () => {
      entry.current = keyEntry();
      arrive(routeFromLocation(), 'history');
    };
    const onHide = () => {
      try {
        sessionStorage.setItem(SCROLLS, JSON.stringify([...scrolls.current]));
      } catch {
        // Storage full or blocked: a reload then opens at the top.
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onPop);
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('pagehide', onHide);
    };
  }, [arrive]);

  useEffect(() => {
    document.title = pageTitle(view);
  }, [view]);

  useLayoutEffect(() => {
    const samePage = previousView.current === view;
    previousView.current = view;
    // Back, Forward or a reload: return to where this entry was left.
    const left = arrival === 'link' ? undefined : scrolls.current.get(entry.current);
    if (left !== undefined) {
      window.scrollTo(0, left);
      return;
    }
    const target = section ? document.getElementById(sectionId(view, section)) : null;
    if (!target || !samePage) window.scrollTo(0, 0);
    if (!target) return;
    // Wait a frame so a newly shown page has its final layout. Within the same page, glide there.
    const glide = samePage && arrival === 'link';
    const raf = requestAnimationFrame(() =>
      target.scrollIntoView({ behavior: glide ? scrollBehavior : 'auto', block: 'start' }),
    );
    return () => cancelAnimationFrame(raf);
  }, [view, section, visit, arrival]);

  const setIntent = useCallback((next: NavigationIntent) => {
    Object.assign(intent.current, next);
  }, []);

  const takeIntent = useCallback<Navigation['takeIntent']>((key) => {
    const value = intent.current[key];
    delete intent.current[key];
    return value;
  }, []);

  const navigation = useMemo(
    () => ({ view, section, visit, navigate, setIntent, takeIntent }),
    [view, section, visit, navigate, setIntent, takeIntent],
  );

  return <NavigationContext value={navigation}>{children}</NavigationContext>;
}
