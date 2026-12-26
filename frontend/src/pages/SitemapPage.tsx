import { View } from '../components/layout/View';
import { Link } from '../components/navigation/Link';
import { PageHero } from '../components/shared/PageHero';
import { SHOW_PENDING_CONTENT } from '../config/launch';
import { CONTACT_LINK, PRIMARY_NAV, hasPage, isSubmenu, type NavItem } from '../data/navigation';
import { cx } from '../lib/classes';

const LEGAL_LINKS = [
  { label: 'Privacy Notice', to: 'privacy' },
  { label: 'Terms of Use', to: 'terms' },
  { label: 'Disclaimer', to: 'disclaimer' },
] as const;

const LIST = 'grid gap-2.5 text-[.95rem]';

const SectionLink = ({ item }: { item: NavItem }) => (
  <li>
    <Link to={item.to} section={item.section} className="ul">
      {item.label}
    </Link>
  </li>
);

/** Every page and section, generated from the navigation. */
export function SitemapPage() {
  return (
    <View name="sitemap">
      <PageHero label="Sitemap" title="Every page, in one place." compact />
      <div className="sec-s pt-0">
        <div className="wrap grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-8 gap-y-10 border-t border-line pt-10">
          {PRIMARY_NAV.filter(hasPage).map(({ label, to, items }) => (
            <div key={label}>
              <h2 className="h4">
                <Link to={to} className="hover:text-forest">
                  {label}
                </Link>
              </h2>
              {items && items.length > 0 && (
                <ul className={cx(LIST, 'mt-3.5')}>
                  {items.map((item) =>
                    isSubmenu(item) ? (
                      <li key={item.label}>
                        <Link to={item.to} section={item.section} className="ul">
                          {item.label}
                        </Link>
                        <ul className={cx(LIST, 'mt-2.5 pl-4')}>
                          {item.items.map((inner) => (
                            <SectionLink key={inner.label} item={inner} />
                          ))}
                        </ul>
                      </li>
                    ) : (
                      <SectionLink key={item.label} item={item} />
                    ),
                  )}
                </ul>
              )}
            </div>
          ))}
          <div>
            <h2 className="h4">
              <Link to={CONTACT_LINK.to} className="hover:text-forest">
                {CONTACT_LINK.label}
              </Link>
            </h2>
            {SHOW_PENDING_CONTENT && (
              <ul className={cx(LIST, 'mt-3.5')}>
                {LEGAL_LINKS.map(({ label, to }) => (
                  <li key={to}>
                    <Link to={to} className="ul">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </View>
  );
}
