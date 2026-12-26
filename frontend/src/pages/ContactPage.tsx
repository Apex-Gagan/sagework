import { EnquiryForm } from '../components/contact/EnquiryForm';
import { View } from '../components/layout/View';
import { Link } from '../components/navigation/Link';
import { CopyButton } from '../components/shared/CopyButton';
import { PageHero } from '../components/shared/PageHero';

const BLOCK = 'border-b border-line py-6.5';
const TITLE = 'mb-2 font-display text-[1.2rem] font-medium tracking-[-.02em]';

export function ContactPage() {
  return (
    <View name="contact">
      <PageHero
        label="Contact us"
        title="Let’s discuss your organisation’s priorities."
        lede="Tell us about your challenge, project or collaboration. We welcome enquiries from leaders, institutions, founders and researchers."
        compact
      />
      <div className="sec pt-5">
        <div className="wrap grid grid-cols-[minmax(0,1.35fr)_minmax(0,.9fr)] items-start gap-[clamp(24px,4vw,64px)] max-lg:grid-cols-1">
          <div className="rounded-[26px] bg-paper p-[clamp(24px,3.6vw,48px)]">
            <EnquiryForm />
          </div>
          <aside className="border-t border-line">
            <div className={BLOCK}>
              <h3 className={TITLE}>What happens next</h3>
              <p className="m-0 text-muted">
                Share your context, the outcome you want to achieve and any relevant timing. We will
                review your enquiry and respond by email.
              </p>
            </div>
            <div className={BLOCK}>
              <h3 className={TITLE}>Connect directly</h3>
              <p className="m-0 text-muted">
                Prefer to email? Write to
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                <code className="font-body text-[1.05rem] font-medium select-all">connect@sagework.in</code>
                <CopyButton value="connect@sagework.in" />
              </div>
            </div>
            <div className={BLOCK}>
              <p className="text-muted">
                For public health education, explore DrGutsy. For publications and supporting
                sources, visit Knowledge.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link to="dr-gutsy" className="ul">
                  Explore DrGutsy <span className="arr">→</span>
                </Link>
                <Link to="knowledge" className="ul">
                  Knowledge <span className="arr">→</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </View>
  );
}
