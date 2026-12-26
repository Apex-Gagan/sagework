import { Link } from '../../components/navigation/Link';
import { CONTENT } from '../../data/content';
import { sectionId } from '../../routing/views';

/** Services: what Sagework can be engaged to do. */
export function ServicesSection() {
  return (
    <section id={sectionId('what-we-do', 'services')} className="anchor sec bg-paper">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">Services</p>
            <h2 className="d2">Choose the service that matches your need.</h2>
          </div>
          <p>Services can be combined, with scope and deliverables agreed at the outset.</p>
        </div>
        <div className="grid grid-cols-3 gap-4 max-[1061px]:grid-cols-2 max-sm:grid-cols-1">
          {CONTENT.services.map(({ name, detail, deliverables }) => (
            <div key={name} className="flex min-w-0 flex-col gap-3.5 rounded-card border border-line bg-white p-7.5">
              <h3 className="d3 m-0">{name}</h3>
              <p className="m-0 flex-1 text-muted">{detail}</p>
              <div className="mt-1 border-t border-line pt-3.5 text-[.88rem] text-muted">
                <b className="mb-1 block font-medium text-ink">Indicative deliverables</b>
                {deliverables}
              </div>
              <Link to="contact" intent={{ enquiry: name }} className="btn btn-line h-auto min-h-11.5 self-start py-2.5 text-left whitespace-normal">
                {`Discuss ${name} `}
                <span className="arr">→</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
