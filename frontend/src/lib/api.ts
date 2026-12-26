/**
 * Sends a form to Django, which keeps it in the database. Rejects if it could not be kept.
 *
 * The API itself asks for a secret token, which must never be in this code: whatever a browser
 * loads, anyone can read. Django adds it on the server (backend/api/access.py).
 */
export async function send(form: 'enquiries' | 'article-requests', values: object) {
  const response = await fetch(`/forms/${form}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
  if (response.ok) return;
  throw new SendError(response.status === 400 ? (await response.json()).errors : {});
}

/** Why a form was not kept. Without field errors, the fault was not the visitor's. */
export class SendError extends Error {
  fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super('The form was not saved');
    this.fields = fields;
  }
}

/** Shown when sending fails for a reason the visitor cannot correct. */
export const NOT_SENT =
  'Sorry, this could not be sent. Please try again, or write to connect@sagework.in.';
