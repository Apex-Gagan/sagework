/** A stretch of text in one style. */
export interface Run {
  text: string;
  bold: boolean;
  italic: boolean;
}

export interface Block {
  heading: boolean;
  runs: Run[];
}

export interface DocxText {
  /** The lines of the cover page, up to the first page break. */
  cover: string[];
  body: Block[];
}

const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

/** From 14pt (Word counts in half points) a paragraph is a heading, whatever its style is called. */
const HEADING_SIZE = 28;

/**
 * Fetches a Word document and returns its text: paragraphs and headings with their bold and
 * italics. Pictures are left out, and the text inside tables comes as plain paragraphs.
 */
export async function readDocx(url: string): Promise<DocxText> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  const xml = await unzipEntry(await response.arrayBuffer(), 'word/document.xml');
  const paragraphs = tags(new DOMParser().parseFromString(xml, 'application/xml'), 'p');

  const coverEnd = paragraphs.findIndex((p) =>
    tags(p, 'br').some((br) => br.getAttributeNS(W, 'type') === 'page'),
  );
  const blocks = paragraphs.map(toBlock);
  return {
    cover: blocks.slice(0, Math.max(coverEnd, 0)).map(plain).filter(Boolean),
    body: blocks.slice(coverEnd + 1).filter(plain),
  };
}

const tags = (node: Document | Element, name: string) => [...node.getElementsByTagNameNS(W, name)];

const plain = ({ runs }: Block) =>
  runs
    .map(({ text }) => text)
    .join('')
    .trim();

function toBlock(paragraph: Element): Block {
  const style = tags(paragraph, 'pStyle')[0]?.getAttributeNS(W, 'val') ?? '';
  const size = Math.max(0, ...tags(paragraph, 'sz').map((sz) => +sz.getAttributeNS(W, 'val')!));
  return {
    heading: /^(heading|title)/i.test(style) || size >= HEADING_SIZE,
    runs: tags(paragraph, 'r').map((run) => ({
      text: [...run.children]
        .map((node) =>
          node.localName === 't' ? node.textContent : node.localName === 'tab' ? ' ' : '',
        )
        .join(''),
      bold: isOn(run, 'b'),
      italic: isOn(run, 'i'),
    })),
  };
}

function isOn(run: Element, name: string) {
  const mark = tags(run, name)[0];
  return !!mark && !/^(0|false)$/.test(mark.getAttributeNS(W, 'val') ?? '');
}

/** One file out of a zip archive, as text. A .docx is a zip; its directory is at the end. */
async function unzipEntry(buffer: ArrayBuffer, name: string): Promise<string> {
  const view = new DataView(buffer);
  let end = buffer.byteLength - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Not a zip archive');

  let entry = view.getUint32(end + 16, true);
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    const nameLength = view.getUint16(entry + 28, true);
    if (new TextDecoder().decode(new Uint8Array(buffer, entry + 46, nameLength)) === name) {
      const local = view.getUint32(entry + 42, true);
      const start =
        local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      const data = new Blob([buffer.slice(start, start + view.getUint32(entry + 20, true))]);
      if (view.getUint16(entry + 10, true) === 0) return data.text();
      return new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    }
    entry += 46 + nameLength + view.getUint16(entry + 30, true) + view.getUint16(entry + 32, true);
  }
  throw new Error(`No ${name} in the archive`);
}
