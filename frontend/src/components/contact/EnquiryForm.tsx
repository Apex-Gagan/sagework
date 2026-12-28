import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { SHOW_PENDING_CONTENT } from '../../config/launch';
import { CONTENT } from '../../data/content';
import { NOT_SENT, send, SendError } from '../../lib/api';
import { SendButton } from '../shared/SendButton';
import { fieldError } from '../../lib/fieldError';
import { useNavigation } from '../../routing/NavigationContext';
import { Link } from '../navigation/Link';
import { cx } from '../../lib/classes';

/** The fields, by the names the database gives them. */
const EMPTY = {
  name: '',
  email: '',
  organisation: '',
  role: '',
  country: '',
  enquiry_type: '',
  message: '',
};
type Field = keyof typeof EMPTY | 'consent';
type TextField = keyof typeof EMPTY;

const REQUIRED: TextField[] = ['name', 'email', 'enquiry_type', 'message'];

/** Business enquiries name a service, so "Discuss …" links elsewhere can preselect one. */
const BUSINESS_TYPES = CONTENT.services.map(({ name }) => name);
const OTHER_TYPES = ['Research', 'Collaboration', 'Speaking', 'Media', 'General enquiry'];

interface FieldRowProps {
  field: Field;
  label: string;
  required?: boolean;
  help?: string;
  error?: string;
  full?: boolean;
  children: ReactNode;
}

function FieldRow({ field, label, required, help, error, full, children }: FieldRowProps) {
  return (
    <div className={cx('grid min-w-0 content-start gap-1.5', full && 'col-span-full')}>
      <label htmlFor={`f-${field}`} className="text-[.88rem] font-medium">
        {required ? `${label} ` : label}
        {required && <span className="text-forest">*</span>}
      </label>
      {children}
      {help && (
        <span className="text-[.8rem] text-muted" id={`h-${field}`}>
          {help}
        </span>
      )}
      {required && (
        <span className="err" id={`e-${field}`}>
          {error}
        </span>
      )}
    </div>
  );
}

/** The enquiry form. What is sent is kept in the database's `enquiries`. */
export function EnquiryForm() {
  const { view, visit, takeIntent } = useNavigation();
  const [values, setValues] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [notSent, setNotSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const hasSent = useRef(false);

  // "Discuss …" links elsewhere on the site preselect the enquiry type.
  useEffect(() => {
    if (view !== 'contact') return;
    const enquiry = takeIntent('enquiry');
    if (enquiry) setValues((current) => ({ ...current, enquiry_type: enquiry }));
  }, [view, visit, takeIntent]);

  const focusField = (field: Field) =>
    formRef.current?.querySelector<HTMLElement>(`#f-${field}`)?.focus();

  useLayoutEffect(() => {
    if (sent) {
      hasSent.current = true;
      successRef.current?.focus();
    } else if (hasSent.current) {
      focusField('name');
    }
  }, [sent]);

  const change = (field: TextField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  /** Marks what is wrong and goes to the first of it. Returns whether there was anything. */
  const showErrors = (found: Partial<Record<Field, string>>) => {
    setErrors(found);
    const firstInvalid = ([...REQUIRED, 'consent'] as Field[]).find((field) => found[field]);
    if (firstInvalid) focusField(firstInvalid);
    return firstInvalid !== undefined;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const nextErrors: Partial<Record<Field, string>> = Object.fromEntries(
      REQUIRED.map((field) => [field, fieldError(values[field], field === 'email')]),
    );
    nextErrors.consent = consent ? '' : 'Please confirm you have read the Privacy Notice.';
    setNotSent(false);
    if (showErrors(nextErrors)) return;
    setSending(true);
    try {
      await send('enquiries', { ...values, consent });
      setSent(true);
    } catch (error) {
      if (!(error instanceof SendError && showErrors(error.fields))) setNotSent(true);
    } finally {
      setSending(false);
    }
  };

  const startAgain = () => {
    setValues(EMPTY);
    setConsent(false);
    setSent(false);
  };

  const control = (field: TextField) => ({
    className: 'inp',
    id: `f-${field}`,
    value: values[field],
    'aria-invalid': errors[field] ? true : undefined,
    onChange: (event: { target: { value: string } }) => change(field, event.target.value),
  });

  const input = (field: TextField, props: InputHTMLAttributes<HTMLInputElement>) => (
    <input {...control(field)} {...props} />
  );

  const privacyNotice = SHOW_PENDING_CONTENT ? (
    <Link to="privacy" className="ul">
      Privacy Notice
    </Link>
  ) : (
    'Privacy Notice'
  );

  return (
    <>
      <form id="enq" noValidate hidden={sent} onSubmit={submit} ref={formRef}>
        <h2 className="d3">Tell us what you have in mind</h2>
        <p className="text-muted text-[.86rem]">
          {
            'Tell us what you are working on, whom it is for and what you want to achieve. If you are unsure which service fits, choose General enquiry. Fields marked '
          }
          <span className="text-forest">*</span> are required.
        </p>
        <div className="mt-5.5 grid grid-cols-2 gap-4.5 max-[601px]:grid-cols-1">
          <FieldRow field="name" label="Full name" required error={errors.name}>
            {input('name', { autoComplete: 'name', 'aria-describedby': 'e-name' })}
          </FieldRow>
          <FieldRow
            field="email"
            label="Email address"
            required
            help="Use the address where you would like us to reply."
            error={errors.email}
          >
            {input('email', {
              type: 'email',
              autoComplete: 'email',
              'aria-describedby': 'h-email e-email',
            })}
          </FieldRow>
          <FieldRow field="organisation" label="Organisation">
            {input('organisation', { autoComplete: 'organization' })}
          </FieldRow>
          <FieldRow field="role" label="Role">
            {input('role', { autoComplete: 'organization-title' })}
          </FieldRow>
          <FieldRow field="country" label="Country or region">
            {input('country', { autoComplete: 'country-name' })}
          </FieldRow>
          <FieldRow field="enquiry_type" label="Enquiry type" required error={errors.enquiry_type}>
            <select {...control('enquiry_type')} aria-describedby="e-enquiry_type">
              <option value="">Select one option</option>
              <optgroup label="Business enquiry">
                {BUSINESS_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </optgroup>
              {OTHER_TYPES.map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </FieldRow>
          <FieldRow
            field="message"
            label="Your message"
            required
            full
            help="Please share project information only. Avoid including medical records or confidential personal information."
            error={errors.message}
          >
            <textarea
              {...control('message')}
              aria-describedby="h-message e-message"
              placeholder="What are you working on, who is it for and what would you like to achieve? Include timing if relevant."
            />
          </FieldRow>
          <div className="col-span-full grid min-w-0 content-start gap-1.5">
            <label
              className="flex cursor-pointer items-start gap-3 text-[.9rem] leading-normal text-ink-2"
              htmlFor="f-consent"
            >
              <input
                type="checkbox"
                className="mt-0.5 size-5 flex-none cursor-pointer accent-forest aria-invalid:outline-2 aria-invalid:outline-offset-2 aria-invalid:outline-[#A3392A]"
                id="f-consent"
                checked={consent}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby="e-consent"
                onChange={(event) => {
                  setConsent(event.target.checked);
                  setErrors((current) => ({ ...current, consent: '' }));
                }}
              />
              <span>
                {
                  'I agree to Sagework using these details to respond to my enquiry, as described in the '
                }
                {privacyNotice}. <span className="text-forest">*</span>
              </span>
            </label>
            <span className="err" id="e-consent">
              {errors.consent}
            </span>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="m-0 max-w-[40ch] text-[.82rem] text-muted">
            For information about how your enquiry and contact details are handled, please read our{' '}
            {privacyNotice}.
          </p>
          <SendButton className="btn-dark" sending={sending}>
            Send enquiry <span className="arr">→</span>
          </SendButton>
        </div>
        <p className="err" role="alert">
          {notSent && NOT_SENT}
        </p>
      </form>
      <div id="success" hidden={!sent} tabIndex={-1} ref={successRef}>
        <div className="mb-5.5 grid size-13.5 place-items-center rounded-full bg-lime">
          <svg width="24" height="24" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 8.5l2.5 2.5L12 5.5" fill="none" stroke="#fff" strokeWidth="1.8" />
          </svg>
        </div>
        <h2 className="d3">Thank you for contacting Sagework.</h2>
        <p>Your enquiry has been received. We will review your message and respond by email.</p>
        <button className="btn btn-line" id="again" onClick={startAgain}>
          Send another enquiry
        </button>
      </div>
    </>
  );
}
