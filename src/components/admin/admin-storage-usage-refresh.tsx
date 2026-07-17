"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { refreshStorageUsageCache } from "@/actions/admin/storage";

export function AdminStorageUsageRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await refreshStorageUsageCache();
            if (result.error) {
              setError(result.error);
              return;
            }
            router.refresh();
          });
        }}
        className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition-colors hover:border-foreground/40 hover:text-foreground disabled:opacity-60"
        title="Legge il bucket R2 e allinea i totali (operazione Class A)"
      >
        {pending ? "Sincronizzazione..." : "Sincronizza da R2"}
      </button>
      {error ? (
        <p className="max-w-[14rem] text-right text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
