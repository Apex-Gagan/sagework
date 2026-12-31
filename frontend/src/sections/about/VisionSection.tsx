import { LogoStory } from '../../components/shared/LogoStory';
import { sectionId } from '../../routing/views';

const STATEMENTS = [
  {
    title: 'Our mission',
    text: 'To help organisations translate evidence about human needs into environments, strategies and everyday practices that people can use and sustain.',
  },
  {
    title: 'Our philosophy',
    text: 'People and organisations should be able to thrive together. We bring scientific rigour, sensitivity to human experience and accountability for implementation to every engagement.',
  },
];

/** Vision & Philosophy: the vision, then the logo writing itself over the mission and philosophy. */
export function VisionSection() {
  return (
    <section id={sectionId('about', 'vision')} className="anchor sec bg-paper">
      <div className="wrap">
        <p className="label">Vision &amp; Philosophy</p>
        <h2 className="h4 mb-3.5 text-forest">Our vision</h2>
        <p className="d2 mt-0 mb-head max-w-[24ch]">
          A future in which the systems that shape human life support health, resilience and
          meaningful performance.
        </p>
        <LogoStory statements={STATEMENTS} />
      </div>
    </section>
  );
}
