import Link from "next/link";
import { SafeImage } from "@/components/SafeImage";
import { FormattedDescription } from "@/components/formatted-description";
import { SiteNav } from "@/components/site-nav";
import {
  splitPageDescription,
  type CategoryDetailRecord,
} from "@/lib/categories";

const sectionPadding = "px-5 py-8 sm:px-8 md:px-12 md:py-10";
const PREVIEW_COUNT = 6;

type CategoryDetailProps = {
  category: CategoryDetailRecord;
};

export function CategoryDetail({ category }: CategoryDetailProps) {
  const paragraphs = splitPageDescription(category.pageDescription);
  const previewPhotos = category.photos.slice(0, PREVIEW_COUNT);
  const galleryHref = `/portfolio?categoria=${encodeURIComponent(category.name)}`;
  const photoLabel =
    category.photoCount === 1
      ? "1 fotografia"
      : `${category.photoCount} fotografie`;

  return (
    <>
      <header className={`relative ${sectionPadding}`}>
        <SiteNav />

        <div className="mt-12 grid items-end gap-8 md:mt-16 md:grid-cols-12 md:gap-10">
          <div className="w-full md:col-span-5 lg:col-span-4 xl:max-w-[420px]">
            {category.coverUrl ? (
              <div className="relative aspect-[4/5] overflow-hidden md:aspect-[5/6]">
                <SafeImage
                  src={category.coverUrl}
                  alt={`${category.name} — Simona Scavo`}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 42vw, 33vw"
                  className="object-cover"
                />
              </div>
            ) : null}
          </div>

          <div className="md:col-span-5 md:col-start-7 md:pb-4 lg:col-span-4 lg:col-start-8">
            <p className="text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
              Portfolio
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.75rem,12vw,6rem)] leading-[0.95] tracking-tight">
              {category.name}
            </h1>
            {category.description ? (
              <p className="mt-4 max-w-md whitespace-pre-line text-sm leading-relaxed text-muted sm:text-base">
                {category.description}
              </p>
            ) : null}
            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-muted">
              {photoLabel}
            </p>
          </div>
        </div>
      </header>

      {paragraphs.length > 0 ? (
        <section className="border-t border-border px-5 py-16 sm:px-8 md:px-12 md:py-24">
          <div className="mx-auto max-w-2xl space-y-6 text-sm leading-relaxed text-muted sm:text-base md:text-lg">
            {paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="whitespace-pre-line"
              >
                <FormattedDescription text={paragraph} />
              </p>
            ))}
          </div>
        </section>
      ) : null}

      {previewPhotos.length > 0 ? (
        <section className="px-5 pb-16 sm:px-8 md:px-12 md:pb-24">
          <p className="mb-8 text-xs uppercase tracking-[0.25em] text-muted sm:tracking-[0.3em]">
            Anteprima
          </p>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 md:gap-6">
            {previewPhotos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative aspect-[3/4] overflow-hidden bg-surface"
              >
                <SafeImage
                  src={photo.foto_web}
                  alt={`${category.name} — anteprima ${index + 1}`}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="border-t border-border px-5 py-12 sm:px-8 md:px-12 md:py-16">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/portfolio"
            className="text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:tracking-[0.3em]"
          >
            ← Portfolio
          </Link>
          <Link
            href={galleryHref}
            className="inline-block w-fit border-b border-accent pb-1 text-xs uppercase tracking-[0.25em] text-muted transition-colors hover:text-accent sm:tracking-[0.3em]"
          >
            Vedi tutte le foto →
          </Link>
        </div>
      </section>
    </>
  );
}
