"use client";

import Image from "next/image";
import { upload } from "@vercel/blob/client";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import {
  createCategory,
  deleteCategory,
  issueCategoryCoverUploadToken,
  updateCategory,
  type CategoryActionState,
} from "@/actions/admin/categories";
import { CATEGORY_FIELD_LIMITS } from "@/lib/category-form";
import type { CategoryRecord } from "@/lib/categories";
import { buildCategoryCoverHdPathname } from "@/lib/blob/photos";
import { FormattedDescription } from "@/components/formatted-description";

const initialState: CategoryActionState = {};

const fieldInputClass =
  "w-full rounded-lg border border-border bg-surface px-3 py-2";
const fieldTextareaClass = `${fieldInputClass} resize-y`;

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
        Crea le categorie prima di caricare le foto. La descrizione home appare
        in homepage (supporta più righe); la descrizione pagina è visibile su
        /portfolio/[slug].
      </p>

      <form action={createAction} className="mb-8 space-y-3 rounded-xl border border-border bg-background p-4">
        <h3 className="text-sm font-medium">Nuova categoria</h3>
        <CategoryField
          label="Nome"
          name="name"
          required
          maxLength={CATEGORY_FIELD_LIMITS.name}
          placeholder="Es. Ritratti"
        />
        <CategoryField
          label="Descrizione home"
          name="description"
          multiline
          rows={2}
          maxLength={CATEGORY_FIELD_LIMITS.description}
          placeholder="Testo visibile in homepage (Invio per andare a capo)"
        />
        <PageDescriptionField
          name="pageDescription"
          maxLength={CATEGORY_FIELD_LIMITS.pageDescription}
          placeholder="Testo per /portfolio/[slug]. Parole in MAIUSCOLO → font display."
        />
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

type CategoryFieldProps = {
  label: string;
  name: string;
  defaultValue?: string;
  placeholder?: string;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  maxLength: number;
};

function CategoryField({
  label,
  name,
  defaultValue,
  placeholder,
  required,
  multiline,
  rows = 3,
  maxLength,
}: CategoryFieldProps) {
  return (
    <label className="block space-y-1 text-sm">
      <span>{label}</span>
      {multiline ? (
        <textarea
          name={name}
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          rows={rows}
          maxLength={maxLength}
          className={fieldTextareaClass}
        />
      ) : (
        <input
          name={name}
          defaultValue={defaultValue}
          placeholder={placeholder}
          required={required}
          maxLength={maxLength}
          className={fieldInputClass}
        />
      )}
    </label>
  );
}

function PageDescriptionField({
  name,
  defaultValue = "",
  maxLength,
  placeholder,
}: {
  name: string;
  defaultValue?: string;
  maxLength: number;
  placeholder?: string;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <label className="block space-y-1 text-sm">
      <span>Descrizione pagina categoria</span>
      <textarea
        name={name}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        rows={3}
        maxLength={maxLength}
        className={fieldTextareaClass}
      />
      <p className="text-xs text-muted">
        Le parole scritte interamente in MAIUSCOLO (es. MODA, EDITORIALE) usano
        il font display del sito.
      </p>
      {value.trim() ? (
        <div
          aria-live="polite"
          className="rounded-lg border border-border bg-background p-3"
        >
          <p className="mb-2 text-xs uppercase tracking-[0.2em] text-muted/80">
            Anteprima
          </p>
          <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
            <FormattedDescription text={value} />
          </p>
        </div>
      ) : null}
    </label>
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
  const router = useRouter();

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

      const response = await fetch("/api/admin/category-cover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId: category.id,
          hdUrl: blob.url,
          uploadId,
          uploadToken: tokenResult.uploadToken,
        }),
      });

      const result = (await response.json()) as {
        error?: string;
        success?: string;
      };
      if (!response.ok || result.error) {
        setCoverState({ error: result.error ?? "Upload copertina fallito." });
        return;
      }
      setCoverState(result);
      if (result.success) router.refresh();
    } catch {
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
          <CategoryField
            label="Nome"
            name="name"
            defaultValue={category.name}
            required
            maxLength={CATEGORY_FIELD_LIMITS.name}
          />
          <CategoryField
            label="Descrizione home"
            name="description"
            defaultValue={category.description}
            multiline
            rows={2}
            maxLength={CATEGORY_FIELD_LIMITS.description}
          />
          <PageDescriptionField
            key={`${category.id}-${category.pageDescription}`}
            name="pageDescription"
            defaultValue={category.pageDescription}
            maxLength={CATEGORY_FIELD_LIMITS.pageDescription}
          />
          <label className="block space-y-1 text-sm">
            <span>Ordine in home</span>
            <input
              name="sortOrder"
              type="number"
              min={CATEGORY_FIELD_LIMITS.sortOrder.min}
              max={CATEGORY_FIELD_LIMITS.sortOrder.max}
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
