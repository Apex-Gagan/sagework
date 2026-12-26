import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';
import { SocialIcon } from '../../components/shared/SocialLinks';
import { SHOW_FOUNDER_STORY } from '../../config/launch';
import { CONTENT, type SocialNetwork } from '../../data/content';
import { sectionId } from '../../routing/views';
import { FounderStory } from './FounderStory';

/** Her own profile on a network, from the site's social links. */
const profile = (network: SocialNetwork) =>
  CONTENT.socialLinks.find((link) => link.network === network)?.url;

/**
 * Founder credentials: business, design, science, research. Each is headed with one of her titles
 * from the About banner (FounderBanner), in the same order.
 */
const CREDENTIALS = [
  {
    area: 'Business',
    title: 'Business Leader',
    text: 'Founded and scaled Chef on Wheels at Manipal Resorts into a catering operation delivering approximately 110,000 meals per day.',
  },
  {
    area: 'Design',
    title: 'Human Systems Design Expert',
    text: 'Creative Director, Manipal Educational and Medical Group.',
  },
  {
    area: 'Science',
    title: 'Clinical Nutrition Scientist',
    text: 'PhD and MSc in Clinical Nutrition; BSc (Hons) in Biomedical Sciences (Medical Virology).',
  },
  {
    area: 'Research',
    title: 'Gut Microbiome Researcher',
    text: 'Doctoral research on the maternal and infant gut microbiome, infant growth and body composition during the first year of life.',
  },
];

export function FounderSection() {
  return (
    <section id={sectionId('about', 'founder')} className="anchor">
      <div className="wrap pt-[clamp(56px,6vw,90px)]">
        <div className="grid grid-cols-4 gap-4 max-[1280px]:grid-cols-2 max-sm:grid-cols-1">
          {CREDENTIALS.map(({ area, title, text }) => (
            <div className="@container min-w-0 rounded-card border border-line bg-white p-7.5" key={area}>
              <span className="mb-3.5 block text-[.72rem] font-semibold tracking-[.09em] text-forest uppercase">{area}</span>
              {/* on one line, as large as the card allows, so that every description starts level */}
              <h3 className="h4 text-[min(1.25rem,calc(100cqw/13.3))] whitespace-nowrap">{title}</h3>
              <p className="m-0 text-[.86rem]">{text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="wrap two items-start py-[clamp(64px,8vw,120px)]">
        <figure className="fphoto col-[1/span_5] aspect-3/4">
          <Media id="founder-portrait" sized={false} />
        </figure>
        <div className="col-[7/span_6]">
          {/* Its capitals start level with the top of "Biology", 12.4% down the photo beside it. The
              photo is 5 of the grid's 12 columns and this text 6, with 24px gaps, so the photo's
              height is 10/9 of this column's width less 16/3px; a margin's percentages are of that
              width. The capitals start .14em below the top of the heading's line. */}
          <h2 className="d2 mb-[clamp(28px,3vw,44px)] lg:mt-[calc(.124*(111.11%-5.33px)-.14em)]">From science to systems. From insight to execution.</h2>
          <p className="lede text-ink">
            Dr Shruti Pai’s work brings together the rigour of a scientist, the perspective of a
            designer and the discipline of an entrepreneur. Her experience spans food systems,
            healthcare, education, hospitality and the built environment.
          </p>
          <p className="text-muted">
            Her journey from building and selling a food business to doctoral research and creative
            leadership at Manipal shaped a conviction: the quality of human experience is
            inseparable from the systems in which people live and work. Sagework was founded to turn
            that conviction into institutional action.
          </p>
          <div className="flex flex-wrap items-center gap-3 mt-8">
            <a className="btn btn-dark" href={profile('instagram')} target="_blank" rel="noopener">
              <SocialIcon network="instagram" size="1.1em" logo />
              Follow Dr Shruti Pai
            </a>
            <a className="btn btn-line" href={profile('linkedin')} target="_blank" rel="noopener">
              <SocialIcon network="linkedin" size="1.1em" logo />
              Connect with Dr Shruti Pai
            </a>
          </div>
          {SHOW_FOUNDER_STORY && <FounderStory />}
        </div>
      </div>

      <div className="sec pt-0">
        <div className="wrap two items-end">
          <figure className="col-[1/span_8]">
            <blockquote className="max-w-[26ch] font-display text-[clamp(1.9rem,3.6vw,3.3rem)] leading-[1.08] font-medium tracking-[-.035em] text-balance">
              “My ambition is to make this useful at every level, from someone’s experience of a
              working day to a boardroom decision.”
            </blockquote>
            <figcaption className="mt-6 text-ink-2">Dr Shruti Pai, Founder and Director</figcaption>
          </figure>
          <div className="col-[10/span_3]">
            <div className="flex flex-wrap items-center gap-3">
              <Link to="what-we-do" className="btn btn-dark">
                Work with Sagework <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
