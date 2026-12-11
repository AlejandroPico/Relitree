export const VISTAS = [
  'columnas', 'radial', 'cronologia', 'familias', 'grafo', 'linajes',
  'mapa', 'corte', 'arcos', 'matriz', 'paralelas', 'demografia', 'cono',
  'antiguedad', 'aluvial', 'globo', 'estratos',
] as const;

export type Visualizacion = typeof VISTAS[number];

export const VISTAS_CON_AGRUPACION_ASPECTOS: ReadonlySet<Visualizacion> = new Set([
  'columnas', 'radial', 'cono', 'cronologia', 'corte', 'matriz', 'aluvial', 'paralelas',
]);

/** Vistas que dibujan o cuentan las influencias como relaciones. */
export const VISTAS_CON_INFLUENCIAS: ReadonlySet<Visualizacion> = new Set([
  'columnas', 'radial', 'grafo', 'linajes', 'arcos', 'matriz', 'cono', 'aluvial', 'globo', 'estratos',
]);

/** Vistas con líneas de vida o conexiones que admiten un grosor por población. */
export const VISTAS_CON_GROSOR_FIELES: ReadonlySet<Visualizacion> = new Set([
  'columnas', 'radial', 'cono', 'cronologia', 'linajes', 'grafo', 'arcos', 'estratos',
]);
