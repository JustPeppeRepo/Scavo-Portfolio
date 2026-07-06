import { IncomingMessage, ServerResponse } from "node:http";
import type { Socket } from "node:net";
import type express from "express";
import type { NextRequest } from "next/server";

/**
 * Bridge Next.js App Router (Web Request/Response) → Express app
 * montata con mountOnExpress() dall'agent Forest Admin.
 */
export async function handleForestRequest(
  request: NextRequest,
  app: express.Application
): Promise<Response> {
  const url = new URL(request.url);
  const bodyBuffer =
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    request.method !== "OPTIONS"
      ? Buffer.from(await request.arrayBuffer())
      : undefined;

  return new Promise((resolve, reject) => {
    const socket = { remoteAddress: "127.0.0.1" } as Socket;
    const req = new IncomingMessage(socket);
    req.url = url.pathname + url.search;
    req.method = request.method ?? "GET";
    req.headers = Object.fromEntries(request.headers.entries());

    if (bodyBuffer?.length) {
      req.push(bodyBuffer);
    }
    req.push(null);

    const res = new ServerResponse(req);
    const chunks: Buffer[] = [];

    const origWrite = res.write.bind(res);
    res.write = ((chunk: unknown, ...args: unknown[]) => {
      if (chunk) {
        chunks.push(
          Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
        );
      }
      return origWrite(chunk as never, ...(args as never[]));
    }) as typeof res.write;

    const origEnd = res.end.bind(res);
    res.end = ((chunk?: unknown, ...args: unknown[]) => {
      if (chunk) {
        chunks.push(
          Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
        );
      }

      const headers = new Headers();
      for (const [key, value] of Object.entries(res.getHeaders())) {
        if (value == null) continue;
        if (Array.isArray(value)) {
          value.forEach((v) => headers.append(key, String(v)));
        } else {
          headers.set(key, String(value));
        }
      }

      const body = Buffer.concat(chunks);
      resolve(
        new Response(body.length > 0 ? body : null, {
          status: res.statusCode || 200,
          headers,
        })
      );

      return origEnd(chunk as never, ...(args as never[]));
    }) as typeof res.end;

    res.on("error", reject);
    req.on("error", reject);

    app(req as express.Request, res as express.Response);
  });
}
