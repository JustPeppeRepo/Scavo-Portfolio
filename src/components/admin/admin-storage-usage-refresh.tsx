"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { refreshStorageUsageCache } from "@/actions/admin/storage";

export function AdminStorageUsageRefresh() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        startTransition(async () => {
          await refreshStorageUsageCache();
          router.refresh();
        });
      }}
      className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs text-muted transition-colors hover:border-foreground/40 hover:text-foreground disabled:opacity-60"
    >
      {pending ? "Aggiornamento..." : "Aggiorna"}
    </button>
  );
}
