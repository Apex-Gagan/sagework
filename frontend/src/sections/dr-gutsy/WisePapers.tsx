import { Link } from '../../components/navigation/Link';
import { CONTENT } from '../../data/content';

const WISE = CONTENT.whitePaperSeries.find(({ key }) => key === 'wise')?.papers ?? [];

/** The WISE papers behind a DrGutsy theme, linking through to the series. */
export function WisePapers({ numbers }: { numbers: string[] }) {
  const papers = WISE.filter(({ number }) => numbers.includes(number));
  return (
    <div className="mt-2 grid grid-cols-2 gap-4 max-sm:grid-cols-1">
      {papers.map(({ number, title, summary }) => (
        <Link key={number} to="knowledge" section="white-papers" className="flex min-w-0 flex-col gap-3.5 rounded-card bg-paper p-7.5 transition-[background] duration-350 hover:bg-paper-2 in-[.bg-paper]:bg-white in-[.bg-paper]:hover:bg-[#FAFAF7]">
          <span className="text-[.78rem] font-medium tracking-[.08em] text-muted uppercase">{`WISE ${number}`}</span>
          <h3 className="h4 m-0">{title}</h3>
          <p className="m-0 flex-1 text-[.95rem] text-ink-2">{summary}</p>
          <span className="ul self-start">
            WISE series <span className="arr">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
