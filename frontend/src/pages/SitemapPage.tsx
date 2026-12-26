import { View } from '../components/layout/View';
import { Link } from '../components/navigation/Link';
import { PageHero } from '../components/shared/PageHero';
import { SHOW_PENDING_CONTENT } from '../config/launch';
import { CONTACT_LINK, PRIMARY_NAV, hasPage, isSubmenu, type NavItem } from '../data/navigation';

const LEGAL_LINKS = [
  { label: 'Privacy Notice', to: 'privacy' },
  { label: 'Terms of Use', to: 'terms' },
  { label: 'Disclaimer', to: 'disclaimer' },
] as const;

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
      <div className="sec s" style={{ paddingTop: 0 }}>
        <div className="wrap sitemap">
          {PRIMARY_NAV.filter(hasPage).map(({ label, to, items }) => (
            <div key={label}>
              <h2 className="h4">
                <Link to={to}>{label}</Link>
              </h2>
              {items && items.length > 0 && (
                <ul>
                  {items.map((item) =>
                    isSubmenu(item) ? (
                      <li key={item.label}>
                        <Link to={item.to} section={item.section} className="ul">
                          {item.label}
                        </Link>
                        <ul>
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
              <Link to={CONTACT_LINK.to}>{CONTACT_LINK.label}</Link>
            </h2>
            {SHOW_PENDING_CONTENT && (
              <ul>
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
