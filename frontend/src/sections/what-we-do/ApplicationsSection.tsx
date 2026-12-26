import { CONTENT } from '../../data/content';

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
        <div className="grid grid-cols-3 gap-4 max-[1061px]:grid-cols-1">
          {CONTENT.applications.map(({ name, challenge, response }) => (
            <div className="flex min-w-0 flex-col gap-3.5 rounded-card bg-paper p-7.5 transition-[background] duration-350 hover:bg-paper-2" key={name}>
              <span className="text-[.78rem] font-medium tracking-[.08em] text-muted uppercase">{name}</span>
              <h3 className="d3 m-0">{challenge}</h3>
              <p className="m-0 text-[.95rem] text-ink-2">{response}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
