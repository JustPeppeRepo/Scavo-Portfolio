type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSec: number;
};

/** Preset per endpoint critici (finestre fixed-window). */
export const RATE_LIMITS = {
  /** Form contatto: max aperture mailto per IP. */
  contact: { limit: 5, windowMs: 60 * 60 * 1000 },
  /** Login admin: anti brute-force. */
  authSignIn: { limit: 5, windowMs: 15 * 60 * 1000 },
  /** Burst corto su sign-in (es. script automatici). */
  authSignInBurst: { limit: 3, windowMs: 60 * 1000 },
  /** API admin autenticate (upload/presign). */
  adminApi: { limit: 60, windowMs: 60 * 1000 },
} as const;

/** Rate limit in-memory (per istanza server). */
export function checkRateLimitInMemory(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }

  bucket.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

type UpstashCommandResult = { result?: number | string | null };

async function upstashCommand(
  baseUrl: string,
  token: string,
  command: string[]
): Promise<UpstashCommandResult> {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Upstash error: ${response.status}`);
  }

  return (await response.json()) as UpstashCommandResult;
}

/** Rate limit distribuito via Upstash Redis REST (fixed window). */
async function checkRateLimitUpstash(
  key: string,
  limit: number,
  windowMs: number,
  baseUrl: string,
  token: string
): Promise<RateLimitResult> {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const redisKey = `ratelimit:${key}`;

  const incr = await upstashCommand(baseUrl, token, ["INCR", redisKey]);
  const count = Number(incr.result ?? 0);

  if (count === 1) {
    await upstashCommand(baseUrl, token, [
      "EXPIRE",
      redisKey,
      String(windowSec),
    ]);
  }

  if (count > limit) {
    const ttl = await upstashCommand(baseUrl, token, ["TTL", redisKey]);
    const retryAfterSec =
      typeof ttl.result === "number" && ttl.result > 0 ? ttl.result : windowSec;
    return { allowed: false, retryAfterSec };
  }

  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Rate limit: Upstash se configurato, altrimenti in-memory per istanza.
 * Imposta UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN in produzione.
 */
export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  upstash?: { url: string; token: string } | null
): Promise<RateLimitResult> {
  if (upstash) {
    try {
      return await checkRateLimitUpstash(
        key,
        limit,
        windowMs,
        upstash.url,
        upstash.token
      );
    } catch (error) {
      console.error("[rate-limit] Upstash fallback to in-memory:", error);
    }
  }

  return checkRateLimitInMemory(key, limit, windowMs);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function tooManyRequestsResponse(
  retryAfterSec: number,
  message = "Troppi tentativi. Riprova più tardi."
): Response {
  return new Response(JSON.stringify({ error: message }), {
    status: 429,
    headers: {
      "Content-Type": "application/json",
      "Retry-After": String(Math.max(1, retryAfterSec)),
    },
  });
}
