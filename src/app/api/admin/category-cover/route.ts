import { NextResponse } from "next/server";
import { z } from "zod";
import { persistCategoryCover } from "@/lib/admin/persist-uploads";
import { getAuth } from "@/lib/auth";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({
  hdUrl: z.string().url(),
  categoryId: z.coerce.number().int().positive(),
  uploadId: z.string().uuid(),
  uploadToken: z.string().min(1),
});

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Body non valido." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dati copertina non validi." }, { status: 400 });
  }

  const result = await persistCategoryCover({
    ...parsed.data,
    userId: session.user.id,
  });

  if ("error" in result) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result);
}
