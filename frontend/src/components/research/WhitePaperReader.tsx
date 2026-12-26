import { useEffect, useRef, useState } from 'react';
import type { WhitePaper } from '../../data/whitePapers';
import { readDocx, type Block, type DocxText } from '../../lib/docx';
import { imageUrl } from '../../lib/imageUrl';
import { FullArticleForm } from './FullArticleForm';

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
      className="reader"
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
        <div className="reader-sheet">
          <div className="reader-bar">
            <button
              type="button"
              className="reader-close"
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
    <article className="reader-text">
      <h2 className="d3">{title}</h2>
      {subtitle && <p className="reader-subtitle">{subtitle}</p>}
      {notes.length > 0 && (
        <ul className="reader-notes">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
      {!doc && !failed && (
        <p className="reader-wait" role="status">
          Opening the white paper…
        </p>
      )}
      {failed && (
        <p role="alert">
          This white paper could not be opened here.{' '}
          <a className="ul" href={url}>
            Download the document
          </a>
        </p>
      )}
      {doc && <Blocks blocks={doc.body} />}
      {doc && asking && <FullArticleForm title={title} />}
      {doc && !asking && (
        <div className="reader-more">
          {/* lines out of focus, for the article going on */}
          <div className="reader-lines" aria-hidden="true">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <button type="button" className="btn btn-dark" onClick={() => setAsking(true)}>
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
      <Tag key={i}>
        {runs.map(({ text, bold, italic }, j) => {
          const words = italic ? <em key={j}>{text}</em> : text;
          return bold && !heading ? <strong key={j}>{words}</strong> : words;
        })}
      </Tag>
    );
  });
}
