import { Fragment } from "react";
import {
  isAllCapsWord,
  TITOLETTO_INLINE_CLASS,
  tokenizePreserveWhitespace,
} from "@/lib/rich-text";

type FormattedDescriptionProps = {
  text: string;
  className?: string;
};

export function FormattedDescription({
  text,
  className,
}: FormattedDescriptionProps) {
  const tokens = tokenizePreserveWhitespace(text);

  return (
    <span className={className}>
      {tokens.map((token, index) => {
        if (/^\s+$/.test(token)) {
          return <Fragment key={index}>{token}</Fragment>;
        }

        if (isAllCapsWord(token)) {
          return (
            <span key={index} className={TITOLETTO_INLINE_CLASS}>
              {token}
            </span>
          );
        }

        return <Fragment key={index}>{token}</Fragment>;
      })}
    </span>
  );
}
