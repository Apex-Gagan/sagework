import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { useNavigation, type NavigationIntent } from '../../routing/NavigationContext';
import { routePath, type ViewName } from '../../routing/views';

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  to: ViewName;
  /** A section within the page. */
  section?: string;
  intent?: NavigationIntent;
  onNavigate?: () => void;
}

/** A link to a page of the site, or to a section of one, opened without reloading the site. */
export function Link({ to, section, intent, onNavigate, children, ...rest }: LinkProps) {
  const { navigate, setIntent } = useNavigation();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // Opening in a new tab or window is left to the browser.
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    const elsewhere = rest.target !== undefined && rest.target !== '_self';
    if (event.button !== 0 || modified || elsewhere) return;
    event.preventDefault();
    if (intent) setIntent(intent);
    onNavigate?.();
    navigate({ view: to, section });
  };

  return (
    <a {...rest} href={routePath({ view: to, section })} onClick={handleClick}>
      {children}
    </a>
  );
}
