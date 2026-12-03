import { origenes, POR_FECHA } from './analisis';
import type { Relacion, Religion, Trazado } from './datos';

const ANCHO_CARRIL = 150;
const MARGEN = 110;

interface Intervalo { superior: number; inferior: number; }

/** Conserva las fechas y sitúa cada tradición cerca de su origen principal, sin franjas territoriales. */
export function trazarGenealogia(plano: Trazado, relaciones: Relacion[], vidasCompletas: boolean): Trazado {
  const padres = origenes(relaciones);
  const orden = [...plano.religiones].sort((a, b) => POR_FECHA(a, b) || a.id.localeCompare(b.id));
  const ocupados = new Map<number, Intervalo[]>();
  const carrilPorId = new Map<string, number>();
  const ladoSiguiente = new Map<string | undefined, number>();

  function colocar(r: Religion): number {
    const existente = carrilPorId.get(r.id);
    if (existente !== undefined) return existente;

    const padre = plano.porId.get(padres.get(r.id) ?? '');
    const centro = padre ? colocar(padre) : 0;
    const superior = Math.min(r.yFin, r.y - r.r) - 16;
    const inferior = r.y + r.r + 15 * r.lineas.length + 42;
    const libre = (carril: number) => {
      const intervalos = ocupados.get(carril);
      return !intervalos || (!vidasCompletas &&
        intervalos.every(i => inferior <= i.superior || superior >= i.inferior));
    };

    let carril = 0;
    if (carrilPorId.size) {
      // Los destinos del mismo padre alternan de lado cuando hay espacio a la misma distancia.
      const origen = padre?.id;
      const preferencia = ladoSiguiente.get(origen) ?? 1;
      for (let distancia = 1; ; distancia++) {
        const preferido = centro + distancia * preferencia;
        const alternativo = centro - distancia * preferencia;
        if (!libre(preferido) && !libre(alternativo)) continue;
        carril = libre(preferido) ? preferido : alternativo;
        ladoSiguiente.set(origen, -Math.sign(carril - centro));
        break;
      }
    }

    const intervalos = ocupados.get(carril) ?? [];
    intervalos.push({ superior, inferior });
    ocupados.set(carril, intervalos);
    carrilPorId.set(r.id, carril);
    return carril;
  }

  for (const r of orden) colocar(r);
  const extremos = [...ocupados.keys(), 0];
  const minimo = Math.min(...extremos), maximo = Math.max(...extremos);
  const religiones = plano.religiones.map(r => ({
    ...r, x: MARGEN + (carrilPorId.get(r.id)! - minimo) * ANCHO_CARRIL,
  }));
  return {
    ancho: (maximo - minimo) * ANCHO_CARRIL + 2 * MARGEN,
    regiones: [],
    religiones,
    porId: new Map(religiones.map(r => [r.id, r])),
  };
}
