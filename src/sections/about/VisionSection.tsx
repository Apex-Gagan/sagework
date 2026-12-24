import { sectionId } from '../../routing/views';

/** Vision & Philosophy: the vision leads, with the mission and the philosophy under it. */
export function VisionSection() {
  return (
    <section id={sectionId('about', 'vision')} className="anchor sec paper">
      <div className="wrap">
        <p className="label">Vision &amp; Philosophy</p>
        <div className="vision">
          <div>
            <h2 className="h4">Our vision</h2>
            <p className="d2">
              A future in which the systems that shape human life support health, resilience and
              meaningful performance.
            </p>
          </div>
          <div>
            <h2 className="h4">Our mission</h2>
            <p className="lede">
              To help organisations translate evidence about human needs into environments,
              strategies and everyday practices that people can use and sustain.
            </p>
          </div>
          <div>
            <h2 className="h4">Our philosophy</h2>
            <p className="lede">
              People and organisations should be able to thrive together. We bring scientific
              rigour, sensitivity to human experience and accountability for implementation to every
              engagement.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
