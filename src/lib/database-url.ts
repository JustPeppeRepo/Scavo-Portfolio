const LEGACY_PG_SSL_MODES = new Set(["require", "prefer", "verify-ca"]);

/** pg v8 warns on legacy sslmode aliases; Neon strings use require — map to verify-full. */
export function normalizePgConnectionString(url: string): string {
  const queryStart = url.indexOf("?");
  if (queryStart === -1) return url;

  const base = url.slice(0, queryStart);
  const params = new URLSearchParams(url.slice(queryStart + 1));
  const sslmode = params.get("sslmode");

  if (!sslmode || !LEGACY_PG_SSL_MODES.has(sslmode)) return url;

  params.set("sslmode", "verify-full");
  return `${base}?${params.toString()}`;
}
