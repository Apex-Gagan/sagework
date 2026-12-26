import { QuestionsAccordion } from '../../components/gutsy/QuestionsAccordion';
import { sectionId } from '../../routing/views';

/** The questions women ask most. */
export function QuestionsSection() {
  return (
    <section id={sectionId('dr-gutsy', 'questions')} className="anchor sec">
      <div className="wrap two">
        <div className="col-[1/span_4]">
          <p className="label">Explore the questions</p>
          <h2 className="d2">The questions women ask most.</h2>
        </div>
        <div className="col-[6/span_7]">
          <QuestionsAccordion />
        </div>
      </div>
    </section>
  );
}
