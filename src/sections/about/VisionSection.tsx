import type { ReactNode } from 'react';
import { BranchDrawing } from '../../components/shared/Flora';
import { useInView } from '../../lib/useInView';
import { sectionId } from '../../routing/views';
import { GROUND, MISSION, PHILOSOPHY, WIDTH, type Plant } from './visionPlants';

/**
 * Vision & Philosophy: the vision is the open sky, and the mission and the philosophy are in the
 * ground under it, each with what grows from it.
 */
export function VisionSection() {
  return (
    <section id={sectionId('about', 'vision')} className="anchor sec paper vision">
      <div className="wrap">
        <p className="label">Vision &amp; Philosophy</p>
        <h2 className="h4">Our vision</h2>
        <p className="d2">
          A future in which the systems that shape human life support health, resilience and
          meaningful performance.
        </p>
        <div className="grounds">
          <Ground title="Our mission" plants={MISSION}>
            To help organisations translate evidence about human needs into environments, strategies
            and everyday practices that people can use and sustain.
          </Ground>
          <Ground title="Our philosophy" plants={PHILOSOPHY}>
            People and organisations should be able to thrive together. We bring scientific rigour,
            sensitivity to human experience and accountability for implementation to every
            engagement.
          </Ground>
        </div>
      </div>
    </section>
  );
}

interface GroundProps {
  title: string;
  plants: Plant[];
  children: ReactNode;
}

/** The drawing ends at ground level; its roots run on into the soil, above the words. */
function Ground({ title, plants, children }: GroundProps) {
  const [ref, seen] = useInView<HTMLDivElement>(0.4);

  return (
    <div className={seen ? 'ground flora seen' : 'ground flora'} ref={ref}>
      <svg viewBox={`0 0 ${WIDTH} ${GROUND}`} aria-hidden="true">
        {plants.map((plant, i) => (
          <BranchDrawing key={i} {...plant} />
        ))}
      </svg>
      <div className="soil">
        <h2 className="d3">{title}</h2>
        <p className="lede">{children}</p>
      </div>
    </div>
  );
}
