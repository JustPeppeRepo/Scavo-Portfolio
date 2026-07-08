"use client";

import Image from "next/image";
import { useActionState, useMemo, useState } from "react";
import {
  deletePhotos,
  updatePhotoCategory,
  type PhotoActionState,
} from "@/actions/admin/photos";
import type { Photo } from "@/lib/types";

const initialState: PhotoActionState = {};

export function AdminPhotoTable({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [bulkCategoria, setBulkCategoria] = useState("");
  const [deleteState, deleteAction, deletePending] = useActionState(
    deletePhotos,
    initialState
  );
  const [updateState, updateAction, updatePending] = useActionState(
    updatePhotoCategory,
    initialState
  );

  const categories = useMemo(
    () => [...new Set(photos.map((p) => p.categoria))].sort(),
    [photos]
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
    <section className="rounded-2xl border border-border bg-surface p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl">Galleria ({photos.length})</h2>
        {selected.size > 0 ? (
          <span className="text-sm text-muted">{selected.size} selezionate</span>
        ) : null}
      </div>

      {selected.size > 0 ? (
        <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-border bg-background p-4">
          <label className="block space-y-1 text-sm">
            <span>Nuova categoria (bulk)</span>
            <input
              list="admin-categories"
              value={bulkCategoria}
              onChange={(e) => setBulkCategoria(e.target.value)}
              className="min-w-[12rem] rounded-lg border border-border bg-surface px-3 py-2"
            />
            <datalist id="admin-categories">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>

          <form action={updateAction}>
            <input type="hidden" name="ids" value={selectedIds.join(",")} />
            <input type="hidden" name="categoria" value={bulkCategoria} />
            <button
              type="submit"
              disabled={updatePending || !bulkCategoria.trim()}
              className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50"
            >
              Applica categoria
            </button>
          </form>

          <form
            action={deleteAction}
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
              className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              Elimina selezionate
            </button>
          </form>
        </div>
      ) : null}

      {deleteState.error || updateState.error ? (
        <p className="mb-3 text-sm text-red-600" role="alert">
          {deleteState.error ?? updateState.error}
        </p>
      ) : null}
      {deleteState.success || updateState.success ? (
        <p className="mb-3 text-sm text-green-700" role="status">
          {deleteState.success ?? updateState.success}
        </p>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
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
                    <Image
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

      {photos.length === 0 ? (
        <p className="text-sm text-muted">Nessuna foto nel database.</p>
      ) : null}
    </section>
  );
}
