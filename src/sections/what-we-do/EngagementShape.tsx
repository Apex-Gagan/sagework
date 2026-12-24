import type { EngagementModel } from '../../data/sectors';

/** Everything runs along the middle of a strip 96 high. The strip is cut off at the page's edge. */
const MID = 48;
const START = 12;
const EDGE = 2400;

const beats = Array.from({ length: 20 }, (_, i) => START + 120 * (i + 1));
const gatherings = [130, 275, 420];
const seats = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

/** One of two strands crossing every 130, starting above or below the line. */
const strand = (side: 1 | -1) =>
  `M${START} ${MID} q65 ${side * 58} 130 0 ${'t130 0 '.repeat(18)}`.trim();

const SHAPES = {
  /** a beginning and an end */
  project: (
    <>
      <path d={`M${START} ${MID}H420`} />
      <circle className="fill" cx={420} cy={MID} r={9} />
    </>
  ),
  /** no end, and a steady beat */
  advisory: (
    <>
      <path d={`M${START} ${MID}H${EDGE}`} />
      {beats.map((x) => (
        <circle className="fill" key={x} cx={x} cy={MID} r={5} />
      ))}
    </>
  ),
  /** people around a table, on a few occasions */
  workshops: gatherings.map((x) =>
    seats.map((angle) => (
      <circle
        className="fill"
        key={`${x}-${angle}`}
        cx={x + Math.cos(angle) * 30}
        cy={MID + Math.sin(angle) * 30}
        r={5}
      />
    )),
  ),
  /** two lines, one course */
  partnership: (
    <>
      <path d={strand(-1)} />
      <path className="second" d={strand(1)} />
    </>
  ),
} satisfies Record<EngagementModel['shape'], React.ReactNode>;

/** An engagement model drawn as its shape over time. They all begin at the same point. */
export function EngagementShape({ shape }: { shape: EngagementModel['shape'] }) {
  return (
    <svg viewBox={`0 0 ${EDGE} 96`} preserveAspectRatio="xMinYMid slice" aria-hidden="true">
      <g>{SHAPES[shape]}</g>
      <circle className="start" cx={START} cy={MID} r={10} />
    </svg>
  );
}
