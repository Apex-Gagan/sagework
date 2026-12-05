import type { SenseKey } from '../../data/senses';
import { Media } from '../shared/Media';

/** Film for a sense, beside its text. The Sound film plays with its sound on; the rest start silent. */
export function SenseVideo({ sense }: { sense: SenseKey }) {
  return <Media id={`sense-${sense}`} className="svid" sound soundOn={sense === 'sound'} />;
}
