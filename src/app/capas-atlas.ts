import { POR_FECHA } from './analisis';
import type { GrupoAspecto } from './aspectos';
import type { Region, Religion, Trazado } from './datos';

export interface ClasificacionCapas {
  niveles: GrupoAspecto[];
  color: string;
  familia: string;
}

export const PALETA_TIPOS = [
  '#9c8463', '#70a161', '#b48b45', '#ac7560', '#dc883f', '#9c66c4', '#468bdb', '#d26380',
  '#25a395', '#4b9e65', '#6882b7', '#d09642', '#8869c5', '#bc629f', '#6786a9', '#98745c',
];

interface Banda {
  grupo: GrupoAspecto;
  id: string;
  hijas: Map<string, Banda>;
  religiones: Religion[];
}

/** Quita regiones completas del plano territorial sin alterar los carriles de las regiones restantes. */
export function retirarTerritorios(plano: Trazado, ocultos: ReadonlySet<string>): Trazado {
  const desplazamiento = new Map<string, number>();
  let x = 0;
  const regiones = plano.regiones.flatMap(region => {
    if (ocultos.has(region.id)) return [];
    desplazamiento.set(region.id, x - region.x);
    const nueva = { ...region, x };
    x += region.ancho;
    return [nueva];
  });
  const religiones = plano.religiones.flatMap(r => {
    const dx = desplazamiento.get(r.region);
    return dx === undefined ? [] : [{ ...r, x: r.x + dx }];
  });
  return { ancho: Math.max(300, x), regiones, religiones, porId: new Map(religiones.map(r => [r.id, r])) };
}

/** Cada capa activa añade un nivel. Los carriles se reparten solo dentro de una hoja. */
export function trazarPorCapas(plano: Trazado, clasificacion: ReadonlyMap<string, ClasificacionCapas>,
                              completas: boolean, compararSinFechas?: (a: Religion, b: Religion) => number): Trazado {
  const raices = new Map<string, Banda>();
  const bandaPorId = new Map<string, string>();
  const franjas: Region[][] = [];
  const porId = new Map<string, Religion>();
  let x = 0;

  const filas = Math.max(1, Math.ceil(Math.sqrt(plano.religiones.length / 1.6)));
  const pasoX = 180, pasoY = 142;
  const sueltas: Religion[] = [];
  for (const r of plano.religiones) {
    const niveles = clasificacion.get(r.id)!.niveles;
    if (!niveles.length) sueltas.push(r);
    let actual = raices;
    const camino: string[] = [];
    for (const [i, grupo] of niveles.entries()) {
      camino.push(grupo.id);
      const banda: Banda = actual.get(grupo.id) ?? {
        grupo, id: camino.join('|'), hijas: new Map(), religiones: [],
      };
      actual.set(grupo.id, banda);
      actual = banda.hijas;
      if (i === 0) bandaPorId.set(r.id, banda.id);
      if (i === niveles.length - 1) banda.religiones.push(r);
    }
  }

  let filasOcupadas = 1;
  function colocarCuadricula(lista: Religion[]): void {
    const ordenadas = [...lista].sort(compararSinFechas);
    for (const [i, r] of ordenadas.entries()) {
      const y = (i % filas + .38) * pasoY;
      porId.set(r.id, { ...r, x: x + (Math.floor(i / filas) + .5) * pasoX, y, yFin: y });
    }
    x += Math.ceil(ordenadas.length / filas) * pasoX;
    filasOcupadas = Math.max(filasOcupadas, Math.min(filas, ordenadas.length));
  }

  function colocar(nodos: Map<string, Banda>, nivel: number): void {
    const fila = franjas[nivel] ?? (franjas[nivel] = []);
    for (const banda of [...nodos.values()].sort((a, b) => a.grupo.orden - b.grupo.orden)) {
      const desde = x;
      if (banda.hijas.size) {
        colocar(banda.hijas, nivel + 1);
      } else if (compararSinFechas) {
        colocarCuadricula(banda.religiones);
      } else {
        x += 68;
        const familias = new Map<string, Religion[]>();
        for (const r of banda.religiones) {
          const familia = clasificacion.get(r.id)!.familia;
          const lista = familias.get(familia) ?? [];
          lista.push(r);
          familias.set(familia, lista);
        }
        for (const [, lista] of [...familias.entries()].sort(([a], [b]) => Number(!a) - Number(!b) || a.localeCompare(b))) {
          const ocupados: number[] = [];
          for (const r of lista.sort((a, b) => a.yFin - b.yFin || POR_FECHA(a, b) || a.id.localeCompare(b.id))) {
            const libre = completas ? -1 : ocupados.findIndex(fin => fin < r.yFin - 18);
            const carril = libre < 0 ? ocupados.length : libre;
            ocupados[carril] = r.y + r.r + r.lineas.length * 15 + 45;
            porId.set(r.id, { ...r, x: x + carril * 143 });
          }
          x += ocupados.length * 143 + 32;
        }
        x += 40;
      }
      fila.push({ ...banda.grupo, id: banda.id, x: desde, ancho: x - desde });
    }
  }
  colocar(raices, 0);
  if (compararSinFechas) colocarCuadricula(sueltas);
  const religiones = plano.religiones.flatMap(r => {
    const actual = porId.get(r.id);
    return actual ? [actual] : [];
  });
  return {
    ancho: Math.max(300, x),
    alto: compararSinFechas ? filasOcupadas * pasoY : undefined,
    regiones: franjas[0] ?? [], franjas, religiones, porId, bandaPorId,
  };
}
