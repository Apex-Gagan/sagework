import { Link } from '../navigation/Link';
import { CtaPanel } from './CtaPanel';

/** The closing call to action that Home and About share. */
export function ConversationCta() {
  return (
    <div className="sec s">
      <div className="wrap">
        <CtaPanel>
          <h2 className="d2">What would you like your organisation to do better?</h2>
          <div className="row mt">
            <Link to="contact" className="btn btn-light">
              <span>
                Start a conversation with Sagework <span className="arr">→</span>
              </span>
            </Link>
          </div>
        </CtaPanel>
      </div>
    </div>
  );
}
