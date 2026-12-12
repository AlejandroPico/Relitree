import type { Region, Relacion, Religion, Trazado } from './datos';

export const VUELTA = 2 * Math.PI;
const RADIO_BASE = .035;
const RADIO_SUPERIOR = 1.05;
const ALTURA = 2.15;

export interface Vector3 { x: number; y: number; z: number; }
export interface Proyeccion { x: number; y: number; z: number; escala: number; }
export interface SectorCono { region: Region; desde: number; hasta: number; }
export interface NodoCono { r: Religion; angulo: number; punto: Vector3; }
export interface TrazoCono {
  id: string;
  clase: 'vida' | 'extension' | 'rama' | 'fuente' | 'influencia';
  puntos: Vector3[];
  relacion?: Relacion;
}
export interface EscenaCono {
  sectores: SectorCono[];
  subsectores: SectorCono[][];
  nodos: Map<string, NodoCono>;
  trazos: TrazoCono[];
  superficie: (angulo: number, y: number, relieve?: number) => Vector3;
}
export interface LimitesTiempo { presente: number; pasado: number; }
export interface CamaraCono {
  giro: number; inclinacion: number; escala: number; centroX: number; centroY: number; objetivoY: number;
}

const acotar = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const giroCorto = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Proyección en perspectiva tras girar el mundo alrededor del eje de tiempo e inclinar la cámara. */
export function proyectarCono(camara: CamaraCono): (p: Vector3) => Proyeccion {
  const sg = Math.sin(camara.giro), cg = Math.cos(camara.giro);
  const si = Math.sin(camara.inclinacion), ci = Math.cos(camara.inclinacion);
  return p => {
    const x = p.x * cg + p.z * sg, z = -p.x * sg + p.z * cg;
    const y = p.y - camara.objetivoY;
    const altura = y * ci - z * si, profundidad = y * si + z * ci;
    const escala = camara.escala * 6 / (6 - profundidad);
    return { x: camara.centroX + x * escala, y: camara.centroY - altura * escala, z: profundidad, escala };
  };
}

export function dibujarCono(plano: Trazado, relaciones: Relacion[], limites: LimitesTiempo,
                            yCalendario: ((anio: number) => number) | null,
                            ocultosParaPuentes: ReadonlySet<string> | null): EscenaCono {
  const { presente, pasado } = limites;
  const holgura = Math.max(1, pasado - presente);
  const superficie = (angulo: number, y: number, relieve = 0): Vector3 => {
    const avance = acotar((pasado - y) / holgura, 0, 1);
    const radio = (yCalendario ? RADIO_BASE + (RADIO_SUPERIOR - RADIO_BASE) * avance : RADIO_SUPERIOR) + relieve;
    return { x: radio * Math.sin(angulo), y: (avance - .5) * ALTURA, z: radio * Math.cos(angulo) };
  };

  const paso = VUELTA / Math.max(1, plano.regiones.length);
  const sectores = plano.regiones.map((region, i) => ({
    region,
    desde: plano.bandaPorId ? VUELTA * region.x / plano.ancho : i * paso,
    hasta: plano.bandaPorId ? VUELTA * (region.x + region.ancho) / plano.ancho : (i + 1) * paso,
  }));
  const subsectores = (plano.franjas ?? []).slice(1).map(fila => fila.map(region => ({
    region, desde: VUELTA * region.x / plano.ancho, hasta: VUELTA * (region.x + region.ancho) / plano.ancho,
  })));
  const porRegion = new Map(sectores.map(s => [s.region.id, s]));
  const nodos = new Map<string, NodoCono>();
  for (const r of plano.religiones) {
    const sector = porRegion.get(plano.bandaPorId?.get(r.id) ?? r.region);
    const angulo = sector
      ? sector.desde + (sector.hasta - sector.desde) * (.035 + .93 * (r.x - sector.region.x) / sector.region.ancho)
      : VUELTA * (r.x / Math.max(1, plano.ancho) - .5);
    nodos.set(r.id, { r, angulo, punto: superficie(angulo, r.y) });
  }

  const trazos: TrazoCono[] = [];
  const huecos = new Map<string, number[]>();
  const candidatos = ocultosParaPuentes
    ? [...nodos.values()].filter(({ r }) => r.y - r.yFin > 1 && !ocultosParaPuentes.has(r.id))
    : [];
  for (const relacion of relaciones) {
    const origen = nodos.get(relacion.origen), destino = nodos.get(relacion.destino);
    if (!origen || !destino) continue;
    const { r: a, angulo } = origen, { r: b } = destino;
    const delta = giroCorto(destino.angulo - angulo);
    const clase = relacion.principal ? 'rama' : relacion.clase === 'influencia' ? 'influencia' : 'fuente';
    const salida = Math.min(a.y, Math.max(a.yFin, b.y));
    const inicio = clase === 'rama' ? Math.min(a.y, salida + Math.min(115, Math.abs(delta) * 145)) : salida;
    const yEn = (t: number) => inicio + (b.y - inicio) * t * (2 - t);

    const cruces: number[] = [];
    if (ocultosParaPuentes && clase !== 'influencia' && Math.abs(delta) > .035 && !ocultosParaPuentes.has(a.id) && !ocultosParaPuentes.has(b.id)) {
      for (const { r, angulo: eje } of candidatos) {
        if (r.id === a.id || r.id === b.id) continue;
        const t = giroCorto(eje - angulo) / delta, y = yEn(t);
        if (t <= .045 || t >= .955 || y <= r.yFin + 8 || y >= r.y - 8) continue;
        cruces.push(t);
        const cortes = huecos.get(r.id) ?? [];
        cortes.push(y);
        huecos.set(r.id, cortes);
      }
    }

    const pasos = Math.max(4, Math.ceil(Math.abs(delta) * 13));
    const tiempos = new Set(Array.from({ length: pasos + 1 }, (_, i) => i / pasos));
    const semiAncho = .019 / Math.max(.25, Math.abs(delta));
    for (const cruce of cruces) {
      tiempos.add(cruce);
      tiempos.add(acotar(cruce - semiAncho, 0, 1));
      tiempos.add(acotar(cruce + semiAncho, 0, 1));
    }
    const puntos = [...tiempos].sort((a, b) => a - b).map(t => {
      let relieve = 0;
      for (const cruce of cruces) {
        const d = (t - cruce) / semiAncho;
        relieve = Math.max(relieve, .033 * (1 - d * d));
      }
      return superficie(angulo + delta * t, yEn(t), relieve);
    });
    trazos.push({ id: b.id, clase, puntos, relacion });
  }

  if (!yCalendario) return { sectores, subsectores, nodos, trazos, superficie };
  for (const { r, angulo } of nodos.values()) {
    const corte = Math.min(r.y, Math.max(r.yFin, r.fin === null ? presente : yCalendario(r.fin)));
    const centros = (huecos.get(r.id) ?? []).sort((a, b) => b - a);
    const intervalo = (desde: number, hasta: number, clase: 'vida' | 'extension') => {
      let y = desde;
      const agregar = (a: number, b: number) => {
        if (a - b > .5) trazos.push({ id: r.id, clase, puntos: [superficie(angulo, a), superficie(angulo, b)] });
      };
      for (const marca of centros) {
        if (marca - 16 >= y || marca + 16 <= hasta) continue;
        agregar(y, Math.min(y, marca + 16));
        y = Math.max(hasta, Math.min(y, marca - 16));
      }
      agregar(y, hasta);
    };
    intervalo(r.y, corte, 'vida');
    intervalo(corte, r.yFin, 'extension');
  }
  return { sectores, subsectores, nodos, trazos, superficie };
}
