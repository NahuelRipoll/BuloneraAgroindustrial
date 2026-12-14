"use client";

export function CatalogUnavailable() {
  return (
    <div className="card empty-state" role="alert">
      <p>No pudimos cargar el catálogo. Volvé a intentarlo en unos instantes.</p>
      <button className="button" onClick={() => window.location.reload()}>Reintentar</button>
    </div>
  );
}
