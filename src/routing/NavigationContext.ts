import { createContext, useContext } from 'react';
import type { Route, ViewName } from './views';

/** Something the destination page should do on arrival. */
export interface NavigationIntent {
  /** Enquiry type to preselect in the contact form. */
  enquiry?: string;
}

export interface Navigation {
  view: ViewName;
  section?: string;
  /** Increments on every navigation, including re-selecting the current page. */
  visit: number;
  /**
   * Opens a page, or a section of one, as a new history entry. Asked for the current address, it
   * re-runs arrival instead (scroll into place, close menus).
   */
  navigate: (to: Route) => void;
  setIntent: (intent: NavigationIntent) => void;
  /** Reads an intent once, clearing it. */
  takeIntent: <K extends keyof NavigationIntent>(key: K) => NavigationIntent[K];
}

export const NavigationContext = createContext<Navigation | null>(null);

export function useNavigation(): Navigation {
  const navigation = useContext(NavigationContext);
  if (!navigation) throw new Error('useNavigation must be used inside NavigationProvider');
  return navigation;
}
