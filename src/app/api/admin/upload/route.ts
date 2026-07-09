import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { getBetterAuthUrl } from "@/lib/env";
import {
  buildCategoryCoverHdPathname,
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
  const origin = request.headers.get("origin");
  const originAllowed = isAllowedOrigin(request);

  // #region agent log
  fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
    body: JSON.stringify({
      sessionId: "42004e",
      runId: "cover-upload",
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

  // #region agent log
  fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
    body: JSON.stringify({
      sessionId: "42004e",
      runId: "cover-upload",
      hypothesisId: "H2",
      location: "src/app/api/admin/upload/route.ts:POST-session",
      message: "session checked",
      data: { hasSession: Boolean(session?.user?.id) },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  const userId = session.user.id;
  const body = (await request.json()) as HandleUploadBody;

  // #region agent log
  fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
    body: JSON.stringify({
      sessionId: "42004e",
      runId: "cover-upload",
      hypothesisId: "H4",
      location: "src/app/api/admin/upload/route.ts:POST-body",
      message: "upload body received",
      data: {
        type: (body as { type?: string }).type,
        pathname: (body as { payload?: { pathname?: string } }).payload?.pathname,
        clientPayload: (body as { payload?: { clientPayload?: string } }).payload
          ?.clientPayload,
      },
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        if (!clientPayload) {
          throw new Error("Payload mancante");
        }

        let payload: {
          filename?: string;
          uploadId?: string;
          purpose?: string;
          categoryId?: number;
        };
        try {
          payload = JSON.parse(clientPayload) as {
            filename?: string;
            uploadId?: string;
            purpose?: string;
            categoryId?: number;
          };
        } catch {
          throw new Error("Payload non valido");
        }

        const filename = payload.filename ?? "photo.jpg";

        let pathname: string;
        if (payload.purpose === "category-cover") {
          const categoryId = Number(payload.categoryId);
          if (!Number.isInteger(categoryId) || categoryId <= 0) {
            throw new Error("Categoria copertina non valida");
          }
          pathname = buildCategoryCoverHdPathname(categoryId, filename);
        } else {
          const uploadId = payload.uploadId;
          if (!uploadId) {
            throw new Error("ID upload mancante");
          }
          pathname = buildHdUploadPathname(filename, uploadId);
        }

        // #region agent log
        fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Debug-Session-Id": "42004e",
          },
          body: JSON.stringify({
            sessionId: "42004e",
            runId: "cover-upload",
            hypothesisId: "H4",
            location: "src/app/api/admin/upload/route.ts:onBeforeGenerateToken",
            message: "token pathname resolved",
            data: { purpose: payload.purpose, pathname, categoryId: payload.categoryId },
            timestamp: Date.now(),
          }),
        }).catch(() => {});
        // #endregion

        return {
          pathname,
          allowedContentTypes: [
            "image/jpeg",
            "image/png",
            "image/webp",
          ],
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
        // Persistenza in registerPhoto dopo upload client.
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
        runId: "cover-upload",
        hypothesisId: "H3",
        location: "src/app/api/admin/upload/route.ts:POST-error",
        message: "handleUpload failed",
        data: { errorMessage },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion

    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}
