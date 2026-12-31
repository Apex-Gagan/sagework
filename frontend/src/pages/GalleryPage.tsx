import { View } from '../components/layout/View';
import { ConversationCta } from '../components/shared/ConversationCta';
import { PageHero } from '../components/shared/PageHero';
import { BeforeAfterSection } from '../sections/gallery/BeforeAfterSection';
import { FinishedSection } from '../sections/gallery/FinishedSection';

/** Photo Gallery: client projects, before and after where there is an earlier photo. */
export function GalleryPage() {
  return (
    <View name="gallery">
      <PageHero
        label="Photo Gallery"
        title="Our projects, before and after."
        lede="A selection of client projects across healthcare, institutions, hospitality and offices."
      />
      <BeforeAfterSection />
      <FinishedSection />
      <ConversationCta />
    </View>
  );
}
