import { NextResponse } from "next/server";
import { z } from "zod";
import {
  persistCategoryCoverFromBuffer,
  persistCategoryCoverFromSourceKey,
} from "@/lib/admin/persist-uploads";
import { validateImageUpload } from "@/lib/admin/upload-validation";
import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const maxDuration = 60;

const presignedCompleteSchema = z.object({
  uploadId: z.string().uuid(),
  sourceKey: z.string().trim().min(1),
  filename: z.string().trim().min(1).max(255),
  categoryId: z.coerce.number().int().positive(),
});

async function requireAdminSession(request: Request) {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });
  if (!session?.user?.id) return null;
  return session;
}

async function handleMultipart(request: Request): Promise<NextResponse> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Body multipart non valido." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Campo file mancante." }, { status: 400 });
  }

  const validation = validateImageUpload({
    size: file.size,
    type: file.type,
    name: file.name,
  });
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const categoryId = Number(formData.get("categoryId"));
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json(
      { error: "categoryId non valido." },
      { status: 400 }
    );
  }

  let inputBuffer: Buffer;
  try {
    inputBuffer = Buffer.from(await file.arrayBuffer());
  } catch {
    return NextResponse.json({ error: "Impossibile leggere il file." }, { status: 400 });
  }

  const result = await persistCategoryCoverFromBuffer({
    inputBuffer,
    categoryId,
  });

  if ("error" in result) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result);
}

async function handlePresignedComplete(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON non valido." }, { status: 400 });
  }

  const parsed = presignedCompleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dati non validi." }, { status: 400 });
  }

  const result = await persistCategoryCoverFromSourceKey(parsed.data);

  if ("error" in result) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result);
}

export async function POST(request: Request): Promise<NextResponse> {
  const session = await requireAdminSession(request);
  if (!session) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    return handlePresignedComplete(request);
  }

  return handleMultipart(request);
}
