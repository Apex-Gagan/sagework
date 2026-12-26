import { useState } from 'react';
import { ContentToCome } from '../../components/shared/Pending';
import { SHOW_PENDING_CONTENT } from '../../config/launch';
import { CONTENT } from '../../data/content';
import { sectionId } from '../../routing/views';
import { cx } from '../../lib/classes';

const SOURCES = CONTENT.evidenceSources;

const countFor = (topic: string) => SOURCES.filter(({ topics }) => topics.includes(topic)).length;

/** Topics with sources, plus, while drafting, the empty ones still to be catalogued. */
const TOPICS = CONTENT.evidenceTopics.filter((topic) => SHOW_PENDING_CONTENT || countFor(topic) > 0);

/** Evidence Library: the sources behind the ideas, filed by topic. */
export function EvidenceLibrary() {
  const [topic, setTopic] = useState<string | null>(null);
  const sources = topic
    ? SOURCES.filter(({ topics }) => topics.includes(topic))
    : SOURCES;

  return (
    <section id={sectionId('knowledge', 'evidence')} className="anchor sec">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="label">Evidence library</p>
            <h2 className="d2">Evidence, context and responsible application</h2>
          </div>
          <p>
            We distinguish established findings from emerging research, assess the quality and
            relevance of the evidence, and make uncertainty visible. Associations, mechanisms and
            demonstrated outcomes are not interchangeable.
          </p>
        </div>
        <div className="mb-7 flex flex-wrap gap-2" role="group" aria-label="Filter sources by topic">
          <TopicButton
            name="All topics"
            count={SOURCES.length}
            on={topic === null}
            onClick={() => setTopic(null)}
          />
          {TOPICS.map((name) => (
            <TopicButton
              key={name}
              name={name}
              count={countFor(name)}
              on={topic === name}
              onClick={() => setTopic(name)}
            />
          ))}
        </div>
        <div aria-live="polite">
          {sources.length > 0 ? (
            <ol className="border-t border-line [counter-reset:source]">
              {sources.map(({ text, topics, url }) => (
                <li
                  key={text}
                  className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-4 border-b border-line py-5.5 [counter-increment:source] before:row-[1/span_2] before:font-display before:font-medium before:text-forest before:content-[counter(source,decimal-leading-zero)]"
                >
                  <p className="m-0 text-[.95rem] text-ink-2">{text}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {topics.map((name) => (
                        <span
                          key={name}
                          className="rounded-full bg-paper px-2.5 py-1 text-[.75rem] text-ink-2"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                    <a className="ul text-[.9rem]" href={url} target="_blank" rel="noopener">
                      View source ↗
                    </a>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <ContentToCome
              title={`Sources for “${topic}” are being catalogued.`}
              owner="content creator"
            />
          )}
        </div>
      </div>
    </section>
  );
}

interface TopicButtonProps {
  name: string;
  count: number;
  on: boolean;
  onClick: () => void;
}

function TopicButton({ name, count, on, onClick }: TopicButtonProps) {
  return (
    <button
      className={cx(
        'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-left text-[.9rem] transition-[background,border-color,color] duration-250',
        on ? 'border-ink bg-ink text-white' : 'border-line text-ink-2 hover:border-ink',
      )}
      aria-pressed={on}
      onClick={onClick}
    >
      {name}{' '}
      <span
        className={cx(
          'inline-grid h-5.5 min-w-5.5 place-items-center rounded-full px-1.5 text-[.74rem]',
          on ? 'bg-lime text-ink' : 'bg-paper text-muted',
        )}
      >
        {count}
      </span>
    </button>
  );
}
