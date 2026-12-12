import { Link } from '../../components/navigation/Link';
import { Media } from '../../components/shared/Media';
import { SocialIcon } from '../../components/shared/SocialLinks';
import { SOCIAL_LINKS, type SocialNetwork } from '../../data/social';
import { sectionId } from '../../routing/views';
import { SageworkEdit } from './SageworkEdit';

/** Her own profile on a network, from the site's social links. */
const profile = (network: SocialNetwork) =>
  SOCIAL_LINKS.find((link) => link.network === network)?.url;

/**
 * Founder credentials: business, design, science, education. Each is headed with one of her titles
 * from the About banner (FounderBanner), in the same order.
 */
const CREDENTIALS = [
  {
    area: 'Business',
    title: 'Business Leader',
    text: 'Founded and scaled Chef on Wheels at Manipal Resorts into a catering operation delivering approximately 110,000 meals a day. It later became part of Manipal Integrated Services, whose facility management and catering businesses Quess Corp acquired in 2016.',
  },
  {
    area: 'Design',
    title: 'Human Systems Design Expert',
    text: 'More than a decade as Creative Director across hospitals, universities, clinics, hostels and workplaces.',
  },
  {
    area: 'Science',
    title: 'Clinical Nutrition Scientist',
    text: 'PhD and MSc in Clinical Nutrition; BSc (Hons) in Biomedical Sciences (Medical Virology). Doctoral research on the maternal and infant gut microbiome, infant growth and body composition in the first year of life.',
  },
  {
    area: 'Education',
    title: 'Gut Microbiome Researcher',
    text: "The gut microbiome, nutrition, women's health, early-life biology, behaviour, and the relationship between people and their environments.",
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
          <h2 className="d2">How do we build systems that truly help people?</h2>
          <p className="lede" style={{ color: 'var(--ink)', marginTop: 0 }}>
            “For more than two decades, I have worked at the intersection of business, science,
            environment and human behaviour, across hospitality, healthcare, education and food
            systems.”
          </p>
          <p className="grey">
            Dr Shruti Pai founded Sagework to help leaders and institutions move beyond fragmented
            solutions and address the connected biological, environmental and behavioural conditions
            that shape human outcomes.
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
        </div>
      </div>

      <SageworkEdit />

      <div className="sec">
        <div className="wrap two" style={{ alignItems: 'end' }}>
          <div style={{ gridColumn: '1 / span 8' }}>
            <p className="quote" style={{ maxWidth: '22ch' }}>
              Business taught her to execute. Science taught her to question. Design taught her to
              observe.
            </p>
          </div>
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
