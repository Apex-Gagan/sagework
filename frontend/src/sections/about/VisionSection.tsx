import film from '../../assets/plants/vision.mp4';
import still from '../../assets/plants/vision.webp';
import tallFilm from '../../assets/plants/vision-tall.mp4';
import tallStill from '../../assets/plants/vision-tall.webp';
import { GrowthFilm } from '../../components/shared/GrowthFilm';
import { sectionId } from '../../routing/views';

/**
 * Vision & Philosophy: one picture over the mission and the philosophy, in which people grow as
 * plants do. Someone sleeps curled like a seed in the soil, and a first shoot rises from them; a
 * Neanderthal of root and bark, then walkers who straighten as moss and leaves take over; and a
 * figure in full leaf, rooted like a tree, in the circle and square of the Vitruvian man. The
 * circle's vine runs on to a caterpillar, a chrysalis and butterflies. Rendered for the site: the
 * film grows it, and the still is its last moment.
 */
export function VisionSection() {
  return (
    <section id={sectionId('about', 'vision')} className="anchor sec overflow-x-clip bg-paper">
      <div className="wrap">
        <p className="label">Vision &amp; Philosophy</p>
        <h2 className="h4 mb-3.5 text-forest">Our vision</h2>
        <p className="d2 m-0 max-w-[24ch]">
          A future in which the systems that shape human life support health, resilience and
          meaningful performance.
        </p>
        {/* wider than the column, so that the plants span the column and the soil runs on past it */}
        <GrowthFilm
          className="mt-[clamp(8px,2vw,32px)] -ml-[23%] aspect-[2000/710] w-[146%] max-md:mt-2 max-md:-ml-6 max-md:aspect-square max-md:w-[calc(100%+48px)]"
          wide={{ still, film }}
          tall={{ still: tallStill, film: tallFilm }}
          alt="People growing from the soil like plants: someone curled asleep like a seed, a stooped Neanderthal of roots and bark, two walkers who straighten as leaves cover them, and a figure in full leaf with arms outstretched in a circle and a square, like the Vitruvian man. A vine runs on from the circle to a caterpillar, a chrysalis and butterflies."
        />
        <div className="mt-[clamp(4px,1vw,16px)] grid grid-cols-2 gap-x-[clamp(32px,6vw,96px)] max-md:mt-0 max-md:grid-cols-1 max-md:gap-9">
          <div>
            <h2 className="d3">Our mission</h2>
            <p className="lede m-0 text-ink">
              To help organisations translate evidence about human needs into environments,
              strategies and everyday practices that people can use and sustain.
            </p>
          </div>
          <div>
            <h2 className="d3">Our philosophy</h2>
            <p className="lede m-0 text-ink">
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
