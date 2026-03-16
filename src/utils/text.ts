/**
 * Strips HTML tags from a string and trims whitespace.
 */
export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}
