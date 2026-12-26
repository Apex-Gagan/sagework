import { View } from '../components/layout/View';
import { ConversationCta } from '../components/shared/ConversationCta';
import { ChallengeSection } from '../sections/home/ChallengeSection';
import { CredibilitySection } from '../sections/home/CredibilitySection';
import { FrameworksSection } from '../sections/home/FrameworksSection';
import { HomeHero } from '../sections/home/HomeHero';
import { ServicesOverview } from '../sections/home/ServicesOverview';

/** Establishes the brand and guides visitors to the right destination. */
export function HomePage() {
  return (
    <View name="home">
      <HomeHero />
      <ChallengeSection />
      <FrameworksSection />
      <ServicesOverview />
      <CredibilitySection />
      <ConversationCta />
    </View>
  );
}
