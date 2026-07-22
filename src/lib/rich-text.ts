export const TITOLETTO_CLASS =
  "text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]";

export const TITOLETTO_INLINE_CLASS = TITOLETTO_CLASS;

export type DescriptionSection = {
  title: string | null;
  body: string;
};

export function isAllCapsWord(token: string): boolean {
  const letters = token.replace(/[^\p{L}]/gu, "");
  if (letters.length < 2) return false;
  return letters === letters.toUpperCase();
}

export function tokenizePreserveWhitespace(text: string): string[] {
  return text.match(/\s+|[^\s]+/g) ?? [];
}

function isWhitespaceToken(token: string): boolean {
  return /^\s+$/.test(token);
}

/** Linea in cui ogni parola con lettere è interamente maiuscola. */
export function isAllCapsLine(line: string): boolean {
  const tokens = tokenizePreserveWhitespace(line.trim()).filter(
    (token) => !isWhitespaceToken(token),
  );
  if (tokens.length === 0) return false;
  return tokens.every(isAllCapsWord);
}

/**
 * Divide `pageDescription` in sezioni: ogni riga tutta in MAIUSCOLO
 * apre un nuovo blocco (titoletto + testo fino al prossimo titoletto).
 */
export function splitDescriptionSections(text: string): DescriptionSection[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const lines = trimmed.split(/\r?\n/);
  const sections: DescriptionSection[] = [];
  let current: DescriptionSection = { title: null, body: "" };

  const flush = () => {
    const title = current.title?.trim() || null;
    const body = current.body.replace(/^\n+|\n+$/g, "").trim();
    if (title || body) {
      sections.push({ title, body });
    }
    current = { title: null, body: "" };
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      if (current.body.trim()) {
        current.body += "\n\n";
      }
      continue;
    }

    if (isAllCapsLine(trimmedLine)) {
      if (current.title || current.body.trim()) {
        flush();
      }
      current.title = trimmedLine.replace(/\s+/g, " ");
      continue;
    }

    if (current.body.trim()) {
      const needsParagraphBreak = current.body.endsWith("\n\n");
      current.body = needsParagraphBreak
        ? `${current.body}${trimmedLine}`
        : `${current.body.replace(/\n+$/, "")}\n${trimmedLine}`;
    } else {
      current.body = trimmedLine;
    }
  }

  flush();
  return sections;
}
