import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';
import { cx } from '../../lib/classes';
import { useInView } from '../../lib/useInView';

/** The founder's ambition in her own words, with her standing beside them. */
export function FounderQuote() {
  const [ref, seen] = useInView<HTMLElement>(0.3);
  return (
    <div className="sec">
      <div className="wrap">
        <figure ref={ref} className={cx('fquote', seen && 'seen')}>
          <div className="fquote-words">
            <svg className="fquote-mark" viewBox="0 0 64 46" aria-hidden="true">
              <path d="M27 3C13 8 4 18 4 31c0 8 5 13 12 13s11-5 11-11-4-10-10-10c1-6 5-10 13-13zM60 3C46 8 37 18 37 31c0 8 5 13 12 13s11-5 11-11-4-10-10-10c1-6 5-10 13-13z" />
            </svg>
            <blockquote>
              My ambition is to make this useful <em>at every level</em>, from someone’s experience
              of a working day to a boardroom decision.
            </blockquote>
            <figcaption>
              <b>Dr Shruti Pai</b>
              Founder and Director
            </figcaption>
            <Link to="what-we-do" className="btn btn-ink">
              Work with Sagework <span className="arr">→</span>
            </Link>
          </div>
          <div className="fquote-photo">
            <Media id="home-founder" sized={false} />
          </div>
        </figure>
      </div>
    </div>
  );
}
