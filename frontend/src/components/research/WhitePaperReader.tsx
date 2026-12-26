import { useEffect, useRef, useState } from 'react';
import type { WhitePaper } from '../../data/content';
import { readDocx, type Block, type DocxText } from '../../lib/docx';
import { imageUrl } from '../../lib/imageUrl';
import { FullArticleForm } from './FullArticleForm';
import { cx } from '../../lib/classes';

const TEXT = 'mb-[1.15em] text-[1.05rem] leading-[1.7]';
const HEADING =
  'mb-4 font-display text-[1.05rem] font-semibold tracking-[.02em] text-forest';

interface WhitePaperReaderProps {
  /** The paper to show; null keeps the window closed. */
  paper: WhitePaper | null;
  onClose: () => void;
}

/**
 * A white paper in a pop-up window: its executive summary, read from the Word document in the R2
 * bucket, then "Read full article", which opens a form. Escape, the close button or a click outside
 * closes it.
 */
export function WhitePaperReader({ paper, onClose }: WhitePaperReaderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current!;
    if (paper && !dialog.open) dialog.showModal();
    else if (!paper && dialog.open) dialog.close();
  }, [paper]);

  return (
    <dialog
      ref={dialogRef}
      className="max-h-none max-w-none overflow-hidden rounded-card bg-white text-ink shadow-[0_40px_90px_-40px_rgba(30,40,10,.5)] backdrop:bg-[rgba(30,36,18,.5)] backdrop:backdrop-blur-[6px]"
      aria-label={paper ? `White paper: ${paper.title}` : undefined}
      onClose={(event) => {
        // The event comes a moment after closing; by then another paper may be open.
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        // A click on the dimmed backdrop lands on the dialog itself.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {paper?.file && (
        <div className="max-h-[min(900px,100dvh-24px)] w-[min(800px,100vw-24px)] overflow-y-auto overscroll-contain [scrollbar-color:#C5C9BB_transparent] [scrollbar-width:thin]">
          <div className="sticky top-0 z-1 flex h-0 justify-end">
            <button
              type="button"
              className="mt-4 mr-4 grid size-11 flex-none place-items-center rounded-full bg-paper text-[1.5rem] leading-none transition-[background] hover:bg-lime"
              aria-label="Close"
              onClick={() => dialogRef.current?.close()}
            >
              ×
            </button>
          </div>
          <Article key={paper.file} title={paper.title} url={imageUrl(paper.file)} />
        </div>
      )}
    </dialog>
  );
}

function Article({ title, url }: { title: string; url: string }) {
  const [doc, setDoc] = useState<DocxText | null>(null);
  const [failed, setFailed] = useState(false);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    let current = true;
    readDocx(url).then(
      (text) => current && setDoc(text),
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [url]);

  // The cover repeats the name and the title, then gives the subtitle, the series and the year.
  const [subtitle, ...notes] = doc?.cover.slice(2) ?? [];

  return (
    <article className="px-[clamp(22px,7vw,72px)] pt-[clamp(28px,6.4vw,64px)] pb-[clamp(32px,6vw,60px)]">
      <h2 className="d3 m-0 pr-11 text-[clamp(1.75rem,4.4vw,2.7rem)] leading-[1.06] tracking-[-.04em]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3.5 mb-0 text-[clamp(1.05rem,2vw,1.25rem)] leading-[1.45] text-ink-2">
          {subtitle}
        </p>
      )}
      {notes.length > 0 && (
        <ul className="mt-5.5 mb-[clamp(28px,4vw,40px)] flex flex-wrap gap-x-5 gap-y-1.5 border-b border-line pb-5.5 text-[.75rem] font-medium tracking-[.04em] text-muted">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {!doc && !failed && (
        <p className={cx(TEXT, 'mt-7 text-muted')} role="status">
          Opening the white paper…
        </p>
      )}
      {failed && (
        <p className={cx(TEXT, 'mt-7')} role="alert">
          This white paper could not be opened here.{' '}
          <a className="ul" href={url}>
            Download the document
          </a>
        </p>
      )}
      {doc && <Blocks blocks={doc.body} />}
      {doc && asking && <FullArticleForm title={title} />}
      {doc && !asking && (
        <div className="mt-7 grid place-items-center *:[grid-area:1/1]">
          {/* lines out of focus, for the article going on */}
          <div className="grid w-full gap-3.5 blur-[4px] [mask-image:linear-gradient(#000_30%,transparent)]" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span
                key={i}
                className="h-[11px] rounded-md bg-[#CDD1C6] nth-4:w-[58%] nth-[3n]:w-[93%]"
              />
            ))}
          </div>
          <button type="button" className="btn btn-dark relative" onClick={() => setAsking(true)}>
            Read full article
          </button>
        </div>
      )}
    </article>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map(({ heading, runs }, i) => {
    const Tag = heading ? 'h3' : 'p';
    return (
      <Tag key={i} className={heading ? HEADING : TEXT}>
        {runs.map(({ text, bold, italic }, j) => {
          const words = italic ? <em key={j}>{text}</em> : text;
          return bold && !heading ? <strong key={j}>{words}</strong> : words;
        })}
      </Tag>
    );
  });
}
