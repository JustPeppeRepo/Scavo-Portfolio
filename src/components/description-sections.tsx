import { FormattedDescription } from "@/components/formatted-description";
import {
  TITOLETTO_CLASS,
  type DescriptionSection,
} from "@/lib/rich-text";

const STRIP_BACKGROUNDS = [
  "bg-[color-mix(in_srgb,var(--theme-accent)_18%,var(--theme-card))]",
  "bg-[color-mix(in_srgb,var(--theme-muted)_14%,var(--theme-card))]",
  "bg-[color-mix(in_srgb,var(--theme-surface)_85%,var(--theme-accent))]",
  "bg-[color-mix(in_srgb,var(--theme-accent)_10%,var(--theme-surface))]",
] as const;

const bodyClass =
  "whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base";

type DescriptionLeadProps = {
  section: DescriptionSection;
  className?: string;
};

export function DescriptionLead({ section, className }: DescriptionLeadProps) {
  if (!section.title && !section.body) return null;

  return (
    <div className={className}>
      {section.title ? (
        <p className={TITOLETTO_CLASS}>{section.title}</p>
      ) : null}
      {section.body ? (
        <p className={section.title ? `mt-3 ${bodyClass}` : bodyClass}>
          <FormattedDescription text={section.body} />
        </p>
      ) : null}
    </div>
  );
}

type DescriptionFlexStripProps = {
  sections: DescriptionSection[];
};

export function DescriptionFlexStrip({ sections }: DescriptionFlexStripProps) {
  if (sections.length === 0) return null;

  return (
    <div className="relative left-1/2 w-screen max-w-[100vw] -translate-x-1/2">
      <div className="flex flex-col md:flex-row">
        {sections.map((section, index) => (
          <div
            key={`${section.title ?? "section"}-${index}`}
            className={`flex-1 px-5 py-10 sm:px-8 md:px-10 md:py-14 ${STRIP_BACKGROUNDS[index % STRIP_BACKGROUNDS.length]}`}
          >
            {section.title ? (
              <p className={TITOLETTO_CLASS}>{section.title}</p>
            ) : null}
            {section.body ? (
              <p className={section.title ? `mt-3 ${bodyClass}` : bodyClass}>
                <FormattedDescription text={section.body} />
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
