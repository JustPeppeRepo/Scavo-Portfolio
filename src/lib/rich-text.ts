export const TITOLETTO_CLASS =
  "text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]";

export const TITOLETTO_INLINE_CLASS = TITOLETTO_CLASS;

export function isAllCapsWord(token: string): boolean {
  const letters = token.replace(/[^\p{L}]/gu, "");
  if (letters.length < 2) return false;
  return letters === letters.toUpperCase();
}

export function tokenizePreserveWhitespace(text: string): string[] {
  return text.match(/\s+|[^\s]+/g) ?? [];
}
