"use client";

import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { useActionState, useState } from "react";
import {
  createCategory,
  deleteCategory,
  issueCategoryCoverUploadToken,
  updateCategory,
  updateCategoryCover,
  type CategoryActionState,
} from "@/actions/admin/categories";
import type { CategoryRecord } from "@/lib/categories";
import { buildCategoryCoverHdPathname } from "@/lib/blob/photos";

const initialState: CategoryActionState = {};

type Props = {
  categories: CategoryRecord[];
};

export function AdminCategoryManager({ categories }: Props) {
  const [createState, createAction, createPending] = useActionState(
    createCategory,
    initialState
  );

  return (
    <section
      id="admin-categories"
      className="rounded-2xl border border-border bg-surface p-6"
    >
      <h2 className="mb-2 font-serif text-xl">Categorie portfolio</h2>
      <p className="mb-6 text-sm text-muted">
        Crea le categorie prima di caricare le foto. La descrizione breve appare
        in home; la descrizione pagina è visibile su /portfolio/[slug].
      </p>

      <form action={createAction} className="mb-8 space-y-3 rounded-xl border border-border bg-background p-4">
        <h3 className="text-sm font-medium">Nuova categoria</h3>
        <label className="block space-y-1 text-sm">
          <span>Nome</span>
          <input
            name="name"
            required
            maxLength={80}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            placeholder="Es. Ritratti"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Descrizione home (breve)</span>
          <input
            name="description"
            maxLength={200}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            placeholder="Tagline visibile in homepage"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Descrizione pagina categoria</span>
          <textarea
            name="pageDescription"
            rows={3}
            maxLength={2000}
            className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            placeholder="Testo esteso per /portfolio/[slug]"
          />
        </label>
        <button
          type="submit"
          disabled={createPending}
          className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-60"
        >
          {createPending ? "Creazione..." : "Crea categoria"}
        </button>
        {createState.error ? (
          <p className="text-sm text-red-600" role="alert">
            {createState.error}
          </p>
        ) : null}
        {createState.success ? (
          <p className="text-sm text-green-700" role="status">
            {createState.success}
          </p>
        ) : null}
      </form>

      {categories.length === 0 ? (
        <p className="text-sm text-muted">
          Nessuna categoria. Creane almeno una per caricare foto.
        </p>
      ) : (
        <ul className="space-y-4">
          {categories.map((category) => (
            <CategoryRow key={category.id} category={category} />
          ))}
        </ul>
      )}
    </section>
  );
}

function CategoryRow({ category }: { category: CategoryRecord }) {
  const [updateState, updateAction, updatePending] = useActionState(
    updateCategory,
    initialState
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteCategory,
    initialState
  );
  const [coverState, setCoverState] = useState<CategoryActionState>({});
  const [coverPending, setCoverPending] = useState(false);

  async function handleCoverUpload(file: File) {
    setCoverPending(true);
    setCoverState({});

    try {
      const uploadId = crypto.randomUUID();
      const tokenResult = await issueCategoryCoverUploadToken(
        category.id,
        uploadId
      );
      if (tokenResult.error || !tokenResult.uploadToken) {
        setCoverState({
          error: tokenResult.error ?? "Token upload non disponibile",
        });
        return;
      }

      const pathname = buildCategoryCoverHdPathname(
        category.id,
        file.name,
        uploadId
      );

      const blob = await upload(pathname, file, {
        access: "public",
        handleUploadUrl: "/api/admin/upload",
        contentType: file.type || "image/jpeg",
        clientPayload: JSON.stringify({
          filename: file.name,
          purpose: "category-cover",
          categoryId: category.id,
          uploadId,
        }),
      });

      const formData = new FormData();
      formData.set("categoryId", String(category.id));
      formData.set("hdUrl", blob.url);
      formData.set("uploadId", uploadId);
      formData.set("uploadToken", tokenResult.uploadToken);

      const result = await updateCategoryCover({}, formData);
      setCoverState(result);
    } catch (error) {
      // #region agent log
      fetch("http://127.0.0.1:7730/ingest/dddb0bba-538e-432e-a568-0921968b62bc", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "42004e" },
        body: JSON.stringify({
          sessionId: "42004e",
          runId: "cover-upload",
          hypothesisId: "H5",
          location: "admin-category-manager.tsx:handleCoverUpload-error",
          message: "client cover upload failed",
          data: {
            errorMessage: error instanceof Error ? error.message : String(error),
            categoryId: category.id,
            fileName: file.name,
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion
      setCoverState({ error: "Upload copertina fallito." });
    } finally {
      setCoverPending(false);
    }
  }

  return (
    <li className="rounded-xl border border-border bg-background p-4">
      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-surface sm:w-40">
          {category.coverUrl ? (
            <Image
              src={category.coverUrl}
              alt={`Copertina ${category.name}`}
              fill
              sizes="160px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted">
              Nessuna copertina
            </div>
          )}
        </div>

        <form action={updateAction} className="min-w-0 flex-1 space-y-3">
          <input type="hidden" name="id" value={category.id} />
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium">{category.name}</h3>
            <span className="text-xs text-muted">
              {category.photoCount}{" "}
              {category.photoCount === 1 ? "foto" : "foto"} · ordine{" "}
              {category.sortOrder}
            </span>
          </div>
          <label className="block space-y-1 text-sm">
            <span>Nome</span>
            <input
              name="name"
              defaultValue={category.name}
              required
              maxLength={80}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span>Descrizione home</span>
            <input
              name="description"
              defaultValue={category.description}
              maxLength={200}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span>Descrizione pagina categoria</span>
            <textarea
              name="pageDescription"
              defaultValue={category.pageDescription}
              rows={3}
              maxLength={2000}
              className="w-full rounded-lg border border-border bg-surface px-3 py-2"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span>Ordine in home</span>
            <input
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              defaultValue={category.sortOrder}
              className="w-24 rounded-lg border border-border bg-surface px-3 py-2"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={updatePending}
              className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-60"
            >
              {updatePending ? "Salvataggio..." : "Salva modifiche"}
            </button>
            <label className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm hover:border-foreground/40">
              {coverPending ? "Caricamento..." : "Carica copertina"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={coverPending}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleCoverUpload(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {updateState.error ? (
            <p className="text-sm text-red-600" role="alert">
              {updateState.error}
            </p>
          ) : null}
          {updateState.success ? (
            <p className="text-sm text-green-700" role="status">
              {updateState.success}
            </p>
          ) : null}
          {coverState.error ? (
            <p className="text-sm text-red-600" role="alert">
              {coverState.error}
            </p>
          ) : null}
          {coverState.success ? (
            <p className="text-sm text-green-700" role="status">
              {coverState.success}
            </p>
          ) : null}
        </form>
      </div>

      <form
        action={deleteAction}
        className="mt-4 border-t border-border pt-4"
        onSubmit={(e) => {
          if (
            !confirm(
              `Eliminare la categoria "${category.name}"? Solo possibile senza foto.`
            )
          ) {
            e.preventDefault();
          }
        }}
      >
        <input type="hidden" name="id" value={category.id} />
        <button
          type="submit"
          disabled={deletePending || category.photoCount > 0}
          className="text-sm text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {category.photoCount > 0
            ? "Elimina (rimuovi prima le foto)"
            : "Elimina categoria"}
        </button>
        {deleteState.error ? (
          <p className="mt-1 text-sm text-red-600" role="alert">
            {deleteState.error}
          </p>
        ) : null}
        {deleteState.success ? (
          <p className="mt-1 text-sm text-green-700" role="status">
            {deleteState.success}
          </p>
        ) : null}
      </form>
    </li>
  );
}
