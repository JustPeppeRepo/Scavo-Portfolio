/**
 * Dashboard admin `/admin`
 *
 * Componenti: AdminStorageUsage, AdminGoogleReviews, AdminSignOutButton,
 *   AdminCategoryManager, AdminUploadZone, AdminPhotoTable
 * Data: requirePrisma().portfolioPhoto, getAllCategories
 * API usate dai child: /api/admin/* (presign, register-photo, category-cover)
 * Actions: categories, photos, storage, reviews
 * Auth: layout + proxy (sessione obbligatoria); dynamic force-dynamic
 */
import { AdminCategoryManager } from "@/components/admin/admin-category-manager";
import { AdminGoogleReviews } from "@/components/admin/admin-google-reviews";
import { AdminPhotoTable } from "@/components/admin/admin-photo-table";
import { AdminUploadZone } from "@/components/admin/admin-upload-zone";
import { AdminSignOutButton } from "@/components/admin/admin-sign-out-button";
import { AdminStorageUsage } from "@/components/admin/admin-storage-usage";
import { getAllCategories } from "@/lib/data/categories";
import { requirePrisma } from "@/lib/storage/prisma";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function AdminDashboardPage() {
  const [photos, categories] = await Promise.all([
    requirePrisma().portfolioPhoto.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        foto_web: true,
        foto_hd: true,
        categoryId: true,
        category: { select: { name: true } },
      },
    }),
    getAllCategories(),
  ]);

  const mappedPhotos = photos.map((p) => ({
    id: p.id,
    categoryId: p.categoryId,
    foto_web: p.foto_web,
    foto_hd: p.foto_hd,
    categoria: p.category.name,
  }));

  const defaultCategoryId = categories[0]?.id ?? null;

  return (
    <div className="flex flex-1 flex-col gap-8 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <AdminStorageUsage />
          <AdminGoogleReviews />
        </div>
        <AdminSignOutButton />
      </div>
      <AdminCategoryManager categories={categories} />
      <AdminUploadZone
        categories={categories}
        defaultCategoryId={defaultCategoryId}
      />
      <AdminPhotoTable photos={mappedPhotos} categories={categories} />
    </div>
  );
}
