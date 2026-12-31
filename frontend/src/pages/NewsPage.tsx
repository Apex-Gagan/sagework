import { View } from '../components/layout/View';
import { EntryList } from '../components/shared/EntryList';
import { CONTENT } from '../data/content';
import { PodcastSection } from '../sections/news/PodcastSection';

/** News & Media: the podcast. News stories follow it once there are any in the CMS. */
export function NewsPage() {
  return (
    <View name="news">
      <h1 className="sr-only">News &amp; Media</h1>
      <PodcastSection />
      {CONTENT.news.length > 0 && (
        <div className="sec">
          <div className="wrap">
            <EntryList entries={CONTENT.news} />
          </div>
        </div>
      )}
    </View>
  );
}
