/**
 * The heading, set as a block its column wide, in three sizes: "Systems" largest; "human potential"
 * large, but smaller than it; and "are designed for", "productivity," and "not for" all at one smaller
 * size. Four lines, set left: "Systems", "are designed for", "productivity, not for" (with "not for"
 * in italic) and "human potential", the first and last as wide as the block, so it reads as a
 * square-ish block. Sizes are in site.css (.blockhead).
 */
export function ChallengeHeading() {
  return (
    <h2 className="d2 blockhead">
      <span className="bh-xl">Systems </span>
      <span className="bh-sm">are designed for </span>
      <span className="bh-sm">
        productivity, <em className="bh-not">not for</em>{' '}
      </span>
      <span className="bh-lg">human potential</span>
    </h2>
  );
}
