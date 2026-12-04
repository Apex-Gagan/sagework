import { useEffect, useRef, useState } from 'react';
import { MEDIA } from '../../data/media';
import { TRIAD } from '../../data/triad';
import { createTriadDrops, type DropDomain } from '../../scenes/triadDrops';
import { TriadColumns } from './TriadColumns';

const KEYS = ['biology', 'environment', 'behaviour'] as const;

/** Buttons in screen order, left to right, so keyboard focus follows the droplets. */
const SCREEN_ORDER = [2, 0, 1];

interface TriadDropsProps {
  variant: 'short' | 'long';
  /** Without WebGL the plain columns stand in; show their photographs too. */
  media?: boolean;
}

/** The SAGE Triad as three water droplets; choosing one shows that domain below. */
export function TriadDrops({ variant, media = false }: TriadDropsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    const domains: DropDomain[] = TRIAD.map((domain, i) => ({
      key: KEYS[i],
      number: `0${i + 1}`,
      name: domain.name,
      question: domain.question,
      text: domain[variant],
      image: MEDIA[`triad-${KEYS[i]}`].src,
    }));
    const drops = createTriadDrops(rootRef.current!, domains);
    if (!drops) {
      setWebgl(false);
      return;
    }
    return () => drops.dispose();
  }, [variant]);

  if (!webgl) return <TriadColumns variant={variant} media={media} />;

  return (
    <div className="drops" ref={rootRef}>
      <div className="drops-stage" role="group" aria-label="The SAGE Triad: choose a domain">
        {SCREEN_ORDER.map((i) => (
          <button
            key={i}
            className="drop-hit"
            type="button"
            data-i={i}
            aria-pressed="false"
            aria-label={TRIAD[i].name}
          >
            <span className="dl">
              <b></b>
              {TRIAD[i].name}
            </span>
          </button>
        ))}
      </div>
      {/* Filled in by the scene, which follows the chosen or hovered droplet. */}
      <div className="drops-info" aria-live="polite">
        <div className="drops-detail">
          <div>
            <span className="dd-n"></span>
            <h3 className="d3 dd-h"></h3>
            <p className="dd-q"></p>
          </div>
          <p className="dd-p"></p>
          <button className="dd-close" type="button" aria-label="Close" hidden>
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
