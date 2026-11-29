"use client";

import { SafeImage } from "@/components/layout/SafeImage";
import { useActionState, useState } from "react";
import {
  deletePhotos,
  updatePhotoCategory,
  type PhotoActionState,
} from "@/actions/admin/photos";
import type { CategoryRecord } from "@/lib/data/categories";
import type { Photo } from "@/lib/data/types";

const initialState: PhotoActionState = {};

export function AdminPhotoTable({
  photos,
  categories,
}: {
  photos: Photo[];
  categories: CategoryRecord[];
}) {
  const [showGallery, setShowGallery] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulkCategoryId, setBulkCategoryId] = useState(
    categories[0]?.id ?? 0
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deletePhotos,
    initialState
  );
  const [updateState, updateAction, updatePending] = useActionState(
    updatePhotoCategory,
    initialState
  );

  const allSelected = photos.length > 0 && selected.size === photos.length;

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(photos.map((p) => p.id)));
  }

  function toggleOne(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const selectedIds = [...selected];

  return (
    <section className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl">Galleria ({photos.length})</h2>
        <div className="flex flex-wrap items-center gap-3">
          {selected.size > 0 ? (
            <span className="text-sm text-muted">
              {selected.size} selezionate
            </span>
          ) : null}
          {photos.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                setShowGallery((visible) => {
                  if (visible) setSelected(new Set());
                  return !visible;
                });
              }}
              className="rounded-lg border border-border px-4 py-2 text-sm"
            >
              {showGallery ? "Nascondi galleria" : "Mostra galleria"}
            </button>
          ) : null}
        </div>
      </div>

      {!showGallery && photos.length > 0 ? (
        <p className="text-sm text-muted">
          Le anteprime non sono caricate finché non apri la galleria, così si
          evitano richieste inutili allo storage.
        </p>
      ) : null}

      {showGallery && selected.size > 0 ? (
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:flex-wrap sm:items-end">
          <label className="block w-full space-y-1 text-sm sm:w-auto">
            <span>Nuova categoria (bulk)</span>
            <select
              value={bulkCategoryId}
              onChange={(e) => setBulkCategoryId(Number(e.target.value))}
              className="w-full min-w-[12rem] rounded-lg border border-border bg-surface px-3 py-2"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <form action={updateAction} className="w-full sm:w-auto">
            <input type="hidden" name="ids" value={selectedIds.join(",")} />
            <input type="hidden" name="categoryId" value={bulkCategoryId} />
            <button
              type="submit"
              disabled={updatePending || !bulkCategoryId}
              className="w-full rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50 sm:w-auto"
            >
              Applica categoria
            </button>
          </form>

          <form
            action={deleteAction}
            className="w-full sm:w-auto"
            onSubmit={(e) => {
              if (
                !confirm(
                  `Eliminare ${selected.size} foto dal portfolio e dallo storage?`
                )
              ) {
                e.preventDefault();
              }
            }}
          >
            <input type="hidden" name="ids" value={selectedIds.join(",")} />
            <button
              type="submit"
              disabled={deletePending}
              className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50 sm:w-auto"
            >
              Elimina selezionate
            </button>
          </form>
        </div>
      ) : null}

      {showGallery && (deleteState.error || updateState.error) ? (
        <p className="mb-3 text-sm text-red-600" role="alert">
          {deleteState.error ?? updateState.error}
        </p>
      ) : null}
      {showGallery && (deleteState.success || updateState.success) ? (
        <p className="mb-3 text-sm text-green-700" role="status">
          {deleteState.success ?? updateState.success}
        </p>
      ) : null}

      {showGallery ? (
        <>
      <div className="space-y-3 md:hidden">
        {photos.map((photo) => (
          <label
            key={photo.id}
            className="flex items-center gap-3 rounded-lg border border-border bg-background p-3"
          >
            <input
              type="checkbox"
              checked={selected.has(photo.id)}
              onChange={() => toggleOne(photo.id)}
              aria-label={`Seleziona foto ${photo.id}`}
            />
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-md">
              <SafeImage
                src={photo.foto_web}
                alt={photo.categoria}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">{photo.categoria}</p>
              <p className="text-xs text-muted">#{photo.id}</p>
            </div>
          </label>
        ))}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-muted">
              <th className="px-2 py-2">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  aria-label="Seleziona tutte"
                />
              </th>
              <th className="px-2 py-2">Anteprima</th>
              <th className="px-2 py-2">Categoria</th>
              <th className="px-2 py-2">ID</th>
            </tr>
          </thead>
          <tbody>
            {photos.map((photo) => (
              <tr key={photo.id} className="border-b border-border/60">
                <td className="px-2 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(photo.id)}
                    onChange={() => toggleOne(photo.id)}
                    aria-label={`Seleziona foto ${photo.id}`}
                  />
                </td>
                <td className="px-2 py-3">
                  <div className="relative h-16 w-24 overflow-hidden rounded-md bg-background">
                    <SafeImage
                      src={photo.foto_web}
                      alt={photo.categoria}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                </td>
                <td className="px-2 py-3">{photo.categoria}</td>
                <td className="px-2 py-3 text-muted">#{photo.id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
        </>
      ) : null}

      {photos.length === 0 ? (
        <p className="text-sm text-muted">Nessuna foto nel database.</p>
      ) : null}
    </section>
  );
}
