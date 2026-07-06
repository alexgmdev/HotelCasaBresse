"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminRoomItem, RoomImageItem } from "../types/dashboard.types";
import { dashboardApi } from "../services/dashboard-api";

type RoomImagesManagerProps = {
  room: AdminRoomItem;
};

type ImageDrafts = Record<
  string,
  {
    alt: string;
    sortOrder: string;
    saving: boolean;
  }
>;

export function RoomImagesManager({ room }: RoomImagesManagerProps) {
  const [images, setImages] = useState<RoomImageItem[]>(room.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alt, setAlt] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isCover, setIsCover] = useState(false);
  const [drafts, setDrafts] = useState<ImageDrafts>({});

  useEffect(() => {
    setImages(room.images ?? []);
  }, [room]);

  useEffect(() => {
  setDrafts((current) => {
    const nextDrafts: ImageDrafts = {};

    for (const image of images) {
      const existing = current[image.id];

      nextDrafts[image.id] = {
        alt: existing?.saving ? existing.alt : (image.alt ?? ""),
        sortOrder: existing?.saving
          ? existing.sortOrder
          : String(image.sortOrder ?? 0),
        saving: existing?.saving ?? false,
      };
    }

    return nextDrafts;
  });
}, [images]);

  async function refreshImages() {
    try {
      setLoading(true);
      const nextImages = await dashboardApi.getRoomImages(room.id);
      setImages(nextImages);
    } catch {
      toast.error("No se pudieron cargar las imágenes.");
    } finally {
      setLoading(false);
    }
  }

  function updateDraft(
    imageId: string,
    patch: Partial<ImageDrafts[string]>
  ) {
    setDrafts((current) => ({
      ...current,
      [imageId]: {
        ...current[imageId],
        ...patch,
      },
    }));
  }

  async function handleUpload(file: File | null) {
    if (!file) return;

    try {
      setUploading(true);

      await dashboardApi.uploadRoomImage({
        roomId: room.id,
        file,
        alt: alt || undefined,
        sortOrder: Number(sortOrder || 0),
        isCover,
      });

      setAlt("");
      setSortOrder("0");
      setIsCover(false);

      await refreshImages();
      toast.success("Imagen subida correctamente.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo subir la imagen."
      );
    } finally {
      setUploading(false);
    }
  }

async function handleSaveMetadata(image: RoomImageItem) {
  const draft = drafts[image.id];
  if (!draft) return;

  try {
    updateDraft(image.id, { saving: true });

    const nextAlt = draft.alt.trim();
    const nextSortOrder = Number(draft.sortOrder || 0);

    await dashboardApi.updateRoomImage(room.id, image.id, {
      alt: nextAlt,
      sortOrder: nextSortOrder,
    });

    setImages((current) =>
      current.map((item) =>
        item.id === image.id
          ? {
              ...item,
              alt: nextAlt,
              sortOrder: nextSortOrder,
            }
          : item
      )
    );

    setDrafts((current) => ({
      ...current,
      [image.id]: {
        alt: nextAlt,
        sortOrder: String(nextSortOrder),
        saving: false,
      },
    }));

    await refreshImages();
    toast.success("Metadata de imagen actualizada.");
  } catch (err) {
    updateDraft(image.id, { saving: false });

    toast.error(
      err instanceof Error
        ? err.message
        : "No se pudo actualizar la imagen."
    );
  }
}
  async function handleMove(image: RoomImageItem, direction: "up" | "down") {
    const ordered = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
    const currentIndex = ordered.findIndex((item) => item.id === image.id);

    if (currentIndex === -1) return;

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= ordered.length) return;

    const current = ordered[currentIndex];
    const target = ordered[targetIndex];

    try {
      await Promise.all([
        dashboardApi.updateRoomImage(room.id, current.id, {
          alt: current.alt ?? "",
          sortOrder: target.sortOrder,
        }),
        dashboardApi.updateRoomImage(room.id, target.id, {
          alt: target.alt ?? "",
          sortOrder: current.sortOrder,
        }),
      ]);

      await refreshImages();
      toast.success("Orden de imágenes actualizado.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "No se pudo reordenar la galería."
      );
    }
  }

  async function handleSetCover(imageId: string) {
    try {
      await dashboardApi.setRoomCoverImage(room.id, imageId);
      await refreshImages();
      toast.success("Imagen de portada actualizada.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "No se pudo cambiar la portada."
      );
    }
  }

  async function handleDelete(imageId: string) {
    const confirmed = window.confirm(
      "¿Seguro que quieres eliminar esta imagen?"
    );

    if (!confirmed) return;

    try {
      await dashboardApi.deleteRoomImage(room.id, imageId);
      await refreshImages();
      toast.success("Imagen eliminada correctamente.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "No se pudo eliminar la imagen."
      );
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4">
      <div>
        <h4 className="text-sm font-semibold text-neutral-900">
          Imágenes de la habitación
        </h4>
        <p className="mt-1 text-sm text-neutral-500">
          Sube imágenes, corrige metadata, cambia portada y ajusta el orden.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field>
          <Label>Archivo</Label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="input"
            onChange={(e) => handleUpload(e.target.files?.[0] ?? null)}
            disabled={uploading}
          />
        </Field>

        <Field>
          <Label>Alt inicial</Label>
          <input
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            className="input"
            placeholder="Vista de la habitación"
          />
        </Field>

        <Field>
          <Label>Sort order inicial</Label>
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="input"
          />
        </Field>

        <label className="flex items-center gap-3 rounded-xl border border-neutral-200 px-4 py-3">
          <input
            type="checkbox"
            checked={isCover}
            onChange={(e) => setIsCover(e.target.checked)}
          />
          <div>
            <p className="text-sm font-medium text-neutral-900">
              Marcar como portada al subir
            </p>
            <p className="text-xs text-neutral-500">
              Reemplaza la portada actual.
            </p>
          </div>
        </label>
      </div>

      {uploading && (
        <p className="text-sm text-neutral-500">Subiendo imagen...</p>
      )}

      {loading ? (
        <p className="text-sm text-neutral-500">Cargando imágenes...</p>
      ) : images.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50 p-6 text-sm text-neutral-500">
          Esta habitación todavía no tiene imágenes.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {[...images]
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((image, index, ordered) => {
              const draft = drafts[image.id];

              return (
                <article
                  key={image.id}
                  className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50"
                >
                  <div className="aspect-[4/3] bg-neutral-100">
                    <img
                      src={image.url}
                      alt={draft?.alt || image.alt || room.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-neutral-900">
                        Imagen #{index + 1}
                      </p>

                      {image.isCover && (
                        <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800">
                          Portada
                        </span>
                      )}
                    </div>

                    <Field>
                      <Label>Alt</Label>
                      <input
                        type="text"
                        value={draft?.alt ?? ""}
                        onChange={(e) =>
                          updateDraft(image.id, { alt: e.target.value })
                        }
                        className="input"
                        placeholder="Describe la imagen"
                      />
                    </Field>

                    <Field>
                      <Label>Sort order</Label>
                      <input
                        type="number"
                        min={0}
                        value={draft?.sortOrder ?? "0"}
                        onChange={(e) =>
                          updateDraft(image.id, { sortOrder: e.target.value })
                        }
                        className="input"
                      />
                    </Field>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveMetadata(image)}
                        disabled={draft?.saving}
                        className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
                      >
                        {draft?.saving ? "Guardando..." : "Guardar"}
                      </button>

                      {!image.isCover && (
                        <button
                          type="button"
                          onClick={() => handleSetCover(image.id)}
                          className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
                        >
                          Marcar portada
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleMove(image, "up")}
                        disabled={index === 0}
                        className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40"
                      >
                        Subir
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMove(image, "down")}
                        disabled={index === ordered.length - 1}
                        className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-40"
                      >
                        Bajar
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(image.id)}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
        </div>
      )}
    </section>
  );
}

function Field({ children }: { children: React.ReactNode }) {
  return <div className="space-y-1.5">{children}</div>;
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-sm font-medium text-neutral-700">
      {children}
    </label>
  );
}