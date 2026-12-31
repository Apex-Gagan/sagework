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
import { cx } from '../../lib/classes';

/** An entry of the desktop menu. The line under it marks the page being read. */
const ENTRY = `relative px-2.5 py-2 text-[.92rem] whitespace-nowrap after:absolute after:inset-x-2.5
  after:bottom-[3px] after:h-0.5 after:origin-left after:bg-lime after:transition-transform
  after:duration-350 after:ease-soft max-[1241px]:px-[7px] max-[1241px]:text-[.86rem]
  max-[1241px]:after:inset-x-[7px] max-[1161px]:px-1 max-[1161px]:after:inset-x-1`;
/** A link in a menu that drops down from the header. */
const MENU_LINK = `relative rounded-xl px-3.5 py-2.5 text-[.92rem] whitespace-nowrap text-ink-2
  focus-visible:text-ink hover:text-ink`;
const MENU_LINK_LIT = 'focus-visible:bg-[rgba(164,201,74,.2)] hover:bg-[rgba(164,201,74,.2)]';
const MENU_PANEL = 'absolute grid gap-0.5 rounded-[18px] p-2 duration-220 ease-soft';
/** The links unfolded under an entry of the phone menu. */
const SHEET_LINK = 'block py-2.5 font-body text-ink-2';

function Chevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" className={className}>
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
    <div className="relative" {...boxProps}>
      <div
        className={cx(
          'flex items-center rounded-xl transition-[background] duration-200 focus-within:bg-[rgba(164,201,74,.2)]',
          open && 'bg-[rgba(164,201,74,.2)]',
        )}
      >
        <Link
          to={submenu.to}
          section={submenu.section}
          onNavigate={leave}
          className={cx(MENU_LINK, 'flex-1')}
        >
          {submenu.label}
        </Link>
        <button
          className="grid w-8.5 place-items-center self-stretch text-muted"
          aria-label={`${submenu.label} sections`}
          {...buttonProps}
        >
          <Chevron className="-rotate-90" />
        </button>
      </div>
      {/* the strip before it carries the mouse across the gap */}
      <div
        className={cx(
          MENU_PANEL,
          'invisible -top-2 left-[calc(100%+14px)] min-w-50 -translate-x-1.5 bg-white opacity-0',
          'shadow-[0_10px_30px_-12px_rgba(89,117,11,.35)] transition-[opacity,translate,visibility]',
          'before:absolute before:inset-y-0 before:-left-4 before:w-4',
          open &&
            'group-data-open/entry:visible group-data-open/entry:translate-x-0 group-data-open/entry:opacity-100',
        )}
      >
        {submenu.items.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            section={item.section}
            onNavigate={leave}
            className={cx(MENU_LINK, MENU_LINK_LIT)}
          >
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
      <div className="relative flex items-center">
        <GroupLink
          group={group}
          className={cx(
            ENTRY,
            'hover:text-ink hover:after:scale-x-100',
            active ? 'text-ink' : 'text-ink-2 after:scale-x-0',
          )}
        />
      </div>
    );
  }

  return (
    <div
      className="group/entry relative flex items-center"
      data-open={open || undefined}
      {...boxProps}
    >
      {/* it only opens the submenu, so it does not look like a link */}
      <button className="flex cursor-default items-center" {...buttonProps}>
        <span
          className={cx(
            ENTRY,
            active || open ? 'text-ink' : 'text-ink-2',
            !active && 'after:scale-x-0',
          )}
        >
          {group.label}
        </span>
        <span
          className={cx(
            '-ml-2 grid h-7.5 w-5.5 place-items-center rounded-lg max-[1241px]:-ml-1.5 max-[1161px]:-ml-1 max-[1161px]:w-5',
            open ? 'text-ink' : 'text-muted',
          )}
        >
          <Chevron className={cx('transition-transform duration-250 ease-soft', open && 'rotate-180')} />
        </span>
      </button>
      <div
        className={cx(
          MENU_PANEL,
          'glass top-[calc(100%+10px)] left-0 z-60 min-w-59 bg-white/94',
          'group-last/entry:right-0 group-last/entry:left-auto',
          'transition-[opacity,translate,visibility]',
          'before:absolute before:inset-x-0 before:-top-3 before:h-3',
          open ? 'visible' : 'invisible -translate-y-1.5 opacity-0',
        )}
      >
        {group.items.map((item) =>
          isSubmenu(item) ? (
            <MenuSubmenu key={item.label} submenu={item} onNavigate={close} />
          ) : (
            <Link
              key={item.label}
              to={item.to}
              section={item.section}
              onNavigate={close}
              className={cx(MENU_LINK, MENU_LINK_LIT)}
            >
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
    <div>
      <div className="flex items-center">
        <Link to={submenu.to} section={submenu.section} className={cx(SHEET_LINK, 'flex-1')}>
          {submenu.label}
        </Link>
        <button
          className="grid size-10.5 place-items-center"
          aria-label={`${submenu.label} sections`}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Chevron className={cx('size-3 transition-transform ease-soft', open && 'rotate-180')} />
        </button>
      </div>
      {open && (
        <div className="mt-0.5 mb-2 grid border-l border-line pl-3.5">
          {submenu.items.map((item) => (
            <Link key={item.label} to={item.to} section={item.section} className={SHEET_LINK}>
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

  // Sticky elements and links to sections offset themselves by --navh, the header's height.
  useLayoutEffect(() => {
    const setNavHeight = () =>
      document.documentElement.style.setProperty(
        '--navh',
        `${headerRef.current?.offsetHeight ?? 0}px`,
      );
    setNavHeight();
    if (!headerRef.current) return;
    const observer = new ResizeObserver(setNavHeight);
    observer.observe(headerRef.current, { box: 'border-box' });
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    setMenuOpen(false);
  }, [visit]);

  const isActive = (group: NavGroup) => group.views.includes(view);

  return (
    <header
      className={cx(
        'sticky top-[env(safe-area-inset-top,0px)] z-50 border-b border-line transition-[background]',
        // solid behind the open menu, so that the page never shows through
        menuOpen
          ? 'bg-white'
          : scrolled
            ? 'bg-white/72 backdrop-blur-[20px] backdrop-saturate-[1.8]'
            : 'bg-white/96',
      )}
      id="nav"
      data-scrolled={scrolled || undefined}
      ref={headerRef}
    >
      <div className="wrap flex h-18 items-center justify-between gap-6 max-[1161px]:gap-4.5 max-xl:h-16 max-xl:gap-3">
        {/* .logo, .links and .nav-cta are for useEnlargedLogo */}
        <Link to="home" className="logo flex items-center" aria-label="Sagework home">
          <span
            className="brand-logo h-8 origin-left transition-transform duration-700 ease-soft"
            role="img"
            aria-label="sagework"
          ></span>
        </Link>
        <nav
          className="links hidden items-center gap-0.5 transition-transform duration-700 ease-soft xl:flex"
          aria-label="Primary"
        >
          {PRIMARY_NAV.map((group) => (
            <MenuGroup key={group.label} group={group} active={isActive(group)} />
          ))}
        </nav>
        <Link
          to={CONTACT_LINK.to}
          className="nav-cta btn btn-dark h-11 px-5 text-[.9rem] max-[1161px]:px-4 max-xl:ml-auto max-[521px]:hidden"
        >
          {CONTACT_LINK.label}
        </Link>
        <button
          className="flex size-11 items-center justify-center rounded-full border border-line max-[521px]:ml-auto xl:hidden"
          id="burger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="sheet"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {/* three lines, of which the outer two turn into a cross */}
          <span
            className={cx(
              'relative block h-[1.5px] w-4 transition-[background] duration-200',
              'before:absolute before:left-0 before:h-[1.5px] before:w-4 before:bg-ink before:transition-[top,rotate] before:ease-soft',
              'after:absolute after:left-0 after:h-[1.5px] after:w-4 after:bg-ink after:transition-[top,rotate] after:ease-soft',
              menuOpen
                ? 'before:top-0 before:rotate-45 after:top-0 after:-rotate-45'
                : 'bg-ink before:-top-[5px] after:top-[5px]',
            )}
          ></span>
        </button>
      </div>
      <div
        className="wrap max-h-[calc(100svh-64px-env(safe-area-inset-top,0px))] overflow-y-auto overscroll-contain border-t border-line pt-2 pb-5 xl:hidden"
        id="sheet"
        hidden={!menuOpen}
      >
        {PRIMARY_NAV.map((group) => {
          const open = expanded === group.label;
          const row = 'flex items-center justify-between gap-3 border-b border-line';
          const label = cx(
            'flex-1 py-3.5 text-left font-display text-[1.45rem] font-medium tracking-[-.03em]',
            isActive(group) && 'text-forest',
          );
          return (
            <div key={group.label}>
              {group.items?.length ? (
                <button
                  className={cx(row, 'w-full')}
                  aria-expanded={open}
                  onClick={() => setExpanded(open ? null : group.label)}
                >
                  <span className={label}>{group.label}</span>
                  <span
                    className={cx(
                      'grid size-10.5 flex-none place-items-center rounded-full border border-line [transition:rotate_.3s_var(--ease-soft),background_.3s]',
                      open && 'rotate-180 bg-paper',
                    )}
                  >
                    <Chevron className="size-3" />
                  </span>
                </button>
              ) : (
                <div className={row}>
                  <GroupLink group={group} className={label} />
                </div>
              )}
              {open && (
                <div className="grid border-b border-line pt-1 pb-3 pl-3.5">
                  {group.items!.map((item) =>
                    isSubmenu(item) ? (
                      <SheetSubmenu key={item.label} submenu={item} />
                    ) : (
                      <Link
                        key={item.label}
                        to={item.to}
                        section={item.section}
                        className={SHEET_LINK}
                      >
                        {item.label}
                      </Link>
                    ),
                  )}
                </div>
              )}
            </div>
          );
        })}
        <Link to={CONTACT_LINK.to} className="btn btn-dark mt-5">
          {CONTACT_LINK.label} <span className="arr">→</span>
        </Link>
      </div>
    </header>
  );
}
