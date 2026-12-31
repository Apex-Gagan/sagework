import { Link } from '../../components/navigation/Link';
import { CONTENT } from '../../data/content';

/** Services and sectors in brief; What We Do has the detail. */
export function ServicesOverview() {
  return (
    <div className="sec">
      <div className="wrap two">
        <div className="col-[1/span_5]">
          <p className="label">What we do</p>
          <h2 className="d2">Build health and performance into the way you operate.</h2>
          <Link to="what-we-do" className="btn btn-dark">
            What we do <span className="arr">→</span>
          </Link>
        </div>
        <div className="level col-[7/span_6]">
          <ul className="border-t border-line">
            {CONTENT.services.map(({ name, summary }, i) => (
              <li
                key={name}
                className="grid grid-cols-[40px_minmax(0,1fr)] items-baseline gap-x-4 border-b border-line py-6"
              >
                <span className="text-[.86rem] text-muted tabular-nums">{`0${i + 1}`}</span>
                <h3 className="d3 m-0 text-[clamp(1.3rem,2.1vw,1.75rem)]">{name}</h3>
                <p className="col-start-2 mt-1.5 mb-0 text-ink-2">{summary}</p>
              </li>
            ))}
          </ul>
          <p className="label mt-12">
            Sectors we serve
          </p>
          <div className="flex flex-wrap gap-2">
            {CONTENT.sectors.map(({ name }) => (
              <Link key={name} to="what-we-do" section="sectors">
                {name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
