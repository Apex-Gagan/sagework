import { AccordionItem } from '../../components/shared/Accordion';

/**
 * Her extended biography, folded away under her introduction. Shown only once Dr Pai has approved
 * it: see SHOW_FOUNDER_STORY in config/launch.
 */
export function FounderStory() {
  return (
    <div className="acc fstory">
      <AccordionItem id="founder-story" number="" title="A founder’s journey">
        <p>
          Dr Shruti Pai’s interest in health began in a family rooted in food and hospitality and
          grew through her mother’s work in hospital science. A prolonged hospital stay during her
          first pregnancy prompted her to question why nourishing food and compassionate care could
          not also offer enjoyment and comfort. She started a catering business during that period,
          later pursued clinical nutrition and gut microbiome research, and brought her design
          experience into a wider understanding of human systems.
        </p>
        <p>
          Her work at Manipal reinforced a belief that the experience of care matters alongside the
          care itself: from the comfort of seating and clarity of information to how patients,
          families and staff move through institutional spaces.
        </p>
        <p>
          Chef on Wheels later became part of Manipal Integrated Services, whose facility management
          and catering businesses Quess Corp acquired in 2016.
        </p>
      </AccordionItem>
    </div>
  );
}
