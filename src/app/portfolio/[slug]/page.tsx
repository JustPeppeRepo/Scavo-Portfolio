/**
 * Dettaglio categoria `/portfolio/[slug]`
 *
 * Componenti: CategoryDetail (SiteNav, SafeImage, DescriptionSections), Footer
 * Data: getCategoryBySlug, getCategorySlugsWithPhotos, categoryMetaDescription
 * SEO: generateStaticParams, generateMetadata (OG cover categoria)
 * API Next: notFound() se slug assente
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryDetail } from "@/components/servizi/category-detail";
import { Footer } from "@/components/layout/footer";
import {
  categoryMetaDescription,
  getCategoryBySlug,
  getCategorySlugsWithPhotos,
} from "@/lib/data/categories";
import { createPageMetadata } from "@/lib/data/metadata";

export const revalidate = 60;

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getCategorySlugsWithPhotos();
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return createPageMetadata({
      title: "Categoria non trovata",
      noIndex: true,
    });
  }

  return createPageMetadata({
    title: category.name,
    description: categoryMetaDescription(
      category.pageDescription,
      category.description,
      category.name
    ),
    path: `/portfolio/${category.slug}`,
    ogImageUrl: category.coverUrl ?? undefined,
    ogImageAlt: `${category.name} — Simona Scavo`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) notFound();

  return (
    <main id="main-content">
      <CategoryDetail category={category} />
      <Footer />
    </main>
  );
}
