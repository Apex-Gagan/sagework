import { useEffect, useRef, useState } from 'react';

/**
 * True from the first time the element comes into view, and from then on. `margin` widens the view,
 * so that something can get ready before it is seen.
 */
export function useInView<T extends Element>(threshold = 0.35, margin = '0px') {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || seen) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), {
      threshold,
      rootMargin: margin,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [seen, threshold, margin]);

  return [ref, seen] as const;
}
