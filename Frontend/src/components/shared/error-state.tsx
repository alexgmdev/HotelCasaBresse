/**
 * Estado visual de error reutilizable.
 *
 * Lo usamos cuando una sección no pudo cargar datos.
 */
type ErrorStateProps = {
  title?: string;
  description?: string;
};

export function ErrorState({
  title = "No se pudo cargar la información",
  description = "Verifica la conexión con el backend e inténtalo nuevamente.",
}: ErrorStateProps) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900">
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-red-700">{description}</p>
    </div>
  );
}