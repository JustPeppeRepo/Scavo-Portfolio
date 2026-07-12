import { NextResponse } from "next/server";
import { z } from "zod";
import { validateImageUpload } from "@/lib/admin/upload-validation";
import { buildCoverSourcePathname } from "@/lib/storage/photos";
import { createPresignedPutUrl } from "@/lib/r2";
import { requireStorageEnv } from "@/lib/env";
import { getAuth } from "@/lib/auth";
import { requirePrisma } from "@/lib/prisma";

export const runtime = "nodejs";

const presignSchema = z.object({
  filename: z.string().trim().min(1).max(255),
  contentType: z.string().trim().min(1),
  fileSize: z.number().int().positive(),
  categoryId: z.number().int().positive(),
});

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON non valido." }, { status: 400 });
  }

  const parsed = presignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dati non validi." }, { status: 400 });
  }

  const { filename, contentType, fileSize, categoryId } = parsed.data;

  const validation = validateImageUpload({
    size: fileSize,
    type: contentType,
    name: filename,
  });
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    requireStorageEnv();
  } catch {
    return NextResponse.json(
      { error: "Configurazione storage mancante." },
      { status: 503 }
    );
  }

  const category = await requirePrisma().portfolioCategory.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
  if (!category) {
    return NextResponse.json({ error: "Categoria non valida." }, { status: 400 });
  }

  const uploadId = crypto.randomUUID();
  const sourceKey = buildCoverSourcePathname(categoryId, uploadId, filename);

  let putUrl: string;
  try {
    putUrl = await createPresignedPutUrl(sourceKey, validation.contentType);
  } catch (error) {
    console.error("[presign-category-cover]", error);
    return NextResponse.json(
      { error: "Impossibile generare URL di upload." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    uploadId,
    sourceKey,
    putUrl,
    contentType: validation.contentType,
  });
}
