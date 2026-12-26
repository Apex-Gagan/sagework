import { APPLICATIONS } from '../../data/sectors';

/** SAGE OS in practice: three hypothetical scenarios, labelled as illustrative. */
export function ApplicationsSection() {
  return (
    <div className="sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">SAGE OS in practice</p>
            <h2 className="d2">From organisational challenges to practical interventions</h2>
          </div>
          <span className="pill pre">Illustrative applications</span>
        </div>
        <div className="grid g3 apps">
          {APPLICATIONS.map(({ name, challenge, response }) => (
            <div className="tile" key={name}>
              <span className="k">{name}</span>
              <h3 className="d3">{challenge}</h3>
              <p>{response}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
