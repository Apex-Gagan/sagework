import type { SenseKey } from '../../data/senses';
import { Media } from '../shared/Media';

/** Film for a sense, beside its text. It starts silent. */
export function SenseVideo({ sense }: { sense: SenseKey }) {
  return <Media id={`sense-${sense}`} className="svid" sound />;
}
