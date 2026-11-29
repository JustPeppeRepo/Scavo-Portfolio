import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth/auth";
import { getUpstashRedisRest } from "@/lib/data/env";
import {
  RATE_LIMITS,
  checkRateLimit,
  getClientIp,
  tooManyRequestsResponse,
} from "@/lib/storage/rate-limit";

export type AdminApiSession = {
  user: { id: string; email?: string | null; name?: string | null };
};

/**
 * Gate unico per le API admin: sessione valida PRIMA di qualsiasi business logic,
 * poi rate limit per IP (anti-abuso / DoS su upload e presign).
 */
export async function guardAdminApi(
  request: Request
): Promise<
  | { ok: true; session: AdminApiSession }
  | { ok: false; response: NextResponse | Response }
> {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Non autorizzato" }, { status: 401 }),
    };
  }

  const ip = getClientIp(request);
  const { allowed, retryAfterSec } = await checkRateLimit(
    `admin:api:${ip}`,
    RATE_LIMITS.adminApi.limit,
    RATE_LIMITS.adminApi.windowMs,
    getUpstashRedisRest()
  );

  if (!allowed) {
    return {
      ok: false,
      response: tooManyRequestsResponse(retryAfterSec),
    };
  }

  return { ok: true, session };
}
