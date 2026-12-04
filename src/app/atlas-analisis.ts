import type { Relacion, Religion } from './datos';
import { ascendencia, origenes } from './analisis';

export const EPOCAS_ATLAS = [
  { id: 'epocaPrehistoria', desde: -Infinity },
  { id: 'epocaAntiguedad', desde: -3000 },
  { id: 'epocaTardoantigua', desde: 300 },
  { id: 'epocaMedieval', desde: 650 },
  { id: 'epocaModerna', desde: 1500 },
  { id: 'epocaContemporanea', desde: 1800 },
] as const;

export function epocaDe(anio: number): number {
  for (let i = EPOCAS_ATLAS.length - 1; i > 0; i--) {
    if (anio >= EPOCAS_ATLAS[i].desde) return i;
  }
  return 0;
}

// Centros orientativos de los territorios del catálogo, compartidos con el mapa plano.
export const MARCADORES: Record<string, [number, number, number, number]> = {
  afr: [19, 2, 0, 21], eur: [12, 51, -10, -20], opr: [41, 33, -8, 22],
  asn: [82, 57, 0, -20], asm: [77, 22, 9, 21], aso: [117, 36, 9, -17],
  sea: [105, 2, 7, 21], oce: [148, -25, 0, 23], nam: [-105, 46, 0, -21],
  mes: [-90, 16, 0, -18], sam: [-60, -16, 0, 23],
};

export const CONJUNTOS = new Set(['cristianismo', 'islam', 'judaismo', 'hinduismo', 'budismo',
  'sijismo', 'jainismo', 'bahai', 'taoismo', 'sinto', 'confucianismo', 'zoroastrismo']);

export interface HazAtlas {
  id: string;
  a: string;
  b: string;
  influencia: boolean;
  relaciones: Relacion[];
}

export function enlacesVisibles(relaciones: Relacion[], visibles: ReadonlySet<string>, influencias: boolean): Relacion[] {
  return relaciones.filter(r => visibles.has(r.origen) && visibles.has(r.destino) &&
    (influencias || r.clase !== 'influencia'));
}

export function agruparEnlaces(relaciones: Relacion[], clave: (id: string) => string): HazAtlas[] {
  const grupos = new Map<string, HazAtlas>();
  for (const r of relaciones) {
    const a = clave(r.origen), b = clave(r.destino), influencia = r.clase === 'influencia';
    const id = JSON.stringify([a, b, influencia]);
    let grupo = grupos.get(id);
    if (!grupo) {
      grupo = { id, a, b, influencia, relaciones: [] };
      grupos.set(id, grupo);
    }
    grupo.relaciones.push(r);
  }
  return [...grupos.values()];
}

/** La familia de referencia es la entrada general más cercana de la cadena principal. */
export function familiasAtlas(relaciones: Relacion[], porId: ReadonlyMap<string, Religion>): Map<string, string> {
  const padres = origenes(relaciones);
  return new Map([...porId.values()].map(r => {
    const camino = ascendencia(r.id, padres, porId);
    const familia = camino.reverse().find(a => CONJUNTOS.has(a.id));
    return [r.id, familia?.id ?? '@' + r.region];
  }));
}
