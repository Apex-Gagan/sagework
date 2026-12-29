// Draws everything the site needs of one picture, at full quality, into renders/out:
//   node renders/make.mjs vision     about 15 minutes
//   node renders/make.mjs triad
//   node renders/make.mjs leaves
// Then `python renders/install.py vision` puts it in the site.
import { open } from './host.mjs';

const WORK = {
  vision: {
    stills: 'vision:3000:110,visiontall:1300:110',
    films: [
      { scene: 'vision', width: 1600, frames: 180, samples: 30, rate: 3600000, half: 108 },
      { scene: 'visiontall', width: 760, frames: 180, samples: 32, rate: 2300000, half: 105 },
    ],
  },
  triad: {
    stills: 'triad:2400:120,triadtall:1200:120',
    masks: true,
    films: [
      { scene: 'triad', width: 1200, frames: 82, samples: 36, rate: 3500000, half: 46 },
      { scene: 'triadtall', width: 640, frames: 82, samples: 36, rate: 2200000, half: 46 },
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
for (const { scene, width, frames, samples, rate, half } of work.films ?? []) {
  const film = `film.html?s=${scene}&w=${width}&n=${frames}&spp=${samples}`;
  await step(`The film: ${scene}`, `${film}&a=0&b=${half}`, `${film}&a=${half}&b=${frames}`);
  await step('Encoding it', `encode.html?s=${scene}&n=${frames}&rate=${rate}`);
}
console.log(`Finished. Look at renders/out, then: python renders/install.py ${name}`);
