import { AdminRoomItem } from "../types/dashboard.types";
import { formatCurrencyCop } from "@/lib/formatters";

type RoomFilterValue =
  | "all"
  | "active"
  | "inactive"
  | "with-images"
  | "without-images";

type RoomsTableProps = {
  rooms: AdminRoomItem[];
  refreshing?: boolean;
  query: string;
  statusFilter: RoomFilterValue;
  onQueryChange: (value: string) => void;
  onStatusFilterChange: (value: RoomFilterValue) => void;
  onCreate: () => void;
  onEdit: (room: AdminRoomItem) => void;
  onDelete: (room: AdminRoomItem) => void;
};

export function RoomsTable({
  rooms,
  refreshing = false,
  query,
  statusFilter,
  onQueryChange,
  onStatusFilterChange,
  onCreate,
  onEdit,
  onDelete,
}: RoomsTableProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="space-y-4 border-b border-neutral-200 px-5 py-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Inventario de habitaciones
            </h2>
            <p className="mt-1 text-sm text-neutral-500">
              {rooms.length} resultados
              {refreshing ? " · actualizando..." : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={onCreate}
            className="rounded-xl bg-neutral-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-neutral-800"
          >
            Nueva habitación
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px]">
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar por nombre, slug o descripción..."
            className="input"
          />

          <select
            value={statusFilter}
            onChange={(e) =>
              onStatusFilterChange(e.target.value as RoomFilterValue)
            }
            className="input"
          >
            <option value="all">Todas</option>
            <option value="active">Activas</option>
            <option value="inactive">Inactivas</option>
            <option value="with-images">Con imágenes</option>
            <option value="without-images">Sin imágenes</option>
          </select>
        </div>
      </div>

      {rooms.length === 0 ? (
        <div className="px-5 py-10">
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 p-8 text-center">
            <h3 className="text-base font-semibold text-neutral-800">
              No se encontraron habitaciones
            </h3>
            <p className="mt-2 text-sm text-neutral-500">
              Ajusta la búsqueda o los filtros para ver otros resultados.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-neutral-50">
              <tr className="border-b border-neutral-200 text-left">
                <th className="px-5 py-3 font-medium text-neutral-500">Portada</th>
                <th className="px-5 py-3 font-medium text-neutral-500">Habitación</th>
                <th className="px-5 py-3 font-medium text-neutral-500">Slug</th>
                <th className="px-5 py-3 font-medium text-neutral-500">Capacidad</th>
                <th className="px-5 py-3 font-medium text-neutral-500">Precio base</th>
                <th className="px-5 py-3 font-medium text-neutral-500">Estado</th>
                <th className="px-5 py-3 font-medium text-neutral-500">Imágenes</th>
                <th className="px-5 py-3 font-medium text-neutral-500">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {rooms.map((room) => {
                const coverImage =
                  room.images.find((image) => image.isCover) ?? room.images[0] ?? null;

                return (
                  <tr
                    key={room.id}
                    className="border-b border-neutral-100 transition hover:bg-neutral-50/70"
                  >
                    <td className="px-5 py-4">
                      {coverImage ? (
                        <div className="h-14 w-20 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
                          <img
                            src={coverImage.url}
                            alt={coverImage.alt || room.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex h-14 w-20 items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-neutral-50 text-[11px] font-medium uppercase tracking-wide text-neutral-400">
                          Sin foto
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        <p className="font-medium text-neutral-900">{room.name}</p>
                        <p className="text-xs text-neutral-500">
                          {room.shortDescription || "Sin descripción corta"}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-neutral-700">{room.slug}</td>

                    <td className="px-5 py-4 text-neutral-700">
                      {room.capacity} huéspedes
                    </td>

                    <td className="px-5 py-4 font-medium text-neutral-900">
                      {formatCurrencyCop(Number(room.basePriceCop ?? 0))}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                          room.isActive
                            ? "border border-emerald-200 bg-emerald-100 text-emerald-800"
                            : "border border-neutral-300 bg-neutral-200 text-neutral-700"
                        }`}
                      >
                        {room.isActive ? "Activa" : "Inactiva"}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-neutral-700">
                      <div className="space-y-1">
                        <p>{room.images.length}</p>
                        <p className="text-xs text-neutral-500">
                          {room.images.some((image) => image.isCover)
                            ? "Con portada"
                            : "Sin portada"}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onEdit(room)}
                          className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(room)}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}