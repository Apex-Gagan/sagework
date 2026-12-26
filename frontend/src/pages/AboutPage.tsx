import { View } from '../components/layout/View';
import { ConversationCta } from '../components/shared/ConversationCta';
import { AboutSagework } from '../sections/about/AboutSagework';
import { ExpertiseSection } from '../sections/about/ExpertiseSection';
import { FounderBanner } from '../sections/about/FounderBanner';
import { FounderSection } from '../sections/about/FounderSection';
import { SageworkEdit } from '../sections/about/SageworkEdit';
import { VisionSection } from '../sections/about/VisionSection';

/** Identity, purpose and credibility. The founder's social media comes last, before the close. */
export function AboutPage() {
  return (
    <View name="about">
      <FounderBanner />
      <FounderSection />
      <AboutSagework />
      <VisionSection />
      <ExpertiseSection />
      <SageworkEdit />
      <ConversationCta />
    </View>
  );
}
