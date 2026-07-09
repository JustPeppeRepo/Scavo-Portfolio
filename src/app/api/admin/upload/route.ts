import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  buildCategoryCoverHdPathname,
  buildHdUploadPathname,
  extractBlobStoreId,
} from "@/lib/blob/photos";
import { getBetterAuthUrl } from "@/lib/env";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const CLIENT_TOKEN_TTL_MS = 60 * 60 * 1000;

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const allowed = new URL(getBetterAuthUrl()).origin;
    if (origin === allowed) return true;
    const requestHost = new URL(request.url).host;
    return originUrl.host === requestHost;
  } catch {
    return false;
  }
}

type UploadClientPayload = {
  filename?: string;
  uploadId?: string;
  purpose?: string;
  categoryId?: number;
};

function resolveUploadPathname(
  clientPathname: string,
  clientPayload: string | null | undefined
): { pathname: string; payload: UploadClientPayload } {
  if (!clientPayload) {
    throw new Error("Payload mancante");
  }

  let payload: UploadClientPayload;
  try {
    payload = JSON.parse(clientPayload) as UploadClientPayload;
  } catch {
    throw new Error("Payload non valido");
  }

  const filename = payload.filename ?? clientPathname.split("/").pop() ?? "photo.jpg";

  if (payload.purpose === "category-cover") {
    const categoryId = Number(payload.categoryId);
    const uploadId = payload.uploadId;
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      throw new Error("Categoria copertina non valida");
    }
    if (!uploadId) {
      throw new Error("ID upload copertina mancante");
    }
    return {
      pathname: buildCategoryCoverHdPathname(categoryId, filename, uploadId),
      payload,
    };
  }

  const uploadId = payload.uploadId;
  if (!uploadId) {
    throw new Error("ID upload mancante");
  }

  return {
    pathname: buildHdUploadPathname(filename, uploadId),
    payload,
  };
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

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!blobToken) {
    return NextResponse.json(
      {
        error:
          "BLOB_READ_WRITE_TOKEN assente. Su Vercel: Storage → Blob → Connect to Project → seleziona Production → Redeploy. Non serve aggiungerla a mano in Environment Variables.",
      },
      { status: 500 }
    );
  }

  const storeId = extractBlobStoreId(blobToken);
  if (!storeId) {
    return NextResponse.json(
      {
        error:
          "BLOB_READ_WRITE_TOKEN non valido. Collega lo store Blob al progetto Vercel e usa il token generato automaticamente.",
      },
      { status: 500 }
    );
  }

  const userId = session.user.id;
  const body = (await request.json()) as HandleUploadBody;

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      token: blobToken,
      onBeforeGenerateToken: async (clientPathname, clientPayload) => {
        const { pathname, payload } = resolveUploadPathname(
          clientPathname,
          clientPayload
        );

        if (pathname !== clientPathname) {
          throw new Error("Pathname upload non allineato tra client e server");
        }

        return {
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: MAX_FILE_BYTES,
          addRandomSuffix: false,
          validUntil: Date.now() + CLIENT_TOKEN_TTL_MS,
          tokenPayload: JSON.stringify({
            userId,
            uploadId: payload.uploadId ?? null,
            categoryId: payload.categoryId ?? null,
            purpose: payload.purpose ?? "photo",
          }),
        };
      },
      onUploadCompleted: async () => {
        // Persistenza in registerPhoto / updateCategoryCover dopo upload client.
      },
    });

    return NextResponse.json(jsonResponse);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Upload fallito";

    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}
