import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { Datos, Relacion, Religion } from './datos';

import { VISTAS_CON_AGRUPACION_ASPECTOS, VISTAS_CON_GROSOR_FIELES, VISTAS_CON_INFLUENCIAS, Visualizacion } from './vistas';
import { trazarGenealogia } from './trazado-genealogico';
import { I18n } from './i18n';
import { aspectoDe, clasificarAspectos, CRITERIOS_ASPECTOS, type CriterioAspecto, type GrupoAspecto } from './aspectos';
import { PALETA_TIPOS, retirarTerritorios, trazarPorCapas, type ClasificacionCapas } from './capas-atlas';
import { EPOCAS_ATLAS } from './atlas-analisis';

interface FiltroAspecto {
  grupos: ReadonlySet<string>;
  ramas: ReadonlyMap<string, ReadonlySet<string>>;
}

interface OpcionRama { id: string; nombre: string; }

type AgrupacionCapa = 'territorios' | 'tipos' | CriterioAspecto;
const SIN_IDS: ReadonlySet<string> = new Set();
const SIN_EXCLUSIONES: FiltroAspecto = { grupos: SIN_IDS, ramas: new Map() };
const mismosIds = (a: ReadonlySet<string>, b: ReadonlySet<string>) => a.size === b.size && [...a].every(id => b.has(id));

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
  readonly mostrarLineasVida = computed(() => this.capaEjeTiempo() && this.capaLineasVida());
  private readonly espaciosCompactos = signal<ReadonlySet<string>>(SIN_IDS);
  private readonly criteriosMarcados = signal<ReadonlySet<CriterioAspecto>>(new Set());
  private readonly filtrosAspectos = signal<ReadonlyMap<CriterioAspecto, FiltroAspecto>>(new Map());
  readonly criteriosActivos = computed(() => CRITERIOS_ASPECTOS.filter(c => this.criteriosMarcados().has(c)));
  readonly capaAspectos = computed(() => !!this.criteriosActivos().length);
  readonly capaColor = computed(() => this.capaAspectos() || this.capaTipos());
  readonly agruparAspectos = computed(() => this.capaColor() && VISTAS_CON_AGRUPACION_ASPECTOS.has(this.visualizacion()));
  readonly territoriosOcultos = computed(() => this.capaTerritorios() ? this.regionesOff() : SIN_IDS);

  quitarEspacio(capa: AgrupacionCapa, grupo = ''): boolean {
    return this.espaciosCompactos().has(capa + ':' + grupo);
  }

  ajustarEspacio(capa: AgrupacionCapa, quitar: boolean, grupo = ''): void {
    const clave = capa + ':' + grupo;
    this.espaciosCompactos.update(actual => {
      const siguiente = new Set(actual);
      if (quitar) siguiente.add(clave);
      else siguiente.delete(clave);
      return siguiente;
    });
  }
  private readonly perfiles = computed(() => clasificarAspectos(
    this.datos.listo() ? this.datos.porId : new Map<string, Religion>(), this.datos.relaciones));
  private readonly porCriterio = computed(() => {
    const perfiles = this.perfiles();
    return new Map(CRITERIOS_ASPECTOS.map(criterio => [criterio, new Map([...perfiles].map(([id, perfil]) =>
      [id, aspectoDe(perfil, criterio, this.datos.porId, clave => this.i18n.t(clave))]))]));
  });

  private readonly opcionesAspectos = computed(() => new Map([...this.porCriterio()].map(([criterio, filas]) => {
    const grupos = new Map<string, GrupoAspecto & { ramas: Map<string, OpcionRama> }>();
    for (const { grupo, subgrupo } of filas.values()) {
      const entrada = grupos.get(grupo.id) ?? { ...grupo, ramas: new Map<string, OpcionRama>() };
      entrada.ramas.set(subgrupo.id, subgrupo);
      grupos.set(grupo.id, entrada);
    }
    const opciones = [...grupos.values()].sort((a, b) => a.orden - b.orden).map(({ ramas, ...grupo }) => ({
      ...grupo, ramas: [...ramas.values()].sort((a, b) => Number(!a.id) - Number(!b.id) ||
        a.nombre.localeCompare(b.nombre, this.i18n.idioma)),
    }));
    return [criterio, opciones];
  })));

  gruposDe(criterio: CriterioAspecto) { return this.opcionesAspectos().get(criterio) ?? []; }
  activo(criterio: CriterioAspecto) { return this.criteriosMarcados().has(criterio); }
  grupoAspectoOculto(criterio: CriterioAspecto, grupo: string): boolean {
    return this.filtrosAspectos().get(criterio)?.grupos.has(grupo) ?? false;
  }
  ramaAspectoOculta(criterio: CriterioAspecto, grupo: string, rama: string): boolean {
    return this.filtrosAspectos().get(criterio)?.ramas.get(grupo)?.has(rama) ?? false;
  }
  hayRamasOcultas(criterio: CriterioAspecto, grupo: string): boolean {
    return !!this.filtrosAspectos().get(criterio)?.ramas.get(grupo)?.size;
  }

  marcarAspecto(criterio: CriterioAspecto, activo: boolean): void {
    const elegidos = new Set(this.criteriosMarcados());
    if (activo) elegidos.add(criterio);
    else elegidos.delete(criterio);
    this.criteriosMarcados.set(elegidos);
  }

  private cambiarFiltroAspecto(criterio: CriterioAspecto, filtro: FiltroAspecto): void {
    const filtros = new Map(this.filtrosAspectos());
    if (filtro.grupos.size || filtro.ramas.size) filtros.set(criterio, filtro);
    else filtros.delete(criterio);
    this.filtrosAspectos.set(filtros);
  }

  alternarGrupoAspecto(criterio: CriterioAspecto, grupo: string): void {
    const previo = this.filtrosAspectos().get(criterio) ?? SIN_EXCLUSIONES;
    const grupos = new Set(previo.grupos);
    if (!grupos.delete(grupo)) grupos.add(grupo);
    this.cambiarFiltroAspecto(criterio, { ...previo, grupos });
  }

  alternarRamaAspecto(criterio: CriterioAspecto, grupo: string, rama: string): void {
    const previo = this.filtrosAspectos().get(criterio) ?? SIN_EXCLUSIONES;
    if (previo.grupos.has(grupo)) return;
    const ramas = new Map(previo.ramas);
    const ocultas = new Set(ramas.get(grupo));
    if (!ocultas.delete(rama)) ocultas.add(rama);
    if (ocultas.size) ramas.set(grupo, ocultas);
    else ramas.delete(grupo);
    this.cambiarFiltroAspecto(criterio, { ...previo, ramas });
  }

  mostrarRamasAspecto(criterio: CriterioAspecto, grupo: string, visibles: boolean): void {
    const previo = this.filtrosAspectos().get(criterio) ?? SIN_EXCLUSIONES;
    if (previo.grupos.has(grupo)) return;
    const ramas = new Map(previo.ramas);
    const opciones = this.gruposDe(criterio).find(g => g.id === grupo)?.ramas ?? [];
    if (!visibles && opciones.length) ramas.set(grupo, new Set(opciones.map(rama => rama.id)));
    else ramas.delete(grupo);
    this.cambiarFiltroAspecto(criterio, { ...previo, ramas });
  }

  mostrarGruposAspecto(criterio: CriterioAspecto, visibles: boolean): void {
    this.cambiarFiltroAspecto(criterio, visibles ? SIN_EXCLUSIONES : {
      grupos: new Set(this.gruposDe(criterio).map(grupo => grupo.id)), ramas: new Map(),
    });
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
    if (!this.capaEjeTiempo() || !this.capaEpocas() || !this.datos.listo()) return [];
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
    const retirados = this.retiradosDelTrazado();
    const religiones = original.religiones.filter(r => !retirados.has(r.id));
    const plano = retirados.size ? { ...original, religiones, porId: new Map(religiones.map(r => [r.id, r])) } : original;
    if (!this.capaEjeTiempo()) {
      const orden = new Intl.Collator(this.i18n.idioma);
      return trazarPorCapas(plano, this.clasificacionCapas(), false,
        (a, b) => orden.compare(a.nombre, b.nombre) || a.id.localeCompare(b.id));
    }
    if (this.agruparAspectos()) return trazarPorCapas(plano, this.clasificacionCapas(), completas);
    if (this.arbolSinTerritorios()) return trazarGenealogia(plano, this.datos.relaciones, completas);
    const ocupados = new Set(religiones.map(r => r.region));
    const vacios = new Set(original.regiones.filter(r => !ocupados.has(r.id)).map(r => r.id));
    return vacios.size ? retirarTerritorios(plano, vacios) : plano;
  });

  private readonly exclusiones = computed(() => {
    this.datos.listo();
    const regiones = this.territoriosOcultos(), tipos = this.capaTipos() ? this.tiposOff() : SIN_IDS;
    const compactarRegiones = this.quitarEspacio('territorios'), compactarTipos = this.quitarEspacio('tipos');
    const imp = this.impMin();
    const ext = !this.admiteExtintas() || this.capaExtintas();
    const filtros = this.criteriosActivos().flatMap(criterio => {
      const filtro = this.filtrosAspectos().get(criterio);
      return filtro ? [{ criterio, filtro, aspectos: this.porCriterio().get(criterio)!,
        compactar: this.quitarEspacio(criterio) }] : [];
    });
    const ocultos = new Set<string>(), retirados = new Set<string>();
    for (const r of this.datos.religiones) {
      const fueraPorVisibilidad = r.importancia < imp || (!ext && r.fin !== null);
      const regionOculta = regiones.has(r.region), tipoOculto = tipos.has(r.tipo);
      let retirar = fueraPorVisibilidad || (regionOculta && compactarRegiones) || (tipoOculto && compactarTipos);
      let ocultar = fueraPorVisibilidad || regionOculta || tipoOculto;
      for (const { criterio, filtro, aspectos, compactar } of filtros) {
        const a = aspectos.get(r.id)!;
        if (filtro.grupos.has(a.grupo.id)) {
          ocultar = true;
          retirar ||= compactar;
        }
        if (filtro.ramas.get(a.grupo.id)?.has(a.subgrupo.id)) {
          ocultar = true;
          retirar ||= this.quitarEspacio(criterio, a.grupo.id);
        }
      }
      if (ocultar) ocultos.add(r.id);
      if (retirar) retirados.add(r.id);
    }
    return { ocultos, retirados };
  });
  readonly ocultos = computed(() => this.exclusiones().ocultos, { equal: mismosIds });
  readonly retiradosDelTrazado = computed(() => this.exclusiones().retirados, { equal: mismosIds });
  readonly religionesEnTrazado = computed(() => {
    const retirados = this.retiradosDelTrazado();
    return this.datos.religiones.filter(r => !retirados.has(r.id));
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
    effect(() => {
      const ocultos = this.ocultos(), seleccion = this.seleccion(), relacion = this.relacion();
      if ((seleccion && ocultos.has(seleccion)) ||
          (relacion && (ocultos.has(relacion.origen) || ocultos.has(relacion.destino)))) this.elegir(null);
    });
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
