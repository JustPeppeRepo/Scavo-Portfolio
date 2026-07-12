import {
  formatStorageBytes,
  getCachedBucketStorageUsage,
  R2_FREE_STORAGE_BYTES,
  storageUsagePercent,
} from "@/lib/storage/usage";
import { AdminStorageUsageRefresh } from "@/components/admin/admin-storage-usage-refresh";

function usageTone(percent: number): "ok" | "warn" | "danger" {
  if (percent >= 90) return "danger";
  if (percent >= 75) return "warn";
  return "ok";
}

const BAR_CLASS: Record<ReturnType<typeof usageTone>, string> = {
  ok: "bg-green-600",
  warn: "bg-amber-500",
  danger: "bg-red-600",
};

const MESSAGE: Record<ReturnType<typeof usageTone>, string | null> = {
  ok: null,
  warn: "Stai avvicinandoti al limite gratuito da 10 GB. Valuta di eliminare foto non usate.",
  danger: "Quota quasi esaurita: oltre i 10 GB Cloudflare R2 diventa a pagamento.",
};

export async function AdminStorageUsage() {
  let usage: Awaited<ReturnType<typeof getCachedBucketStorageUsage>> | null =
    null;
  let error: string | null = null;

  try {
    usage = await getCachedBucketStorageUsage();
  } catch {
    error = "Impossibile leggere lo spazio su R2. Verifica le credenziali storage.";
  }

  if (error) {
    return (
      <section
        className="rounded-xl border border-dashed border-border bg-surface px-4 py-3 text-sm text-muted"
        aria-label="Spazio storage R2"
      >
        {error}
      </section>
    );
  }

  if (!usage) return null;

  const percent = storageUsagePercent(usage.totalBytes);
  const tone = usageTone(percent);
  const freeLabel = formatStorageBytes(R2_FREE_STORAGE_BYTES);
  const usedLabel = formatStorageBytes(usage.totalBytes);
  const remainingBytes = Math.max(0, R2_FREE_STORAGE_BYTES - usage.totalBytes);
  const remainingLabel = formatStorageBytes(remainingBytes);
  const hint = MESSAGE[tone];

  return (
    <section
      className="rounded-xl border border-border bg-surface px-4 py-4"
      aria-label="Spazio storage R2 Cloudflare"
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            Storage Cloudflare R2
          </p>
          <p className="font-medium">
            {usedLabel}{" "}
            <span className="text-muted">/ {freeLabel} gratuiti</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-sm text-muted">
            {usage.objectCount}{" "}
            {usage.objectCount === 1 ? "file" : "file"} · {remainingLabel}{" "}
            disponibili
          </p>
          <AdminStorageUsageRefresh />
        </div>
      </div>

      <div
        className="h-2 overflow-hidden rounded-full bg-border"
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${percent.toFixed(1)}% dello spazio gratuito R2 utilizzato`}
      >
        <div
          className={`h-full rounded-full transition-all ${BAR_CLASS[tone]}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-2 text-xs text-muted">
        {percent.toFixed(1)}% del piano Free (10 GB/mese). Dati in cache 2 min —
        usa Aggiorna per ricalcolare.
      </p>

      {hint ? (
        <p
          className={`mt-2 text-sm ${
            tone === "danger" ? "text-red-600" : "text-amber-700"
          }`}
          role="status"
        >
          {hint}
        </p>
      ) : null}
    </section>
  );
}
