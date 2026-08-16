/**
 * Sanitizes free text (personalization, notes, custom requests) before it is
 * stored or rendered. We only ever render these as text nodes, but strip
 * control characters and angle brackets anyway (defence in depth), collapse
 * whitespace, and cap length.
 */
const CONTROL_CHARS = new RegExp("[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]", "g");

export function sanitizeText(input: string, maxLength = 500): string {
  return input
    .replace(CONTROL_CHARS, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}
