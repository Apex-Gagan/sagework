// Draws everything the site needs of one picture, at full quality, into renders/out:
//   node renders/make.mjs vision     about 15 minutes
//   node renders/make.mjs triad
//   node renders/make.mjs leaves
// Then `python renders/install.py vision` puts it in the site.
import { open } from './host.mjs';

const WORK = {
  vision: {
    stills: 'vision:2800:120,visiontall:1400:120',
    films: [
      { scene: 'vision', width: 1600, frames: 140, samples: 30, rate: 4200000, at: [66, 104] },
      { scene: 'visiontall', width: 800, frames: 140, samples: 32, rate: 2600000, at: [66, 104] },
    ],
  },
  triad: {
    stills: 'triad:2400:120,triadtall:1200:120',
    masks: true,
    films: [
      { scene: 'triad', width: 1200, frames: 82, samples: 36, rate: 6500000, at: [46] },
      { scene: 'triadtall', width: 640, frames: 82, samples: 36, rate: 3600000, at: [46] },
    ],
  },
  leaves: { page: 'leaves.html' },
};

const name = process.argv[2];
const work = WORK[name];
if (!work) {
  console.log(`Which picture? One of: ${Object.keys(WORK).join(', ')}`);
  process.exit(1);
}

const step = async (what, ...pages) => {
  console.log(what);
  const done = await Promise.all(pages.map((page) => open(page, 3600)));
  if (done.includes(false)) {
    console.log('Stopped: that step did not finish.');
    process.exit(1);
  }
};

if (work.page) await step('Drawing', work.page);
if (work.stills) await step('The stills', `still.html?jobs=${work.stills}`);
if (work.masks) await step('Each branch’s area', 'masks.html');
for (const { scene, width, frames, samples, rate, at } of work.films ?? []) {
  const film = `film.html?s=${scene}&w=${width}&n=${frames}&spp=${samples}`;
  // drawn in parts at the same time; later moments hold more, so their parts are shorter
  const cuts = [0, ...at, frames];
  await step(`The film: ${scene}`, ...at.concat(frames).map((end, i) => `${film}&a=${cuts[i]}&b=${end}`));
  await step('Encoding it', `encode.html?s=${scene}&n=${frames}&rate=${rate}`);
}
console.log(`Finished. Look at renders/out, then: python renders/install.py ${name}`);
