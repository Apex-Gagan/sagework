import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';
import { SocialIcon } from '../../components/shared/SocialLinks';
import { SHOW_FOUNDER_STORY } from '../../config/launch';
import { SOCIAL_LINKS, type SocialNetwork } from '../../data/social';
import { sectionId } from '../../routing/views';
import { FounderStory } from './FounderStory';

/** Her own profile on a network, from the site's social links. */
const profile = (network: SocialNetwork) =>
  SOCIAL_LINKS.find((link) => link.network === network)?.url;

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
    text: 'More than a decade as Creative Director, working across healthcare, education and other institutional environments.',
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
      <div className="wrap fcreds">
        <div className="grid g4 creds-grid">
          {CREDENTIALS.map(({ area, title, text }) => (
            <div className="bord" key={area}>
              <span className="k">{area}</span>
              <h3 className="h4">{title}</h3>
              <p className="small" style={{ margin: 0 }}>
                {text}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="wrap two fintro" style={{ alignItems: 'start' }}>
        <figure className="fphoto" style={{ gridColumn: '1 / span 5' }}>
          <Media id="founder-portrait" sized={false} />
        </figure>
        <div className="c-r">
          <h2 className="d2">From science to systems. From insight to execution.</h2>
          <p className="lede" style={{ color: 'var(--ink)', marginTop: 0 }}>
            Dr Shruti Pai’s work brings together the rigour of a scientist, the perspective of a
            designer and the discipline of an entrepreneur. Her experience spans food systems,
            healthcare, education, hospitality and the built environment.
          </p>
          <p className="grey">
            Her journey from building and selling a food business to doctoral research and creative
            leadership at Manipal shaped a conviction: the quality of human experience is
            inseparable from the systems in which people live and work. Sagework was founded to turn
            that conviction into institutional action.
          </p>
          <div className="row mt">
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

      <div className="sec fquote">
        <div className="wrap two" style={{ alignItems: 'end' }}>
          <figure style={{ gridColumn: '1 / span 8', margin: 0 }}>
            <blockquote className="quote" style={{ maxWidth: '26ch' }}>
              “My ambition is to make this useful at every level, from someone’s experience of a
              working day to a boardroom decision.”
            </blockquote>
            <figcaption>Dr Shruti Pai, Founder and Director</figcaption>
          </figure>
          <div style={{ gridColumn: '10 / span 3' }}>
            <div className="row">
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
