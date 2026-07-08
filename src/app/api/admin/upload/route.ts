import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getBetterAuthUrl } from "@/lib/env";
import {
  buildHdUploadPathname,
} from "@/lib/blob/photos";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 50 * 1024 * 1024;

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const allowed = new URL(getBetterAuthUrl()).origin;
    return origin === allowed;
  } catch {
    return false;
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: "Origine non consentita" }, { status: 403 });
  }

  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  const userId = session.user.id;
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        if (!clientPayload) {
          throw new Error("Payload mancante");
        }

        let payload: { filename?: string; uploadId?: string };
        try {
          payload = JSON.parse(clientPayload) as {
            filename?: string;
            uploadId?: string;
          };
        } catch {
          throw new Error("Payload non valido");
        }

        const filename = payload.filename ?? "photo.jpg";
        const uploadId = payload.uploadId;
        if (!uploadId) {
          throw new Error("ID upload mancante");
        }

        const pathname = buildHdUploadPathname(filename, uploadId);

        return {
          pathname,
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
          ],
          maximumSizeInBytes: MAX_FILE_BYTES,
          tokenPayload: JSON.stringify({ userId, uploadId }),
          addRandomSuffix: false,
        };
      },
      onUploadCompleted: async () => {
        // Persistenza in registerPhoto dopo upload client.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch {
    return NextResponse.json({ error: "Upload fallito" }, { status: 400 });
  }
}
