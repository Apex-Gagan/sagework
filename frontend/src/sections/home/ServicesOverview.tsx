import { Link } from '../../components/navigation/Link';
import { SECTORS } from '../../data/sectors';
import { SERVICES } from '../../data/services';

/** Services and sectors in brief; What We Do has the detail. */
export function ServicesOverview() {
  return (
    <div className="sec">
      <div className="wrap two">
        <div className="c-l4">
          <p className="label">What we do</p>
          <h2 className="d2">Build health and performance into the way you operate.</h2>
          <Link to="what-we-do" className="btn btn-dark">
            What we do <span className="arr">→</span>
          </Link>
        </div>
        <div className="c-r7">
          <ul className="svc-list">
            {SERVICES.map(({ name, summary }, i) => (
              <li key={name}>
                <span className="n">{`0${i + 1}`}</span>
                <h3 className="d3">{name}</h3>
                <p>{summary}</p>
              </li>
            ))}
          </ul>
          <p className="label" style={{ marginTop: '48px' }}>
            Sectors we serve
          </p>
          <div className="aud">
            {SECTORS.map(({ name }) => (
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
