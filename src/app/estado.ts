import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Datos, Relacion, Religion } from './datos';

import { VISTAS_CON_GROSOR_FIELES, VISTAS_CON_INFLUENCIAS, Visualizacion } from './vistas';
import { trazarGenealogia } from './trazado-genealogico';

interface EnlaceEnciclopedia {
  id: string;
  seccion: string;
}

interface VisitaEnciclopedia extends EnlaceEnciclopedia {
  titulo: string;
  profundidad: number;
  clave: string;
}

function visitaDe(estado: unknown): VisitaEnciclopedia | null {
  if (!estado || typeof estado !== 'object' || !('relitreeArticulo' in estado)) return null;
  const visita = estado.relitreeArticulo as Partial<VisitaEnciclopedia> | null;
  if (typeof visita?.id !== 'string' || typeof visita.titulo !== 'string' || typeof visita.clave !== 'string'
    || typeof visita.profundidad !== 'number' || !Number.isSafeInteger(visita.profundidad)
    || visita.profundidad <= 0) return null;
  return { ...visita as Omit<VisitaEnciclopedia, 'seccion'>, seccion: visita.seccion ?? '' };
}

const PREFIJO_ENCICLOPEDIA = '#enciclopedia/';

export function fragmentoArticulo(id: string, seccion = ''): string {
  const ruta = id.split('/').map(parte => encodeURIComponent(parte)).join('/');
  return PREFIJO_ENCICLOPEDIA + ruta + (seccion ? '?seccion=' + encodeURIComponent(seccion) : '');
}

function enlaceDe(hash: string): EnlaceEnciclopedia | null {
  if (!hash.startsWith(PREFIJO_ENCICLOPEDIA)) return null;
  const [ruta, consulta] = hash.slice(PREFIJO_ENCICLOPEDIA.length).split('?', 2);
  try {
    const id = decodeURIComponent(ruta);
    return id ? { id, seccion: new URLSearchParams(consulta).get('seccion') ?? '' } : null;
  } catch {
    return null;
  }
}

export interface Vista { k: number; tx: number; ty: number; w: number; h: number; }

/** Estado compartido de la interfaz: selección, filtros, capas y vista del lienzo. */
@Injectable({ providedIn: 'root' })
export class Estado {
  private datos = inject(Datos);
  readonly seleccion = signal<string | null>(null);
  readonly relacion = signal<Relacion | null>(null);
  readonly vista = signal<Vista>({ k: 1, tx: 0, ty: 0, w: 0, h: 0 });
  readonly irA = signal<{ id: string; n: number } | null>(null);
  private readonly visitaActiva = signal<VisitaEnciclopedia | null>(null);
  readonly visitaEnciclopedia = this.visitaActiva.asReadonly();
  readonly enciclopedia = computed(() => this.visitaActiva()?.id ?? null);
  readonly posicionesEnciclopedia = new Map<string, number>();
  readonly visualizacion = signal<Visualizacion>('columnas');
  readonly porTerritorios = computed(() => this.visualizacion() === 'columnas');
  readonly radial = computed(() => this.visualizacion() === 'radial');
  readonly esCono = computed(() => this.visualizacion() === 'cono');
  readonly esLienzo = computed(() => this.porTerritorios() || this.radial() || this.esCono());
  readonly admiteArbolSinTerritorios = computed(() => this.porTerritorios() || this.esCono());
  readonly admiteFuentesCono = computed(() => this.esCono() &&
    this.datos.relaciones.some(r => !r.principal && r.clase !== 'influencia'));
  readonly admiteInfluencias = computed(() => VISTAS_CON_INFLUENCIAS.has(this.visualizacion()));
  readonly admiteGrosorFieles = computed(() => VISTAS_CON_GROSOR_FIELES.has(this.visualizacion()));
  readonly admiteExtintas = computed(() => this.visualizacion() !== 'demografia');

  readonly regionesOff = signal<Set<string>>(new Set());
  readonly tiposOff = signal<Set<string>>(new Set());
  readonly impMin = signal(1);
  readonly capaInfluencias = signal(true);
  readonly capaGrosorFieles = signal(false);
  readonly escalaGrosorFieles = computed(() => {
    if (!this.capaGrosorFieles() || !this.datos.listo()) return null;
    const maximo = Math.max(1, ...this.datos.religiones.map(r => r.fieles ?? 0));
    // La raíz cuadrada comprime las diferencias entre órdenes de magnitud.
    return (fieles: number | null) => Math.sqrt(Math.min(1, Math.max(0, fieles ?? 0) / maximo));
  });
  readonly capaExtintas = signal(true);
  readonly capaRejilla = signal(true);
  readonly capaPuentes = signal(true);
  readonly capaFuentesCono = signal(true);
  private readonly capaSinTerritorios = signal(false);
  private readonly capaConoSinTerritorios = signal(false);
  readonly arbolSinTerritorios = computed(() =>
    this.esCono() ? this.capaConoSinTerritorios() : this.porTerritorios() && this.capaSinTerritorios());
  private readonly pasoVertical = computed(() => 48 / this.vista().k);
  readonly marcasTiempo = computed(() => this.datos.marcasUniformes(this.pasoVertical()));
  readonly vidasCompletas = signal(false);
  readonly trazado = computed(() => {
    const completas = this.vidasCompletas(), plano = this.datos.trazado(completas);
    return this.arbolSinTerritorios() ? trazarGenealogia(plano, this.datos.relaciones, completas) : plano;
  });

  readonly ocultos = computed(() => {
    const reg = this.regionesOff(), tip = this.tiposOff(), imp = this.impMin();
    const ext = !this.admiteExtintas() || this.capaExtintas();
    const s = new Set<string>();
    for (const r of this.datos.religiones)
      if (reg.has(r.region) || tip.has(r.tipo) || r.importancia < imp || (!ext && r.fin !== null)) s.add(r.id);
    return s;
  });

  /** Tradiciones emparentadas con la selección: todo el linaje ascendente, todo el árbol que desciende de ella e influencias directas. */
  readonly foco = computed<Set<string> | null>(() => {
    const rel = this.relacion();
    if (rel) return new Set([rel.origen, rel.destino]);
    const id = this.seleccion();
    if (!id) return null;
    const s = new Set<string>([id]);
    let actual: string | undefined = id;
    while (actual) {
      const p: Relacion | undefined = this.datos.relaciones.find((r) => r.destino === actual && r.principal);
      actual = p?.origen;
      if (actual) s.add(actual);
    }
    const fuentes = !this.esCono() || this.capaFuentesCono();
    const cola = [id];
    while (cola.length) {
      const x = cola.pop()!;
      for (const r of this.datos.relaciones)
        if (r.origen === x && r.clase !== 'influencia' && (r.principal || fuentes) && !s.has(r.destino)) {
          s.add(r.destino);
          cola.push(r.destino);
        }
    }
    const influencias = this.capaInfluencias();
    for (const r of this.datos.relaciones) {
      if (r.clase === 'influencia' ? !influencias : !r.principal && !fuentes) continue;
      if (r.origen === id) s.add(r.destino);
      if (r.destino === id) s.add(r.origen);
    }
    return s;
  });

  constructor() {
    this.restaurarArticulo();
    const volver = () => this.restaurarArticulo();
    window.addEventListener('popstate', volver);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('popstate', volver));
  }

  private restaurarArticulo() {
    const enlace = enlaceDe(location.hash);
    const guardada = visitaDe(history.state);
    if (guardada && enlace?.id === guardada.id && enlace.seccion === guardada.seccion) {
      this.visitaActiva.set(guardada);
    } else if (guardada && !location.hash) {
      history.replaceState(history.state, '', fragmentoArticulo(guardada.id, guardada.seccion));
      this.visitaActiva.set(guardada);
    } else {
      this.visitaActiva.set(null);
      if (enlace) {
        // El enlace directo conserva una entrada del atlas a la que volver al cerrar.
        history.replaceState({ ...history.state, relitreeArticulo: null }, '', location.pathname + location.search);
        this.abrirArticulo(enlace.id, '', enlace.seccion);
      }
    }
  }

  abrirArticulo(id: string, titulo = '', seccion = '') {
    id = this.datos.destinoArticulo(id);
    const anterior = this.visitaActiva();
    if (id === anterior?.id && seccion === anterior.seccion) return;
    const visita = {
      id, titulo, seccion, profundidad: (anterior?.profundidad ?? 0) + 1,
      clave: crypto.randomUUID(),
    };
    history.pushState({ ...history.state, relitreeArticulo: visita }, '', fragmentoArticulo(id, seccion));
    this.visitaActiva.set(visita);
  }

  volverArticulo() {
    if (this.visitaActiva()) history.back();
  }

  cerrarEnciclopedia() {
    const visita = this.visitaActiva();
    if (visita) history.go(-visita.profundidad);
  }

  elegir(r: Religion | string | null, volar = false): void {
    const id = typeof r === 'string' ? r : r?.id ?? null;
    this.relacion.set(null);
    this.seleccion.set(id);
    if (id && volar) this.irA.set({ id, n: Date.now() });
  }
  elegirRelacion(r: Relacion): void { this.seleccion.set(null); this.relacion.set(r); }
  mostrarArbolSinTerritorios(activo: boolean): void {
    (this.esCono() ? this.capaConoSinTerritorios : this.capaSinTerritorios).set(activo);
  }
  mostrarFuentesCono(activas: boolean): void {
    this.capaFuentesCono.set(activas);
    const relacion = this.relacion();
    if (!activas && relacion && !relacion.principal && relacion.clase !== 'influencia') this.relacion.set(null);
  }
  mostrarInfluencias(activas: boolean): void {
    this.capaInfluencias.set(activas);
    if (!activas && this.relacion()?.clase === 'influencia') this.relacion.set(null);
  }
  alternar(conj: typeof this.regionesOff, id: string): void {
    const s = new Set(conj()); s.has(id) ? s.delete(id) : s.add(id); conj.set(s);
  }
}
