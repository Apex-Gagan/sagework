const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** What is wrong with a required form field, or an empty string when nothing is. */
export function fieldError(rawValue: string, isEmail: boolean): string {
  const value = rawValue.trim();
  if (!value) return 'Please complete this field.';
  if (isEmail && !EMAIL_PATTERN.test(value)) return 'Please enter a valid email address.';
  return '';
}
