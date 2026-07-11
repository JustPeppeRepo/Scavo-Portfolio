import { getAuth } from "@/lib/auth";
import { getUpstashRedisRest } from "@/lib/env";
import { toNextJsHandler } from "better-auth/next-js";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const LOGIN_LIMIT = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function handlers() {
  return toNextJsHandler(getAuth().handler);
}

export async function GET(request: Request) {
  return handlers().GET(request);
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  if (url.pathname.includes("sign-in")) {
    const ip = getClientIp(request);
    const { allowed, retryAfterSec } = await checkRateLimit(
      `auth:sign-in:${ip}`,
      LOGIN_LIMIT,
      LOGIN_WINDOW_MS,
      getUpstashRedisRest()
    );
    if (!allowed) {
      return new Response(JSON.stringify({ error: "Troppi tentativi. Riprova più tardi." }), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(retryAfterSec),
        },
      });
    }
  }

  return handlers().POST(request);
}
