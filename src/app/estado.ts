import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Datos, Relacion, Religion } from './datos';

import { VISTAS_CON_AGRUPACION_ASPECTOS, VISTAS_CON_GROSOR_FIELES, VISTAS_CON_INFLUENCIAS, Visualizacion } from './vistas';
import { trazarGenealogia } from './trazado-genealogico';
import { I18n } from './i18n';
import { aspectoDe, clasificarAspectos, CRITERIOS_ASPECTOS, type CriterioAspecto, type GrupoAspecto } from './aspectos';
import { PALETA_TIPOS, retirarTerritorios, trazarPorCapas, type ClasificacionCapas } from './capas-atlas';
import { EPOCAS_ATLAS } from './atlas-analisis';

interface FiltroAspecto { grupo: string; subgrupo: string | null; }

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
  private i18n = inject(I18n);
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
  readonly admiteEjeTiempo = computed(() => this.esLienzo() ||
    ['cronologia', 'linajes', 'arcos'].includes(this.visualizacion()));
  readonly admiteFuentesCono = computed(() => this.esCono() &&
    this.datos.relaciones.some(r => !r.principal && r.clase !== 'influencia'));
  readonly admiteInfluencias = computed(() => VISTAS_CON_INFLUENCIAS.has(this.visualizacion()));
  readonly admiteGrosorFieles = computed(() => VISTAS_CON_GROSOR_FIELES.has(this.visualizacion()));
  readonly admiteExtintas = computed(() => this.visualizacion() !== 'demografia');

  readonly regionesOff = signal<Set<string>>(new Set());
  readonly tiposOff = signal<Set<string>>(new Set());
  readonly impMin = signal(1);
  readonly capaTerritorios = signal(true);
  readonly capaTipos = signal(false);
  readonly capaEjeTiempo = signal(true);
  readonly capaEpocas = signal(false);
  readonly capaLineasVida = signal(true);
  readonly retirarTerritoriosOcultos = signal(false);
  readonly retirarCategoriasVacias = signal(false);
  private readonly criteriosMarcados = signal<ReadonlySet<CriterioAspecto>>(new Set());
  readonly filtrosAspectos = signal<ReadonlyMap<CriterioAspecto, FiltroAspecto>>(new Map());
  readonly criteriosActivos = computed(() => CRITERIOS_ASPECTOS.filter(c => this.criteriosMarcados().has(c)));
  readonly capaAspectos = computed(() => !!this.criteriosActivos().length);
  readonly capaColor = computed(() => this.capaAspectos() || this.capaTipos());
  readonly agruparAspectos = computed(() => this.capaColor() && VISTAS_CON_AGRUPACION_ASPECTOS.has(this.visualizacion()));
  private readonly perfiles = computed(() => clasificarAspectos(
    this.datos.listo() ? this.datos.porId : new Map<string, Religion>(), this.datos.relaciones));
  private readonly porCriterio = computed(() => {
    const perfiles = this.perfiles();
    return new Map(CRITERIOS_ASPECTOS.map(criterio => [criterio, new Map([...perfiles].map(([id, perfil]) =>
      [id, aspectoDe(perfil, criterio, this.datos.porId, clave => this.i18n.t(clave))]))]));
  });

  private readonly opcionesAspectos = computed(() => new Map([...this.porCriterio()].map(([criterio, filas]) => {
    const grupos = new Map<string, GrupoAspecto & { total: number }>();
    for (const { grupo } of filas.values()) {
      const contado = grupos.get(grupo.id) ?? { ...grupo, total: 0 };
      contado.total++;
      grupos.set(grupo.id, contado);
    }
    return [criterio, [...grupos.values()].sort((a, b) => a.orden - b.orden)];
  })));

  gruposDe(criterio: CriterioAspecto) { return this.opcionesAspectos().get(criterio) ?? []; }
  activo(criterio: CriterioAspecto) { return this.criteriosMarcados().has(criterio); }
  filtroDe(criterio: CriterioAspecto) { return this.filtrosAspectos().get(criterio); }

  subgruposDe(criterio: CriterioAspecto) {
    const id = this.filtroDe(criterio)?.grupo;
    if (!id) return [];
    const subgrupos = new Map<string, { id: string; nombre: string; total: number }>();
    for (const { grupo, subgrupo } of this.porCriterio().get(criterio)!.values()) {
      if (grupo.id !== id) continue;
      const contado = subgrupos.get(subgrupo.id) ?? { ...subgrupo, total: 0 };
      contado.total++;
      subgrupos.set(subgrupo.id, contado);
    }
    return [...subgrupos.values()].sort((a, b) => Number(!a.id) - Number(!b.id) ||
      a.nombre.localeCompare(b.nombre, this.i18n.idioma));
  }

  marcarAspecto(criterio: CriterioAspecto, activo: boolean): void {
    const elegidos = new Set(this.criteriosMarcados());
    if (activo) elegidos.add(criterio);
    else elegidos.delete(criterio);
    this.criteriosMarcados.set(elegidos);
  }

  filtrarAspecto(criterio: CriterioAspecto, grupo: string | null, subgrupo: string | null = null): void {
    const filtros = new Map(this.filtrosAspectos());
    if (grupo === null) filtros.delete(criterio);
    else filtros.set(criterio, { grupo, subgrupo });
    this.filtrosAspectos.set(filtros);
    this.elegir(null);
  }

  filtrarRama(criterio: CriterioAspecto, rama: string | null): void {
    const grupo = this.filtroDe(criterio)?.grupo;
    if (grupo) this.filtrarAspecto(criterio, grupo, rama);
  }

  readonly gruposTipos = computed(() => {
    this.datos.listo();
    return new Map([...this.datos.tipos].map(([id, nombre], orden) =>
      [id, { id, nombre, orden, color: PALETA_TIPOS[orden] ?? '#858999' }]));
  });

  readonly clasificacionCapas = computed(() => {
    const territorios = this.capaTerritorios();
    const tipos = this.capaTipos() ? this.gruposTipos() : null;
    const criterios = this.criteriosActivos().map(c => this.porCriterio().get(c)!);
    return new Map([...this.perfiles()].map(([id, perfil]): [string, ClasificacionCapas] => {
      const r = this.datos.porId.get(id)!;
      const region = this.datos.region.get(r.region)!;
      const grupos = criterios.map(c => c.get(id)!.grupo);
      const tipo = tipos?.get(r.tipo);
      if (tipo) grupos.push(tipo);
      return [id, {
        niveles: territorios ? [region, ...grupos] : grupos,
        color: grupos[0]?.color ?? region.color,
        familia: criterios.length ? perfil.rama ?? perfil.familia ?? '' : '',
      }];
    }));
  });

  readonly gruposPorTradicion = computed(() => new Map([...this.clasificacionCapas()].map(([id, { niveles, color }]) =>
    [id, { id: niveles.map(g => g.id).join('|'), nombre: niveles.map(g => g.nombre).join(' · '), color }])));

  color(r: Religion): string {
    return (this.capaColor() ? this.clasificacionCapas().get(r.id)?.color : undefined) ??
      this.datos.region.get(r.region)!.color;
  }

  /** Las proporciones de los marcadores usan el primer criterio activo del panel. */
  segmentosAspectos(religiones: Religion[]): { id: string; color: string; desde: number; hasta: number }[] {
    if (!this.capaColor() || !religiones.length) return [];
    const criterio = this.criteriosActivos()[0];
    const aspectos = criterio ? this.porCriterio().get(criterio) : null;
    const grupos = new Map<string, { grupo: GrupoAspecto; total: number }>();
    for (const r of religiones) {
      const grupo = aspectos?.get(r.id)?.grupo ?? this.gruposTipos().get(r.tipo)!;
      const item = grupos.get(grupo.id) ?? { grupo, total: 0 };
      item.total++;
      grupos.set(grupo.id, item);
    }
    let acumulado = 0;
    return [...grupos.values()].sort((a, b) => a.grupo.orden - b.grupo.orden).map(({ grupo, total }) => {
      const desde = acumulado / religiones.length;
      acumulado += total;
      return { id: grupo.id, color: grupo.color, desde, hasta: acumulado / religiones.length };
    });
  }

  clasificacionCompleta(r: Religion) {
    return CRITERIOS_ASPECTOS.flatMap(criterio => {
      const aspecto = this.porCriterio().get(criterio)?.get(r.id);
      return aspecto ? [{ criterio, ...aspecto }] : [];
    });
  }

  readonly capaInfluencias = signal(true);
  readonly capaGrosorFieles = signal(true);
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
  readonly arbolSinTerritorios = computed(() => this.esLienzo() && !this.capaTerritorios() && !this.capaColor());
  private readonly pasoVertical = computed(() => 48 / this.vista().k);
  readonly marcasTiempo = computed(() => this.datos.marcasUniformes(this.pasoVertical()));
  readonly epocasTiempo = computed(() => {
    if (!this.capaEpocas() || !this.datos.listo()) return [];
    const minimo = this.datos.marcas.at(-1)!;
    const hoy = this.datos.marcas[0];
    return EPOCAS_ATLAS.map((e, i) => ({
      id: e.id, nombre: this.i18n.t(e.id), desde: this.datos.yDe(Math.max(minimo, e.desde)),
      hasta: this.datos.yDe(EPOCAS_ATLAS[i + 1]?.desde ?? hoy),
    }));
  });
  readonly vidasCompletas = signal(false);
  readonly trazado = computed(() => {
    const completas = this.vidasCompletas(), original = this.datos.trazado(completas);
    if (!this.esLienzo()) return original;
    const compactarTerritorios = this.retirarTerritoriosOcultos() && this.regionesOff().size;
    const plano = compactarTerritorios ? retirarTerritorios(original, this.regionesOff()) : original;
    const ocultos = this.retirarCategoriasVacias() ? this.ocultos() : null;
    if (this.agruparAspectos() || (ocultos && this.capaTerritorios()))
      return trazarPorCapas(plano, this.clasificacionCapas(), completas, this.capaTerritorios(), ocultos);
    return this.arbolSinTerritorios() ? trazarGenealogia(plano, this.datos.relaciones, completas) : plano;
  });

  readonly ocultos = computed(() => {
    const reg = this.regionesOff(), tip = this.tiposOff(), imp = this.impMin();
    const ext = !this.admiteExtintas() || this.capaExtintas();
    const filtros = this.criteriosActivos().flatMap(c => {
      const filtro = this.filtroDe(c);
      return filtro ? [{ filtro, aspectos: this.porCriterio().get(c)! }] : [];
    });
    const s = new Set<string>();
    for (const r of this.datos.religiones) {
      const ocultaPorAspecto = filtros.some(({ filtro, aspectos }) => {
        const a = aspectos.get(r.id);
        return a?.grupo.id !== filtro.grupo || (filtro.subgrupo !== null && a.subgrupo.id !== filtro.subgrupo);
      });
      if (reg.has(r.region) || tip.has(r.tipo) || r.importancia < imp ||
          (!ext && r.fin !== null) || ocultaPorAspecto) s.add(r.id);
    }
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
