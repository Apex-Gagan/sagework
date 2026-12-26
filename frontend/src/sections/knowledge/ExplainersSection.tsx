import { useEffect, useState, type ReactNode } from 'react';
import { GutJourney } from '../../components/home/GutJourney';
import { useNavigation } from '../../routing/NavigationContext';
import { sectionId } from '../../routing/views';
import { SensesExplainer } from './SensesExplainer';
import { cx } from '../../lib/classes';

/** Visual explainers: long teaching pieces, kept folded away below the research itself. */
export function ExplainersSection() {
  return (
    <div className="bg-paper pt-[clamp(56px,6vw,90px)]">
      <div className="wrap">
        <p className="label m-0 pb-7">Explainers</p>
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
      className={cx('anchor acc-item border-t border-b-0 border-line', open && 'open')}
    >
      <div className="wrap pt-7 pb-7.5">
        <button
          className="acc-btn grid-cols-[minmax(0,1fr)_40px] p-0"
          aria-expanded={open}
          aria-controls={`${id}-body`}
          aria-describedby={`${id}-text`}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="at">{title}</span>
          <span className="pm" aria-hidden="true"></span>
        </button>
        <p className="mt-1.5 mb-0 max-w-[78ch] pr-14 text-ink-2" id={`${id}-text`}>
          {text}
        </p>
      </div>
      <div className="bg-white" id={`${id}-body`}>
        {open && children}
      </div>
    </section>
  );
}
