export const TITOLETTO_INLINE_CLASS =
  "uppercase tracking-[0.2em] sm:tracking-[0.25em]";

export function isAllCapsWord(token: string): boolean {
  const letters = token.replace(/[^\p{L}]/gu, "");
  if (letters.length < 2) return false;
  return letters === letters.toUpperCase();
}

export function tokenizePreserveWhitespace(text: string): string[] {
  return text.match(/\s+|[^\s]+/g) ?? [];
}
