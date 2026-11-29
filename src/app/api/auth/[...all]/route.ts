import { getAuth } from "@/lib/auth/auth";
import { getUpstashRedisRest } from "@/lib/data/env";
import { toNextJsHandler } from "better-auth/next-js";
import {
  RATE_LIMITS,
  checkRateLimit,
  getClientIp,
  tooManyRequestsResponse,
} from "@/lib/storage/rate-limit";

export const runtime = "nodejs";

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
    const upstash = getUpstashRedisRest();

    const burst = await checkRateLimit(
      `auth:sign-in:burst:${ip}`,
      RATE_LIMITS.authSignInBurst.limit,
      RATE_LIMITS.authSignInBurst.windowMs,
      upstash
    );
    if (!burst.allowed) {
      return tooManyRequestsResponse(burst.retryAfterSec);
    }

    const windowed = await checkRateLimit(
      `auth:sign-in:${ip}`,
      RATE_LIMITS.authSignIn.limit,
      RATE_LIMITS.authSignIn.windowMs,
      upstash
    );
    if (!windowed.allowed) {
      return tooManyRequestsResponse(windowed.retryAfterSec);
    }
  }

  return handlers().POST(request);
}
