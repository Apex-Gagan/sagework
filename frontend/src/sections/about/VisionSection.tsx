import film from '../../assets/plants/vision.mp4';
import still from '../../assets/plants/vision.webp';
import tallFilm from '../../assets/plants/vision-tall.mp4';
import tallStill from '../../assets/plants/vision-tall.webp';
import { GrowthFilm } from '../../components/shared/GrowthFilm';
import { sectionId } from '../../routing/views';

/**
 * Vision & Philosophy: one picture over the mission and the philosophy, of design that starts with
 * people. They read, share a meal, look after plants and arrive hand in hand (behaviour); a light
 * timber shelter gives them shade, air and daylight (environment); and a living tree grows through
 * it, its roots under everything (biology). Rendered for the site: the film opens on the people and
 * the place grows round them, and the still is its last moment.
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
          className="mt-[clamp(8px,2vw,32px)] -ml-[23%] aspect-[1760/640] w-[146%] max-md:mt-2 max-md:-ml-6 max-md:aspect-[664/632] max-md:w-[calc(100%+48px)]"
          wide={{ still, film }}
          tall={{ still: tallStill, film: tallFilm }}
          alt="People at ease in a place designed around them: someone reads on a bench, two people share a meal, another looks after a bed of plants, and a parent and child arrive hand in hand. A light timber shelter shades them, and a large fruit tree grows through the middle of it, its roots spreading beneath everyone."
        />
        <div className="mt-[clamp(4px,1vw,16px)] grid grid-cols-2 gap-x-6 max-md:mt-0 max-md:grid-cols-1 max-md:gap-9">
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
