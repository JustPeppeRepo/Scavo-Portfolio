import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { buildHdUploadPathname } from "@/lib/blob/photos";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 50 * 1024 * 1024;

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        if (!clientPayload) {
          throw new Error("Payload mancante");
        }

        let payload: { filename?: string };
        try {
          payload = JSON.parse(clientPayload) as { filename?: string };
        } catch {
          throw new Error("Payload non valido");
        }

        const filename = payload.filename ?? "photo.jpg";
        const pathname = buildHdUploadPathname(filename);

        return {
          pathname,
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
          ],
          maximumSizeInBytes: MAX_FILE_BYTES,
          tokenPayload: JSON.stringify({
            userId: session.user.id,
          }),
          addRandomSuffix: false,
        };
      },
      onUploadCompleted: async () => {
        // La persistenza avviene in registerPhoto dopo l'upload client.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload fallito" },
      { status: 400 }
    );
  }
}
