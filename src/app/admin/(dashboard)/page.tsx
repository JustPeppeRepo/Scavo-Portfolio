import { AdminPhotoTable } from "@/components/admin/admin-photo-table";
import { AdminUploadZone } from "@/components/admin/admin-upload-zone";
import { AdminSignOutButton } from "@/components/admin/admin-sign-out-button";
import { requirePrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const photos = await requirePrisma().portfolioPhoto.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, foto_web: true, foto_hd: true, categoria: true },
  });

  const defaultCategoria = photos[0]?.categoria ?? "Ritratti";

  return (
    <div className="flex flex-1 flex-col gap-8 pb-10">
      <div className="flex justify-end">
        <AdminSignOutButton />
      </div>
      <AdminUploadZone defaultCategoria={defaultCategoria} />
      <AdminPhotoTable photos={photos} />
    </div>
  );
}
