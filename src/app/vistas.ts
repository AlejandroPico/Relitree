export const VISTAS = [
  'columnas', 'radial', 'cronologia', 'familias', 'grafo', 'linajes',
  'mapa', 'corte', 'arcos', 'matriz', 'paralelas', 'demografia', 'cono',
] as const;

export type Visualizacion = typeof VISTAS[number];

/** Vistas que dibujan o cuentan las influencias como relaciones. */
export const VISTAS_CON_INFLUENCIAS: ReadonlySet<Visualizacion> = new Set([
  'columnas', 'radial', 'grafo', 'linajes', 'arcos', 'matriz', 'cono',
]);
