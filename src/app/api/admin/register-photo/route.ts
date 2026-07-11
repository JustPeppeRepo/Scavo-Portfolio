import { NextResponse } from "next/server";
import { persistPortfolioPhotoFromBuffer } from "@/lib/admin/persist-uploads";
import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_BYTES = 50 * 1024 * 1024;

const ALLOWED_INPUT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
  "image/pjpeg",
]);

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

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

  if (file.size === 0) {
    return NextResponse.json({ error: "File vuoto." }, { status: 400 });
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "File troppo grande (max 50 MB)." },
      { status: 400 }
    );
  }

  const inputType = (file.type || "image/jpeg").toLowerCase();
  if (!ALLOWED_INPUT_TYPES.has(inputType)) {
    return NextResponse.json(
      { error: "Formato non supportato. Usa JPEG, PNG o WebP." },
      { status: 400 }
    );
  }

  const categoryId = Number(formData.get("categoryId"));
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return NextResponse.json({ error: "categoryId non valido." }, { status: 400 });
  }

  let inputBuffer: Buffer;
  try {
    inputBuffer = Buffer.from(await file.arrayBuffer());
  } catch {
    return NextResponse.json({ error: "Impossibile leggere il file." }, { status: 400 });
  }

  const result = await persistPortfolioPhotoFromBuffer({
    inputBuffer,
    filename: file.name,
    categoryId,
  });

  if ("error" in result) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result);
}
