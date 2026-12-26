import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  CONTACT_LINK,
  PRIMARY_NAV,
  isSubmenu,
  type NavGroup,
  type NavSubmenu,
} from '../../data/navigation';
import { useNavigation } from '../../routing/NavigationContext';
import { Link } from '../navigation/Link';
import { useEnlargedLogo } from './useEnlargedLogo';

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** A menu entry's own link: to its page or, while its page is not built, a placeholder '#'. */
function GroupLink({ group, className }: { group: NavGroup; className?: string }) {
  if (group.to) {
    return (
      <Link to={group.to} className={className}>
        {group.label}
      </Link>
    );
  }
  return (
    <a href="#" className={className} onClick={(event) => event.preventDefault()}>
      {group.label}
    </a>
  );
}

/**
 * A submenu and the button that opens it, on desktop. Hovering shows the submenu, and so does the
 * button, by a tap or from the keyboard. `linger` keeps it open for that many milliseconds
 * after the pointer leaves, where the way into it can cut across a neighbour.
 */
function useSubmenu(linger = 0) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hovering = useRef(false);
  const leaving = useRef<number>(undefined);
  const close = () => setOpen(false);

  useEffect(() => () => window.clearTimeout(leaving.current), []);

  // Opened by touch, it closes on a tap anywhere else.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const boxProps = {
    ref: box,
    onPointerEnter: (event: ReactPointerEvent) => {
      if (event.pointerType === 'touch') return;
      window.clearTimeout(leaving.current);
      hovering.current = true;
      setOpen(true);
    },
    onPointerLeave: (event: ReactPointerEvent) => {
      if (event.pointerType === 'touch') return;
      hovering.current = false;
      if (linger) leaving.current = window.setTimeout(close, linger);
      else close();
    },
    onBlur: (event: ReactFocusEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget)) close();
    },
    onKeyDown: (event: ReactKeyboardEvent) => {
      if (event.key !== 'Escape' || !open) return;
      // Escape closes one level at a time, and leaves the focus on its button.
      event.stopPropagation();
      button.current?.focus();
      close();
    },
  };

  const buttonProps = {
    ref: button,
    'aria-expanded': open,
    onClick: (event: ReactMouseEvent) => {
      // A mouse has already opened it by hovering; `detail` is 0 for a key press.
      if (hovering.current && event.detail > 0) return;
      setOpen((value) => !value);
    },
  };

  return { open, close, boxProps, buttonProps };
}

/** An item of a desktop menu with a link of its own and a further submenu, shown beside it. */
function MenuSubmenu({ submenu, onNavigate }: { submenu: NavSubmenu; onNavigate: () => void }) {
  const { open, close, boxProps, buttonProps } = useSubmenu(180);
  const leave = () => {
    close();
    onNavigate();
  };
  return (
    <div className={open ? 'navg-sub open' : 'navg-sub'} {...boxProps}>
      <div className="navg-sub-row">
        <Link to={submenu.to} section={submenu.section} onNavigate={leave}>
          {submenu.label}
        </Link>
        <button aria-label={`${submenu.label} sections`} {...buttonProps}>
          <Chevron />
        </button>
      </div>
      <div className="navg-sub-menu">
        {submenu.items.map((item) => (
          <Link key={item.label} to={item.to} section={item.section} onNavigate={leave}>
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Desktop entry: a link to its page or, where it has a submenu, a button that only opens that. */
function MenuGroup({ group, active }: { group: NavGroup; active: boolean }) {
  const { open, close, boxProps, buttonProps } = useSubmenu();

  if (!group.items?.length) {
    return (
      <div className={active ? 'navg active' : 'navg'}>
        <GroupLink group={group} className="navg-link" />
      </div>
    );
  }

  return (
    <div
      className={['navg', active && 'active', open && 'open'].filter(Boolean).join(' ')}
      {...boxProps}
    >
      <button className="navg-btn" {...buttonProps}>
        <span className="navg-link">{group.label}</span>
        <span className="navg-toggle">
          <Chevron />
        </span>
      </button>
      <div className="navg-menu glass">
        {group.items.map((item) =>
          isSubmenu(item) ? (
            <MenuSubmenu key={item.label} submenu={item} onNavigate={close} />
          ) : (
            <Link key={item.label} to={item.to} section={item.section} onNavigate={close}>
              {item.label}
            </Link>
          ),
        )}
      </div>
    </div>
  );
}

/** An item of the phone menu with a link of its own and a button that unfolds its submenu. */
function SheetSubmenu({ submenu }: { submenu: NavSubmenu }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? 'sheet-sub open' : 'sheet-sub'}>
      <div className="sheet-sub-row">
        <Link to={submenu.to} section={submenu.section}>
          {submenu.label}
        </Link>
        <button
          aria-label={`${submenu.label} sections`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Chevron />
        </button>
      </div>
      {open && (
        <div className="sheet-sub-items">
          {submenu.items.map((item) => (
            <Link key={item.label} to={item.to} section={item.section}>
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const { view, visit } = useNavigation();
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  useEnlargedLogo(headerRef);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Sticky elements further down the page offset themselves by --navh.
  useLayoutEffect(() => {
    const setNavHeight = () =>
      document.documentElement.style.setProperty(
        '--navh',
        `${headerRef.current?.offsetHeight ?? 0}px`,
      );
    setNavHeight();
    window.addEventListener('resize', setNavHeight);
    return () => window.removeEventListener('resize', setNavHeight);
  }, []);

  useLayoutEffect(() => {
    setMenuOpen(false);
  }, [visit]);

  const isActive = (group: NavGroup) => group.views.includes(view);

  return (
    <header
      className={['nav', scrolled && 'scrolled', menuOpen && 'menu-open'].filter(Boolean).join(' ')}
      id="nav"
      ref={headerRef}
    >
      <div className="wrap nav-in">
        <Link to="home" className="logo" aria-label="Sagework home">
          <span className="brand-logo" role="img" aria-label="sagework"></span>
        </Link>
        <nav className="links" aria-label="Primary">
          {PRIMARY_NAV.map((group) => (
            <MenuGroup key={group.label} group={group} active={isActive(group)} />
          ))}
        </nav>
        <Link
          to={CONTACT_LINK.to}
          className={view === 'contact' ? 'btn btn-dark nav-cta active' : 'btn btn-dark nav-cta'}
        >
          {CONTACT_LINK.label}
        </Link>
        <button
          className="burger"
          id="burger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="sheet"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span></span>
        </button>
      </div>
      <div className="wrap sheet" id="sheet" hidden={!menuOpen}>
        {PRIMARY_NAV.map((group) => {
          const open = expanded === group.label;
          return (
            <div key={group.label} className={open ? 'sheet-group open' : 'sheet-group'}>
              {group.items?.length ? (
                <button
                  className="sheet-row"
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : group.label)}
                >
                  <span className={isActive(group) ? 'sheet-label active' : 'sheet-label'}>
                    {group.label}
                  </span>
                  <span className="sheet-toggle">
                    <Chevron />
                  </span>
                </button>
              ) : (
                <div className="sheet-row">
                  <GroupLink
                    group={group}
                    className={isActive(group) ? 'sheet-label active' : 'sheet-label'}
                  />
                </div>
              )}
              {open && (
                <div className="sheet-items">
                  {group.items!.map((item) =>
                    isSubmenu(item) ? (
                      <SheetSubmenu key={item.label} submenu={item} />
                    ) : (
                      <Link key={item.label} to={item.to} section={item.section}>
                        {item.label}
                      </Link>
                    ),
                  )}
                </div>
              )}
            </div>
          );
        })}
        <Link to={CONTACT_LINK.to} className="btn btn-dark sheet-cta">
          {CONTACT_LINK.label} <span className="arr">→</span>
        </Link>
      </div>
    </header>
  );
}
