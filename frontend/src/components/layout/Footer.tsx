import { SHOW_PENDING_CONTENT } from '../../config/launch';
import type { ViewName } from '../../routing/views';
import { Link } from '../navigation/Link';
import { SocialLinks } from '../shared/SocialLinks';

interface FooterLink {
  label: string;
  to: ViewName;
  section?: string;
  pending?: boolean;
}

/** Quick links, as set out in the 26 Nov 2026 deck; DrGutsy under its own heading, as in the menu. */
const QUICK_LINKS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Sagework',
    links: [
      { label: 'About', to: 'about' },
      { label: 'Founder', to: 'about', section: 'hero' },
      { label: 'Our Approach', to: 'approach' },
    ],
  },
  {
    title: 'What we do',
    links: [
      { label: 'Services', to: 'what-we-do', section: 'services' },
      { label: 'Sectors', to: 'what-we-do', section: 'sectors' },
      { label: 'Partnerships', to: 'what-we-do', section: 'engagement' },
    ],
  },
  {
    title: 'Knowledge',
    links: [
      { label: 'Research', to: 'knowledge', section: 'research' },
      { label: 'White Papers', to: 'knowledge', section: 'white-papers' },
    ],
  },
  {
    title: 'Our initiatives',
    links: [{ label: 'DrGutsy', to: 'dr-gutsy' }],
  },
];

const LEGAL: FooterLink[] = [
  { label: 'Privacy', to: 'privacy', pending: true },
  { label: 'Terms', to: 'terms', pending: true },
  { label: 'Disclaimer', to: 'disclaimer', pending: true },
  { label: 'Sitemap', to: 'sitemap' },
];

const TITLE = 'mb-3.5 text-[.78rem] font-medium tracking-[.08em] text-muted uppercase';
const LIST = 'grid gap-2.5 text-[.94rem]';
const LINK = 'hover:text-forest';

const shown = (link: FooterLink) => SHOW_PENDING_CONTENT || !link.pending;

export function Footer() {
  return (
    <footer className="border-t border-line pt-20">
      <div className="wrap">
        {/* the link columns take only the width they need, so the social icons stay on one row */}
        <div className="grid grid-cols-[minmax(290px,1fr)_repeat(5,max-content)] gap-8 gap-x-[clamp(28px,4vw,64px)] max-[1181px]:grid-cols-5 max-[1181px]:gap-x-8 max-[981px]:grid-cols-3 max-sm:grid-cols-2">
          <div className="min-w-0 max-[1181px]:col-span-full">
            <p className="d3 max-w-[22ch]">
              Sagework: <span className="whitespace-nowrap">Evidence-led</span> advisory and human systems
              design.
            </p>
            <SocialLinks />
          </div>
          {QUICK_LINKS.map(({ title, links }) => (
            <div key={title} className="min-w-0">
              <h5 className={TITLE}>{title}</h5>
              <ul className={LIST}>
                {links.map(({ label, to, section }) => (
                  <li key={label}>
                    <Link to={to} section={section} className={LINK}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="min-w-0 max-sm:col-span-full">
            <h5 className={TITLE}>Connect</h5>
            <ul className={LIST}>
              <li>
                <a href="mailto:connect@sagework.in" className={LINK}>connect@sagework.in</a>
              </li>
              <li>
                <a
                  href="https://www.researchgate.net/profile/Shruti-Pai-3"
                  target="_blank"
                  rel="noopener"
                  className={LINK}
                >
                  ResearchGate ↗
                </a>
              </li>
              <li>
                <Link to="contact" className={LINK}>
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="brand-logo mt-14 mb-3 w-full" role="img" aria-label="sagework"></div>
        <div className="mt-6 flex flex-wrap justify-between gap-4 border-t border-line py-6 text-[.82rem] text-muted">
          <span>© 2026 Sagework. All rights reserved.</span>
          <nav className="flex flex-wrap gap-x-4.5 gap-y-1.5" aria-label="Legal">
            {LEGAL.filter(shown).map(({ label, to }) => (
              <Link key={label} to={to} className={LINK}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
