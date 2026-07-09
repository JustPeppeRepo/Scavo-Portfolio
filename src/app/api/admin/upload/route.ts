import {
  generateClientTokenFromReadWriteToken,
  handleUpload,
  type HandleUploadBody,
} from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import {
  buildCategoryCoverHdPathname,
  buildHdUploadPathname,
  extractBlobStoreId,
} from "@/lib/blob/photos";
import { getBetterAuthUrl, requireAdminEnv } from "@/lib/env";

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
  const origin = request.headers.get("origin");
  const originAllowed = isAllowedOrigin(request);

  // #region agent log
  fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
    body: JSON.stringify({
      sessionId: "42004e",
      runId: "cover-upload-v2",
      hypothesisId: "H1",
      location: "src/app/api/admin/upload/route.ts:POST-entry",
      message: "upload route hit",
      data: { origin, originAllowed, authUrl: getBetterAuthUrl() },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  if (!originAllowed) {
    return NextResponse.json({ error: "Origine non consentita" }, { status: 403 });
  }

  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  let blobToken: string;
  try {
    blobToken = requireAdminEnv().BLOB_READ_WRITE_TOKEN;
  } catch {
    return NextResponse.json(
      { error: "Configurazione storage mancante (BLOB_READ_WRITE_TOKEN)." },
      { status: 500 }
    );
  }

  const storeId = extractBlobStoreId(blobToken);
  if (!storeId) {
    // #region agent log
    fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
      body: JSON.stringify({
        sessionId: "42004e",
        runId: "cover-upload-v2",
        hypothesisId: "H3",
        location: "src/app/api/admin/upload/route.ts:invalid-blob-token",
        message: "blob token store id invalid",
        data: { storeIdPresent: Boolean(storeId) },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion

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

  // #region agent log
  fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
    body: JSON.stringify({
      sessionId: "42004e",
      runId: "cover-upload-v2",
      hypothesisId: "H4",
      location: "src/app/api/admin/upload/route.ts:POST-body",
      message: "upload body received",
      data: {
        type: (body as { type?: string }).type,
        pathname: (body as { payload?: { pathname?: string } }).payload?.pathname,
        storeIdPrefix: storeId.slice(0, 4),
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  try {
    if (body.type === "blob.generate-client-token") {
      const { pathname: clientPathname, clientPayload, multipart } = body.payload;
      const { pathname, payload } = resolveUploadPathname(
        clientPathname,
        clientPayload
      );

      const clientToken = await generateClientTokenFromReadWriteToken({
        token: blobToken,
        pathname,
        allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
        maximumSizeInBytes: MAX_FILE_BYTES,
        addRandomSuffix: false,
        validUntil: Date.now() + CLIENT_TOKEN_TTL_MS,
        multipart: multipart ?? false,
        tokenPayload: JSON.stringify({
          userId,
          uploadId: payload.uploadId ?? null,
          categoryId: payload.categoryId ?? null,
          purpose: payload.purpose ?? "photo",
        }),
      });

      // #region agent log
      fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "42004e",
        },
        body: JSON.stringify({
          sessionId: "42004e",
          runId: "cover-upload-v3",
          hypothesisId: "H6",
          location: "src/app/api/admin/upload/route.ts:token-generated",
          message: "client token generated",
          data: {
            pathname,
            purpose: payload.purpose ?? "photo",
            uploadId: payload.uploadId ?? null,
            tokenPrefix: clientToken.split("_").slice(0, 4).join("_"),
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion

      return NextResponse.json({ type: body.type, clientToken });
    }

    const jsonResponse = await handleUpload({
      body,
      request,
      token: blobToken,
      onBeforeGenerateToken: async (clientPathname, clientPayload) => {
        const { pathname, payload } = resolveUploadPathname(
          clientPathname,
          clientPayload
        );

        return {
          pathname,
          allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
          maximumSizeInBytes: MAX_FILE_BYTES,
          tokenPayload: JSON.stringify({
            userId,
            uploadId: payload.uploadId ?? null,
            categoryId: payload.categoryId ?? null,
            purpose: payload.purpose ?? "photo",
          }),
          addRandomSuffix: false,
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

    // #region agent log
    fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
      body: JSON.stringify({
        sessionId: "42004e",
        runId: "cover-upload-v2",
        hypothesisId: "H3",
        location: "src/app/api/admin/upload/route.ts:POST-error",
        message: "upload handler failed",
        data: { errorMessage },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion

    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}
