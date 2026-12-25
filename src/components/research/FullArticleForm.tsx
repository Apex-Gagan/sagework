import { useEffect, useRef, useState, type FormEvent } from 'react';
import { fieldError } from '../../lib/fieldError';

const FIELDS = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name', required: true },
  { name: 'company', label: 'Company', type: 'text', autoComplete: 'organization', required: true },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true },
  { name: 'mobile', label: 'Mobile (optional)', type: 'tel', autoComplete: 'tel', required: false },
];

/**
 * Who is asking for the full article. Frontend only for now: it validates and shows the
 * confirmation, but nothing is sent anywhere until a submission service is connected in `submit`.
 */
export function FullArticleForm({ title }: { title: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // The button that opened the form is gone, and so is the form once it is sent.
  useEffect(() => {
    boxRef.current?.scrollIntoView({ block: sent ? 'nearest' : 'start' });
    if (sent) boxRef.current?.focus({ preventScroll: true });
    else formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [sent]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const nextErrors = Object.fromEntries(
      FIELDS.filter(({ required }) => required).map(({ name, type }) => [
        name,
        fieldError(String(values.get(name)), type === 'email'),
      ]),
    );
    setErrors(nextErrors);
    const firstInvalid = FIELDS.find(({ name }) => nextErrors[name]);
    if (firstInvalid)
      event.currentTarget.querySelector<HTMLElement>(`[name=${firstInvalid.name}]`)?.focus();
    // Connect the submission service here. Until then the details stay in the browser.
    else setSent(true);
  };

  return (
    <div className="reader-form" ref={boxRef} tabIndex={-1}>
      {sent ? (
        <>
          <h3>Thank you for your interest.</h3>
          <p>Your request for the full article has been received.</p>
        </>
      ) : (
        <form noValidate onSubmit={submit} ref={formRef}>
          <h3>Read the full article</h3>
          <p>{`Share your details to request the full version of “${title}”.`}</p>
          <div className="fg">
            {FIELDS.map(({ name, label, type, autoComplete, required }) => (
              <div className="fw" key={name}>
                <label htmlFor={`article-${name}`}>
                  {label} {required && <span className="req">*</span>}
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
          <button type="submit" className="btn btn-dark">
            Request the full article
          </button>
        </form>
      )}
    </div>
  );
}
