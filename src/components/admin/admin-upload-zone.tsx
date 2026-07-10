"use client";

import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { issueUploadToken } from "@/actions/admin/photos";
import type { CategoryRecord } from "@/lib/categories";
import {
  buildHdUploadPathname,
  normalizeImageContentType,
} from "@/lib/blob/photos";

type UploadItem = {
  id: string;
  file: File;
  status: "pending" | "uploading" | "processing" | "done" | "error";
  message?: string;
};

const CONCURRENCY = 3;

async function runPool<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<boolean>
): Promise<number> {
  const queue = [...items];
  let successCount = 0;

  const runners = Array.from(
    { length: Math.min(limit, queue.length) },
    async () => {
      while (queue.length > 0) {
        const item = queue.shift();
        if (item && (await worker(item))) successCount += 1;
      }
    }
  );

  await Promise.all(runners);
  return successCount;
}

function uploadErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return "Upload o elaborazione fallita";
}

export function AdminUploadZone({
  categories,
  defaultCategoryId,
}: {
  categories: CategoryRecord[];
  defaultCategoryId: number | null;
}) {
  const [categoryId, setCategoryId] = useState(
    defaultCategoryId ?? categories[0]?.id ?? 0
  );
  const [items, setItems] = useState<UploadItem[]>([]);
  const [running, setRunning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const updateItem = useCallback((id: string, patch: Partial<UploadItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  }, []);

  async function processFile(
    item: UploadItem,
    batchCategoryId: number
  ): Promise<boolean> {
    updateItem(item.id, { status: "uploading", message: "Caricamento HD..." });

    try {
      const uploadId = crypto.randomUUID();
      const tokenResult = await issueUploadToken(uploadId);
      if (tokenResult.error || !tokenResult.uploadToken) {
        updateItem(item.id, {
          status: "error",
          message: tokenResult.error ?? "Token upload non disponibile",
        });
        return false;
      }

      const pathname = buildHdUploadPathname(item.file.name, uploadId);
      const contentType = normalizeImageContentType(item.file);

      const blob = await upload(pathname, item.file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        contentType,
        clientPayload: JSON.stringify({
          filename: item.file.name,
          uploadId,
        }),
      });

      updateItem(item.id, { status: "processing", message: "Ottimizzazione..." });

      const response = await fetch("/api/admin/register-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hdUrl: blob.url,
          categoryId: batchCategoryId,
          uploadId,
          uploadToken: tokenResult.uploadToken,
        }),
      });

      const result = (await response.json()) as { error?: string; success?: string };
      if (!response.ok || result.error) {
        updateItem(item.id, {
          status: "error",
          message: result.error ?? "Registrazione foto fallita",
        });
        return false;
      }

      updateItem(item.id, { status: "done", message: "Completata" });
      return true;
    } catch (error) {
      updateItem(item.id, {
        status: "error",
        message: uploadErrorMessage(error),
      });
      return false;
    }
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length || !categoryId || running) return;

    const batchCategoryId = categoryId;
    const nextItems: UploadItem[] = Array.from(fileList).map((file) => ({
      id: crypto.randomUUID(),
      file,
      status: "pending" as const,
    }));

    setItems((prev) => [...nextItems, ...prev]);
    setRunning(true);

    try {
      const successCount = await runPool(nextItems, CONCURRENCY, (item) =>
        processFile(item, batchCategoryId)
      );
      if (successCount > 0) {
        router.refresh();
      }
    } finally {
      setRunning(false);
    }
  }

  const done = items.filter((i) => i.status === "done").length;
  const total = items.length;
  const canUpload = categories.length > 0 && categoryId > 0;
  const busy = running;

  return (
    <section className="rounded-2xl border border-border bg-surface p-6">
      <h2 className="mb-4 font-serif text-xl">Carica foto HD</h2>
      <p className="mb-4 text-sm text-muted">
        Carica una o più immagini ad alta definizione. Il sistema genererà
        automaticamente la versione ottimizzata per il portfolio.
      </p>

      {categories.length === 0 ? (
        <p className="mb-4 rounded-lg border border-dashed border-border bg-background px-4 py-3 text-sm text-muted">
          Crea almeno una categoria nella sezione sopra prima di caricare foto.{" "}
          <a href="#admin-categories" className="underline hover:text-foreground">
            Vai alle categorie
          </a>
        </p>
      ) : (
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <label className="block space-y-1 text-sm">
            <span>Categoria per il prossimo batch</span>
            <select
              value={categoryId}
              disabled={busy}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="w-full min-w-[12rem] rounded-lg border border-border bg-background px-3 py-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {busy ? (
            <p className="text-xs text-muted">
              Attendi la fine del batch corrente per cambiare categoria o
              aggiungere altri file.
            </p>
          ) : null}
        </div>
      )}

      <div
        className={`relative flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-10 text-center transition-colors ${
          canUpload && !busy
            ? "hover:border-foreground/40"
            : "opacity-50"
        }`}
        onDragOver={(event) => {
          if (!canUpload || busy) return;
          event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (!canUpload || busy) return;
          void handleFiles(event.dataTransfer.files);
        }}
      >
        <span className="mb-2 text-sm font-medium">
          {busy ? "Upload in corso..." : "Trascina qui o seleziona più file"}
        </span>
        <span className="mb-4 text-xs text-muted">JPEG, PNG, WebP — max 50 MB</span>
        <button
          type="button"
          disabled={busy || !canUpload}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-lg border border-border bg-background px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          Seleziona file
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          disabled={busy || !canUpload}
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {total > 0 ? (
        <div className="mt-4 space-y-2">
          <p className="text-sm text-muted">
            {done}/{total} completate
            {busy ? " — elaborazione in corso..." : ""}
          </p>
          <ul className="max-h-48 space-y-1 overflow-y-auto text-sm">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-background px-3 py-2"
              >
                <span className="truncate">{item.file.name}</span>
                <span
                  className={
                    item.status === "error"
                      ? "text-red-600"
                      : item.status === "done"
                        ? "text-green-700"
                        : "text-muted"
                  }
                >
                  {item.message ?? item.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
