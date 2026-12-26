import film from '../../assets/plants/vision.mp4';
import still from '../../assets/plants/vision.webp';
import tallFilm from '../../assets/plants/vision-tall.mp4';
import tallStill from '../../assets/plants/vision-tall.webp';
import { GrowthFilm } from '../../components/shared/GrowthFilm';
import { sectionId } from '../../routing/views';

/**
 * Vision & Philosophy: one picture over the mission and the philosophy. On the mission's side a
 * seed becomes a tree; on the philosophy's, the tree's own seeds come up as saplings.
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
        <GrowthFilm
          className="vision-film"
          wide={{ still, film }}
          tall={{ still: tallStill, film: tallFilm }}
          alt="A seed in the soil, a sprout, a sapling and a grown tree, whose seeds come up as new saplings."
        />
        <div className="grounds">
          <div>
            <h2 className="d3">Our mission</h2>
            <p className="lede">
              To help organisations translate evidence about human needs into environments,
              strategies and everyday practices that people can use and sustain.
            </p>
          </div>
          <div>
            <h2 className="d3">Our philosophy</h2>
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
