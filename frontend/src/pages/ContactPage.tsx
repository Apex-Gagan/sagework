import { EnquiryForm } from '../components/contact/EnquiryForm';
import { View } from '../components/layout/View';
import { Link } from '../components/navigation/Link';
import { CopyButton } from '../components/shared/CopyButton';
import { PageHero } from '../components/shared/PageHero';

export function ContactPage() {
  return (
    <View name="contact">
      <PageHero
        label="Contact us"
        title="Let’s discuss your organisation’s priorities."
        lede="Tell us about your challenge, project or collaboration. We welcome enquiries from leaders, institutions, founders and researchers."
        compact
      />
      <div className="sec" style={{ paddingTop: '20px' }}>
        <div className="wrap cgrid">
          <div className="formcard">
            <EnquiryForm />
          </div>
          <aside className="side">
            <div>
              <h3>What happens next</h3>
              <p className="grey" style={{ margin: 0 }}>
                Share your context, the outcome you want to achieve and any relevant timing. We will
                review your enquiry and respond by email.
              </p>
            </div>
            <div>
              <h3>Connect directly</h3>
              <p className="grey" style={{ margin: 0 }}>
                Prefer to email? Write to
              </p>
              <div className="email">
                <code>connect@sagework.in</code>
                <CopyButton value="connect@sagework.in" />
              </div>
            </div>
            <div>
              <p className="grey">
                For public health education, explore DrGutsy. For publications and supporting
                sources, visit Knowledge.
              </p>
              <div className="row">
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
