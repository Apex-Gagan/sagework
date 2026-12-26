import { useEffect, useState, type ReactNode } from 'react';
import { GutJourney } from '../../components/home/GutJourney';
import { useNavigation } from '../../routing/NavigationContext';
import { sectionId } from '../../routing/views';
import { SensesExplainer } from './SensesExplainer';

/** Visual explainers: long teaching pieces, kept folded away below the research itself. */
export function ExplainersSection() {
  return (
    <div className="explainers">
      <div className="wrap">
        <p className="label">Explainers</p>
      </div>
      <Explainer
        section="explainers"
        title="A Journey Through the Gut"
        text="Explore the science of digestion and gut–brain communication."
      >
        <GutJourney />
      </Explainer>
      <Explainer
        section="five-senses"
        title="How the environment communicates with the body"
        text="Every environment places demands on the people within it. Light, sound, smell, taste and touch shape how we experience a space, direct our attention and respond to what is around us."
      >
        <SensesExplainer />
      </Explainer>
    </div>
  );
}

interface ExplainerProps {
  /** Its section name in the address. Arriving there opens it. */
  section: string;
  title: string;
  text: string;
  children: ReactNode;
}

/** Its content is built only once opened, so the 3D model and films are not loaded before that. */
function Explainer({ section, title, text, children }: ExplainerProps) {
  const { view, section: asked, visit } = useNavigation();
  const [open, setOpen] = useState(false);
  const id = sectionId('knowledge', section);

  useEffect(() => {
    if (view === 'knowledge' && asked === section) setOpen(true);
  }, [view, asked, section, visit]);

  return (
    <section
      id={id}
      className={open ? 'explainer acc-item open anchor' : 'explainer acc-item anchor'}
    >
      <div className="wrap">
        <button
          className="acc-btn explainer-btn"
          aria-expanded={open}
          aria-controls={`${id}-body`}
          aria-describedby={`${id}-text`}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="at">{title}</span>
          <span className="pm" aria-hidden="true"></span>
        </button>
        <p id={`${id}-text`}>{text}</p>
      </div>
      <div id={`${id}-body`}>{open && children}</div>
    </section>
  );
}
