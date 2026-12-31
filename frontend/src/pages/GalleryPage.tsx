import { View } from '../components/layout/View';
import { ConversationCta } from '../components/shared/ConversationCta';
import { PageHero } from '../components/shared/PageHero';
import { SectionBar } from '../components/shared/SectionBar';
import { sectionId } from '../routing/views';
import { BeforeAfterSection } from '../sections/gallery/BeforeAfterSection';
import { GROUPS, PAIRS } from '../sections/gallery/groups';
import { SectorSections } from '../sections/gallery/SectorSections';

const SECTIONS = [
  ...(PAIRS.length > 0
    ? [{ id: sectionId('gallery', 'before-after'), label: 'Before & after' }]
    : []),
  ...GROUPS.map(({ id, sector }) => ({ id, label: sector })),
];

/** Photo Gallery: client projects, before and after first, then together by kind of place. */
export function GalleryPage() {
  return (
    <View name="gallery">
      <PageHero
        label="Photo Gallery"
        title="Our projects, before and after."
        lede="A selection of client projects across healthcare, institutions, hospitality and offices."
      />
      <div>
        <SectionBar items={SECTIONS} label="Photo Gallery" className="-mt-[calc(var(--spacing-sec)/2)] mb-[calc(var(--spacing-sec)/2)]" />
        <BeforeAfterSection />
        <SectorSections />
      </div>
      <ConversationCta />
    </View>
  );
}
