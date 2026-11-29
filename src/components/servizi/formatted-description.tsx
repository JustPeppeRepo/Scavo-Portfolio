import { Fragment } from "react";
import {
  isAllCapsWord,
  TITOLETTO_INLINE_CLASS,
  tokenizePreserveWhitespace,
} from "@/lib/data/rich-text";

type FormattedDescriptionProps = {
  text: string;
  className?: string;
};

function isWhitespace(token: string): boolean {
  return /^\s+$/.test(token);
}

export function FormattedDescription({
  text,
  className,
}: FormattedDescriptionProps) {
  const tokens = tokenizePreserveWhitespace(text);
  const nodes: React.ReactNode[] = [];
  let index = 0;

  while (index < tokens.length) {
    const token = tokens[index];

    if (isAllCapsWord(token)) {
      let run = token;
      index++;

      while (index < tokens.length) {
        if (!isWhitespace(tokens[index])) break;

        const space = tokens[index];
        const nextToken = tokens[index + 1];
        if (nextToken !== undefined && isAllCapsWord(nextToken)) {
          run += space + nextToken;
          index += 2;
        } else {
          break;
        }
      }

      nodes.push(
        <span key={`titoletto-${nodes.length}`} className={TITOLETTO_INLINE_CLASS}>
          {run}
        </span>
      );
      continue;
    }

    nodes.push(<Fragment key={index}>{token}</Fragment>);
    index++;
  }

  return <span className={className}>{nodes}</span>;
}
