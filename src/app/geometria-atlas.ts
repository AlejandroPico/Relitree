import { proyectarCono, type Proyeccion, type Vector3 } from './geometria-cono';

const rad = Math.PI / 180;
const pasos = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

export function esfera(lon: number, lat: number, radio = 1): Vector3 {
  const horizontal = Math.cos(lat * rad) * radio;
  return { x: Math.sin(lon * rad) * horizontal, y: Math.sin(lat * rad) * radio,
    z: Math.cos(lon * rad) * horizontal };
}

export function tierraNaturalEarth(svg: string): Vector3[][] {
  const ruta = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('path')?.getAttribute('d');
  if (!ruta) return [];
  return [...ruta.matchAll(/M([^MZ]+)Z/gi)].flatMap(([, poligono]) => {
    const numeros = poligono.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    const puntos: Vector3[] = [];
    let ultimoX = -1, ultimoY = -1;
    for (let i = 0; i + 1 < numeros.length; i += 2) {
      const [x, y] = [numeros[i], numeros[i + 1]];
      if (puntos.length && (ultimoX - x) ** 2 + (ultimoY - y) ** 2 < 1.2) continue;
      puntos.push(esfera(x / 2 - 180, 83 - y / 2));
      ultimoX = x;
      ultimoY = y;
    }
    return puntos.length >= 3 ? [[...puntos, puntos[0]]] : [];
  });
}

export const RETICULA_GLOBO = [
  ...[-60, -30, 0, 30, 60].map(lat => pasos(100).map(t => esfera(-180 + 360 * t, lat))),
  ...Array.from({ length: 12 }, (_, i) => pasos(50).map(t => esfera(i * 30, -90 + 180 * t))),
];

export function arcoGlobo(a: Vector3, b: Vector3, relieve: number): Vector3[] {
  const coseno = Math.min(1, Math.max(-1, a.x * b.x + a.y * b.y + a.z * b.z));
  const angulo = Math.acos(coseno);
  const seno = Math.sin(angulo);
  return pasos(50).map(t => {
    const radio = 1.013 + Math.sin(Math.PI * t) * relieve;
    const aPeso = Math.sin((1 - t) * angulo) / seno, bPeso = Math.sin(t * angulo) / seno;
    return { x: radio * (a.x * aPeso + b.x * bPeso), y: radio * (a.y * aPeso + b.y * bPeso),
      z: radio * (a.z * aPeso + b.z * bPeso) };
  });
}

export function lazoGlobo(lon: number, lat: number, relieve: number): Vector3[] {
  return pasos(34).map(t => {
    const vuelta = t * Math.PI * 2;
    return esfera(lon + 6 * (1 - Math.cos(vuelta)), lat + 7 * Math.sin(vuelta),
      1.013 + Math.sin(Math.PI * t) * relieve);
  });
}

export function arcoEstratos(a: Vector3, b: Vector3): Vector3[] {
  return pasos(22).map(t => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t + Math.sin(Math.PI * t) * .11,
  }));
}

export interface CamaraAtlas {
  giro: number;
  inclinacion: number;
  zoom: number;
  panX: number;
  panY: number;
}

export function proyectarAtlas(c: CamaraAtlas, ancho: number, alto: number, globo: boolean) {
  const escala = c.zoom * Math.min(ancho / (globo ? 2.45 : 3.65), alto / (globo ? 2.45 : 3.25));
  return proyectarCono({ giro: c.giro, inclinacion: c.inclinacion, escala, objetivoY: 0,
    centroX: ancho / 2 + c.panX, centroY: alto / 2 + c.panY });
}

/** Las trayectorias elevadas se ocultan si su rayo visual pasa por el interior de la Tierra. */
export function visibleGlobo(p: Vector3, proyeccion: Proyeccion): boolean {
  const radio2 = p.x * p.x + p.y * p.y + p.z * p.z;
  return 6 * proyeccion.z >= 1 ||
    (radio2 - proyeccion.z ** 2) * 35 >= (6 - proyeccion.z) ** 2;
}

export function distanciaSegmento(x: number, y: number, a: Proyeccion, b: Proyeccion): number {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy) / ((dx * dx + dy * dy) || 1)));
  return Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
}
