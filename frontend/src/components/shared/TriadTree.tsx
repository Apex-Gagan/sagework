import leafAqua from '../../assets/plants/leaf-aqua.webp';
import leafAmber from '../../assets/plants/leaf-amber.webp';
import leafSage from '../../assets/plants/leaf-sage.webp';
import maskAmber from '../../assets/plants/triad-amber.webp';
import maskAqua from '../../assets/plants/triad-aqua.webp';
import maskSage from '../../assets/plants/triad-sage.webp';
import film from '../../assets/plants/triad.mp4';
import still from '../../assets/plants/triad.webp';
import tallFilm from '../../assets/plants/triad-tall.mp4';
import tallStill from '../../assets/plants/triad-tall.webp';
import { TRIAD } from '../../data/triad';
import { GrowthFilm } from './GrowthFilm';

/** Each domain's branch: its colour, one of its leaves, and the part of the picture it covers. */
const BRANCHES = [
  { tone: 'sage', leaf: leafSage, mask: maskSage },
  { tone: 'aqua', leaf: leafAqua, mask: maskAqua },
  { tone: 'amber', leaf: leafAmber, mask: maskAmber },
];

/**
 * The three domains as one tree: three stems grown into one trunk, each opening into its own part of
 * the crown.
 * It stands in soil cut open at the front, each stem's roots spreading under its own branch.
 * Pointing at a domain fades the other two, stem and roots and all. `long` adds what each domain
 * covers.
 */
export function TriadTree({ variant }: { variant: 'short' | 'long' }) {
  return (
    <div className="tree">
      <ul>
        {TRIAD.map((domain, i) => (
          <li key={domain.name} className={BRANCHES[i].tone}>
            <img src={BRANCHES[i].leaf} alt="" loading="lazy" />
            <div>
              <h3 className="d3">{domain.name}</h3>
              <p>{domain.phrase}</p>
              {variant === 'long' && <p className="detail">{domain.detail}</p>}
            </div>
          </li>
        ))}
      </ul>
      <GrowthFilm
        className="tree-film"
        wide={{ still, film }}
        tall={{ still: tallStill, film: tallFilm }}
        alt=""
      >
        {BRANCHES.map(({ tone, mask }) => (
          <span key={tone} className={`veil ${tone}`} style={{ maskImage: `url("${mask}")` }} />
        ))}
      </GrowthFilm>
    </div>
  );
}
