export const TITOLETTO_INLINE_CLASS = "font-display";

export function isAllCapsWord(token: string): boolean {
  const letters = token.replace(/[^\p{L}]/gu, "");
  if (letters.length < 2) return false;
  return letters === letters.toUpperCase();
}

export function tokenizePreserveWhitespace(text: string): string[] {
  return text.match(/\s+|[^\s]+/g) ?? [];
}
