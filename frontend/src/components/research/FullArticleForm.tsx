import { useEffect, useRef, useState, type FormEvent } from 'react';
import { NOT_SENT, send, SendError } from '../../lib/api';
import { fieldError } from '../../lib/fieldError';
import { cx } from '../../lib/classes';
import { SendButton } from '../shared/SendButton';

const TITLE =
  'mb-2 font-display text-[clamp(1.4rem,2.6vw,1.75rem)] font-medium tracking-[-.03em]';
const TEXT = 'text-[1.05rem] leading-[1.7] text-ink-2';

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name', required: true },
  { name: 'company', label: 'Company', type: 'text', autoComplete: 'organization', required: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'mobile', label: 'Mobile (optional)', type: 'tel', autoComplete: 'tel', required: false },
];

/** Who is asking for the full article. What is sent is kept in the database's `article_requests`. */
export function FullArticleForm({ title }: { title: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [notSent, setNotSent] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // The button that opened the form is gone, and so is the form once it is sent.
  useEffect(() => {
    boxRef.current?.scrollIntoView({ block: sent ? 'nearest' : 'start' });
    if (sent) boxRef.current?.focus({ preventScroll: true });
    else formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [sent]);

  /** Marks what is wrong and goes to the first of it. Returns whether there was anything. */
  const showErrors = (found: Record<string, string>) => {
    setErrors(found);
    const firstInvalid = FIELDS.find(({ name }) => found[name]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name=${firstInvalid.name}]`)?.focus();
    }
    return firstInvalid !== undefined;
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const nextErrors = Object.fromEntries(
      FIELDS.filter(({ required }) => required).map(({ name, type }) => [
        name,
        fieldError(String(values[name]), type === 'email'),
      ]),
    );
    setNotSent(false);
    if (showErrors(nextErrors)) return;
    setSending(true);
    try {
      await send('article-requests', { ...values, article: title });
      setSent(true);
    } catch (error) {
      if (!(error instanceof SendError && showErrors(error.fields))) setNotSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-9 scroll-m-5 rounded-card bg-paper p-[clamp(22px,4vw,36px)] outline-none" ref={boxRef} tabIndex={-1}>
      {sent ? (
        <>
          <h3 className={TITLE}>Thank you for your interest.</h3>
          <p className={cx(TEXT, 'mb-0')}>Your request for the full article has been received.</p>
        </>
      ) : (
        <form noValidate onSubmit={submit} ref={formRef}>
          <h3 className={TITLE}>Read the full article</h3>
          <p className={cx(TEXT, 'mb-6')}>{`Share your details to request the full version of “${title}”.`}</p>
          <div className="grid grid-cols-2 gap-4.5 max-[601px]:grid-cols-1">
            {FIELDS.map(({ name, label, type, autoComplete, required }) => (
              <div className="grid min-w-0 content-start gap-1.5" key={name}>
                <label htmlFor={`article-${name}`} className="text-[.88rem] font-medium">
                  {label} {required && <span className="text-forest">*</span>}
                </label>
                <input
                  className="inp"
                  id={`article-${name}`}
                  name={name}
                  type={type}
                  autoComplete={autoComplete}
                  required={required}
                  aria-invalid={errors[name] ? true : undefined}
                  aria-describedby={required ? `article-${name}-error` : undefined}
                  onChange={() => setErrors((current) => ({ ...current, [name]: '' }))}
                />
                {required && (
                  <span className="err" id={`article-${name}-error`}>
                    {errors[name]}
                  </span>
                )}
              </div>
            ))}
          </div>
          <SendButton className="btn-dark mt-6.5" sending={sending}>
            Request the full article
          </SendButton>
          <p className="err mt-4 mb-0" role="alert">
            {notSent && NOT_SENT}
          </p>
        </form>
      )}
    </div>
  );
}
