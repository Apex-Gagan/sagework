import { useEffect, useRef, useState } from 'react';
import { scrollBehavior } from '../../lib/motion';
import type { Route } from '../../routing/views';
import { Link } from '../navigation/Link';

export interface SectionBarItem {
  /** DOM id of the section. */
  id: string;
  label: string;
  /** Its address, for a bar whose tabs are links: opening one then shows in the address bar. */
  route?: Route;
}

interface SectionBarProps {
  items: SectionBarItem[];
  label: string;
  className?: string;
  /** DOM id of a full-screen section among them that the bar steps aside for. */
  asideFor?: string;
}

/** Sticky pill bar of a page's sections: jumps to one and highlights the one being read. */
export function SectionBar({ items, label, className, asideFor }: SectionBarProps) {
  const [current, setCurrent] = useState<string | null>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const id of [...items.map((item) => item.id), asideFor]) {
      const section = id && document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items, asideFor]);

  // Where the tabs do not all fit, as on phones, the bar slides along to the one being read.
  useEffect(() => {
    const tab = bar.current?.querySelector<HTMLElement>('.on');
    if (!bar.current || !tab) return;
    const left = tab.offsetLeft - (bar.current.clientWidth - tab.offsetWidth) / 2;
    bar.current.scrollTo({ left, behavior: scrollBehavior });
  }, [current]);

  const aside = asideFor !== undefined && current === asideFor;

  return (
    <nav
      ref={bar}
      className={['sense-bar glass', className, aside && 'aside'].filter(Boolean).join(' ')}
      aria-label={label}
    >
      {items.map(({ id, label: text, route }) => {
        const state = {
          className: current === id ? 'on' : undefined,
          'aria-current': current === id ? ('true' as const) : undefined,
        };
        return route ? (
          <Link key={id} to={route.view} section={route.section} {...state}>
            {text}
          </Link>
        ) : (
          <button
            key={id}
            {...state}
            onClick={() =>
              document
                .getElementById(id)
                ?.scrollIntoView({ behavior: scrollBehavior, block: 'start' })
            }
          >
            {text}
          </button>
        );
      })}
    </nav>
  );
}
