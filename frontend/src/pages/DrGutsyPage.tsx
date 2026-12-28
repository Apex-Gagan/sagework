import { useState } from 'react';
import { View } from '../components/layout/View';
import { GutsyHero } from '../sections/dr-gutsy/GutsyHero';
import { GutsyPersonalities } from '../sections/dr-gutsy/GutsyPersonalities';
import { GutsyPillars } from '../sections/dr-gutsy/GutsyPillars';
import { GutsyReels } from '../sections/dr-gutsy/GutsyReels';
import { QuestionsSection } from '../sections/dr-gutsy/QuestionsSection';

/**
 * DrGutsy: Sagework's women's health initiative, after the 28 Sep 2026 pilot deck. Who she is, her
 * five personalities, the questions women ask, the three ways of knowing and her reels.
 */
export function DrGutsyPage() {
  /** A personality picked in the hero, which then opens below. */
  const [pick, setPick] = useState<{ index: number } | null>(null);

  return (
    <View name="drgutsy">
      <GutsyHero onMeet={(index) => setPick({ index })} />
      <GutsyPersonalities pick={pick} />
      <QuestionsSection />
      <GutsyPillars />
      <GutsyReels />
    </View>
  );
}
