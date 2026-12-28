import { useState } from 'react';
import { ReelPlayer } from '../../components/reels/ReelPlayer';
import { ReelStrip } from '../../components/reels/ReelStrip';
import { SocialIcon } from '../../components/shared/SocialLinks';
import { CONTENT, type Reel } from '../../data/content';
import { sectionId } from '../../routing/views';

/**
 * DrGutsy's own reels in a slowly sliding row, with her accounts above them. The heading and line
 * are her Instagram profile's own.
 */
export function GutsyReels() {
  const [open, setOpen] = useState<Reel | null>(null);
  const reels = CONTENT.gutsyReels;
  const links = CONTENT.gutsySocialLinks;

  return (
    <section
      id={sectionId('drgutsy', 'reels')}
      className="anchor relative overflow-hidden bg-white pt-[clamp(80px,9vw,130px)] pb-[clamp(64px,7vw,110px)]"
      aria-labelledby="gutsy-reels-title"
    >
      <div className="wrap relative z-2 text-center">
        <p className="label mx-auto w-fit">
          <span>
            <span className="normal-case">DrGutsy</span> reels
          </span>
        </p>
        <h2 className="d2 mx-auto mb-4 max-w-[16ch]" id="gutsy-reels-title">
          Making sense of women’s health.
        </h2>
        <p className="mx-auto mb-0 text-[1.05rem] text-balance text-ink-2">
          5 personalities. 5 perspectives. Better questions.
        </p>
        {links.length > 0 && (
          <ul className="gsoc" aria-label="DrGutsy on social media">
            {links.map(({ network, name, account, url }) => (
              <li key={network}>
                <a href={url} target="_blank" rel="noopener" aria-label={`DrGutsy on ${name}, ${account}`}>
                  <SocialIcon network={network} size={20} logo />
                  {name}
                  <span>{account}</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      {reels.length > 0 && (
        <>
          <ReelStrip reels={reels} onOpen={setOpen} paused={open !== null} />
          <ReelPlayer reel={open} onClose={() => setOpen(null)} />
        </>
      )}
    </section>
  );
}
