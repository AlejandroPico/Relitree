import { ChangeDetectionStrategy, Component, ElementRef, TemplateRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Datos, Relacion, Religion } from './datos';
import { Estado } from './estado';
import { I18n } from './i18n';
import { UI } from './glifos';
import { Grupo, NodoGrafo, POR_FECHA, ascendencia, cronograma, dibujarGrafo, marcasAdaptativas, nivelesGrafo, origenes, resaltarGrafo } from './analisis';

import { CamaraTemporal, Desplazamiento } from './desplazamiento';
import { ReglaTemporal } from './regla-temporal';

import { CONJUNTOS, EPOCAS_ATLAS, MARCADORES, enlacesVisibles } from './atlas-analisis';

const ANCHO_CRONOLOGICO = 1120;
type Agrupacion = 'territorios' | 'familias' | 'tradiciones' | 'aspectos' | 'todo';

@Component({
  selector: 'app-explorador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './explorador.html',
  imports: [Desplazamiento, ReglaTemporal],
})
export class Explorador {
  private superficie = viewChild<ElementRef<HTMLElement>>('superficie');
  readonly controles = viewChild<TemplateRef<unknown>>('controles');
  readonly planoMapa = { ancho: 720, alto: 347 };
  readonly d = inject(Datos);
  readonly estado = inject(Estado);
  readonly i18n = inject(I18n);
  readonly ui = UI;
  readonly vista = this.estado.visualizacion;
  readonly esSuperficieInteractiva = computed(() => {
    const vista = this.vista();
    return vista === 'cronologia' || vista === 'linajes' ? this.estado.capaEjeTiempo() :
      ['grafo', 'mapa', 'arcos', 'matriz', 'paralelas'].includes(vista);
  });

  readonly hoy = this.d.marcas[0];
  readonly minimo = this.d.marcas.at(-1)!;
  readonly agrupacion = signal<'territorios' | 'familias' | 'todo'>('territorios');
  readonly zona = signal('');
  readonly zonaArcos = signal('eur');
  readonly rama = signal('');
  readonly foco = signal('');
  readonly profundidadElegida = signal<number | null>(null);
  readonly expandidas = signal<ReadonlySet<string> | null>(null);
  readonly comparadas = signal(['catolica', 'ortodoxa', '']);
  readonly escalaHorizontal = signal(100);
  readonly anchoCronologico = ANCHO_CRONOLOGICO;
  readonly camaraTemporal = signal<CamaraTemporal>({ x: 0, y: 0, escala: 1, ancho: 0, alto: 0 });
  readonly anio = signal(this.hoy);
  readonly hasta = signal(this.hoy);
  readonly periodo = signal(false);
  readonly regionMapa = signal('');
  readonly tipoVinculo = signal('');
  readonly agrupacionMatriz = signal<'territorios' | 'familias' | 'tradiciones'>('territorios');
  readonly origenMatriz = signal('eur');
  readonly destinoMatriz = signal('eur');
  readonly celda = signal<{ a: string; b: string } | null>(null);
  readonly territoriosParalelos = signal(['eur', 'afr', 'opr']);
  readonly intervaloElegido = signal<{ region: string; indice: number } | null>(null);
  readonly grupoDemografico = signal('');
  readonly nivelDemografico = signal<'conjuntos' | 'ramas'>('conjuntos');
  readonly raices = origenes(this.d.relaciones);
  readonly cadenas = new Map(this.d.religiones.map(r => [r.id, ascendencia(r.id, this.raices, this.d.porId)]));
  grosorVida(r: Religion): number {
    const escala = this.estado.escalaGrosorFieles();
    return escala ? 1.4 + 6.6 * escala(r.fieles) : 3;
  }

  grosorVinculo(rel: Relacion): number | null {
    const escala = this.estado.escalaGrosorFieles();
    if (!escala) return null;
    const seguidores = this.d.porId.get(rel.destino)?.fieles ?? null;
    return (rel.principal ? 1 : .65) * (1.3 + 5.7 * escala(seguidores));
  }

  readonly tiposRelacion = [...new Set(this.d.relaciones.map(r => r.clase))];
  readonly visibles = computed(() => this.d.religiones.filter(r => !this.estado.ocultos().has(r.id)));
  readonly idVisibles = computed(() => new Set(this.visibles().map(r => r.id)));
  readonly hayContenido = computed(() => this.visibles().length > 0 ||
    (['cronologia', 'linajes', 'mapa', 'corte', 'arcos', 'matriz', 'paralelas'].includes(this.vista()) &&
      this.estado.religionesEnTrazado().length > 0));
  readonly alfabeticas = computed(() => [...this.visibles()].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, this.i18n.idioma) || a.id.localeCompare(b.id)));
  readonly opcionesLinajes = computed(() => {
    const orden = new Intl.Collator(this.i18n.idioma);
    return [...this.estado.religionesEnTrazado()].sort((a, b) => orden.compare(a.nombre, b.nombre) || a.id.localeCompare(b.id));
  });
  readonly regionesEnTrazado = computed(() => {
    const regiones = new Set(this.estado.religionesEnTrazado().map(r => r.region));
    return this.d.regiones.filter(r => regiones.has(r.id));
  });
  readonly relaciones = computed(() => {
    const ids = this.idVisibles(), influencias = this.estado.capaInfluencias();
    return enlacesVisibles(this.d.relaciones, ids, influencias);
  });
  readonly tipoVinculoVisible = computed(() => {
    const tipo = this.tipoVinculo();
    return tipo === 'influencia' && !this.estado.capaInfluencias() ? '' : tipo;
  });
  readonly enlacesFiltrados = computed(() => {
    const tipo = this.tipoVinculoVisible();
    return this.relaciones().filter(r => !tipo || r.clase === tipo);
  });

  constructor() {
    effect(() => {
      this.estado.agruparAspectos(); this.estado.criteriosActivos(); this.estado.capaTipos(); this.estado.capaTerritorios();
      this.zona.set(''); this.celda.set(null); this.intervaloElegido.set(null);
    });
    effect(() => {
      this.vista();
      const superficie = this.superficie()?.nativeElement;
      if (superficie) superficie.scrollTop = 0;
    });
  }

  agrupar(elementos: Religion[], por: Agrupacion = this.agrupacionEfectiva()): Grupo[] {
    const grupos = new Map<string, Grupo>();
    for (const r of [...elementos].sort(POR_FECHA)) {
      const id = this.idGrupo(r, por);
      let g = grupos.get(id);
      if (!g) {
        const region = this.d.region.get(id);
        const aspecto = por === 'aspectos' ? this.estado.gruposPorTradicion().get(r.id) : undefined;
        g = { id, nombre: aspecto?.nombre ?? region?.nombre ?? this.d.porId.get(id)?.nombre ??
          (id === '*' ? this.i18n.t('todo') : id), color: aspecto?.color ?? region?.color, elementos: [] };
        grupos.set(id, g);
      }
      g.elementos.push(r);
    }
    return [...grupos.values()].sort((a, b) => por === 'territorios'
      ? this.d.region.get(a.id)!.orden - this.d.region.get(b.id)!.orden
      : a.nombre.localeCompare(b.nombre, this.i18n.idioma));
  }

  readonly agrupacionEfectiva = computed<Agrupacion>(() => this.estado.agruparAspectos() ? 'aspectos' :
    !this.estado.capaTerritorios() && this.agrupacion() === 'territorios' ? 'todo' : this.agrupacion());
  readonly agrupacionMatrizEfectiva = computed<Agrupacion>(() => this.estado.agruparAspectos() ? 'aspectos' :
    !this.estado.capaTerritorios() && this.agrupacionMatriz() === 'territorios' ? 'familias' : this.agrupacionMatriz());
  readonly zonaCronologia = computed(() => this.grupos().some(g => g.id === this.zona()) ? this.zona() : '');
  readonly zonaArcosVisible = computed(() => this.estado.capaTerritorios() &&
    this.regionesEnTrazado().some(r => r.id === this.zonaArcos()) ? this.zonaArcos() : '');

  private idGrupo(r: Religion, por: Agrupacion = this.agrupacionEfectiva()) {
    if (por === 'aspectos') return this.estado.gruposPorTradicion().get(r.id)!.id;
    if (por === 'tradiciones') return r.id;
    if (por === 'todo') return '*';
    return por === 'territorios' ? r.region : this.cadenas.get(r.id)![0].id;
  }

  color(r: Religion) { return this.estado.color(r); }
  elegir(r: Religion) { this.estado.elegir(r); }
  nombreRel(rel: Relacion) {
    return this.d.porId.get(rel.origen)!.nombre + ' → ' + this.d.porId.get(rel.destino)!.nombre + ' · ' + this.i18n.t('r_' + rel.clase);
  }
  abreviar(nombre: string, max = 23) { return nombre.length <= max ? nombre : nombre.slice(0, max - 1) + '…'; }

  // Cronograma general con la misma escala temporal de las vistas originales.
  readonly grupos = computed(() => this.agrupar(this.estado.religionesEnTrazado()));
  readonly gruposCronologia = computed(() => this.grupos().filter(g => !this.zonaCronologia() || g.id === this.zonaCronologia()));
  readonly gruposSinFechas = computed(() => {
    const grupos: Grupo[] = this.vista() === 'linajes' ? this.linajes().conjuntos : this.gruposCronologia();
    const orden = new Intl.Collator(this.i18n.idioma);
    return grupos.map(g => ({ ...g, elementos: [...g.elementos].sort((a, b) =>
      orden.compare(a.nombre, b.nombre) || a.id.localeCompare(b.id)) }));
  });
  readonly densidadTemporal = computed(() => Math.min(1, (this.camaraTemporal().ancho || ANCHO_CRONOLOGICO) / ANCHO_CRONOLOGICO));
  readonly cronologia = computed(() => cronograma(this.gruposCronologia(), this.x, this.hoy, this.densidadTemporal()));
  readonly x = (anio: number) => ANCHO_CRONOLOGICO *
    (this.d.yDe(this.minimo) - this.d.yDe(anio)) / (this.d.yDe(this.minimo) - this.d.yDe(this.hoy));

  xPantalla(x: number) {
    const c = this.camaraTemporal();
    return c.x + x * c.escala;
  }
  centroSeleccionable(x: number) {
    return Math.max(8, Math.min(this.camaraTemporal().ancho - 8, x));
  }
  readonly marcas = computed(() => {
    if (!this.estado.capaEjeTiempo()) return [];
    const c = this.camaraTemporal();
    const arcos = this.vista() === 'arcos' ? this.arcos() : null;
    const x = arcos?.x ?? this.x;
    return marcasAdaptativas(this.d.marcas, a => c.x + x(a) * c.escala, arcos?.inicio ?? this.minimo,
      arcos?.fin ?? this.hoy, c.ancho);
  });
  readonly epocas = computed(() => {
    if (!this.estado.capaEjeTiempo() || !this.estado.capaEpocas()) return [];
    const arcos = this.vista() === 'arcos' ? this.arcos() : null;
    const desde = arcos?.inicio ?? this.minimo, hasta = arcos?.fin ?? this.hoy;
    const x = arcos?.x ?? this.x;
    return EPOCAS_ATLAS.flatMap((epoca, i) => {
      const inicio = Math.max(desde, epoca.desde), fin = Math.min(hasta, EPOCAS_ATLAS[i + 1]?.desde ?? hasta);
      if (fin <= inicio) return [];
      const izquierda = Math.max(0, this.xPantalla(x(inicio)));
      const derecha = Math.min(this.camaraTemporal().ancho, this.xPantalla(x(fin)));
      return derecha > izquierda ? [{ id: epoca.id, nombre: this.i18n.t(epoca.id), izquierda,
        ancho: derecha - izquierda, alterna: i % 2 !== 0 }] : [];
    });
  });

  // Árbol jerárquico de las derivaciones principales. Un filtro puede dejar visible únicamente un subárbol.
  readonly ramas = computed(() => {
    const hijos = new Map<string, Religion[]>(), raices: Religion[] = [];
    const ids = this.idVisibles();
    for (const r of [...this.visibles()].sort(POR_FECHA)) {
      const padre = this.raices.get(r.id);
      if (!padre || !ids.has(padre)) { raices.push(r); continue; }
      const lista = hijos.get(padre) ?? [];
      lista.push(r);
      hijos.set(padre, lista);
    }
    return { hijos, raices };
  });
  readonly opcionesRama = computed(() => this.alfabeticas().filter(r => this.ramas().hijos.has(r.id)));
  readonly filasArbol = computed(() => {
    const { hijos, raices } = this.ramas(), expandidas = this.ramasAbiertas();
    const elegida = this.idVisibles().has(this.rama()) ? this.d.porId.get(this.rama()) : undefined;
    const filas: { r: Religion; nivel: number; ramas: number; abierta: boolean }[] = [];
    const recorrer = (r: Religion, nivel: number) => {
      const lista = hijos.get(r.id) ?? [];
      const abierta = expandidas.has(r.id);
      filas.push({ r, nivel, ramas: lista.length, abierta });
      if (abierta) for (const hija of lista) recorrer(hija, nivel + 1);
    };
    for (const r of elegida ? [elegida] : raices) recorrer(r, 0);
    return filas;
  });
  readonly ramasAbiertas = computed(() => {
    const { hijos, raices } = this.ramas();
    return this.expandidas() ?? new Set(raices.flatMap(r => [r, ...(hijos.get(r.id) ?? [])]).map(r => r.id));
  });
  plegar(id: string) {
    const s = new Set(this.ramasAbiertas());
    if (s.has(id)) s.delete(id); else s.add(id);
    this.expandidas.set(s);
  }
  escogerRama(id: string) {
    this.rama.set(id);
    this.expandidas.set(id ? new Set([id]) : null);
  }

  readonly centro = computed(() => this.idVisibles().has(this.foco()) ? this.d.porId.get(this.foco()) : undefined);
  readonly niveles = computed(() => nivelesGrafo(this.centro(), this.visibles(), this.relaciones()));
  readonly profundidadMax = computed(() => Math.max(0, ...Array.from(this.niveles().values(), Math.abs)));
  readonly profundidad = computed(() => Math.min(this.profundidadElegida() ?? this.profundidadMax(), this.profundidadMax()));
  readonly opcionesProfundidad = computed(() => Array.from({length: this.profundidadMax()}, (_, i) => i + 1));
  cambiarFoco(id: string) {
    this.estado.elegir(null);
    this.foco.set(id);
    this.profundidadElegida.set(null);
  }
  readonly grafo = computed(() => dibujarGrafo(this.niveles(), this.relaciones(), this.d.porId, this.profundidad(), this.centro()));
  readonly centroGrafo = computed(() => this.grafo().nodos.find(n => n.r.id === this.centro()?.id));
  readonly focoVisualGrafo = computed(() => this.estado.seleccion() ?? this.centro()?.id);
  readonly resalteGrafo = computed(() => resaltarGrafo(this.focoVisualGrafo(), this.grafo().enlaces.map(e => e.rel)));
  readonly enlacesGrafo = computed(() => {
    const { enlaces } = this.grafo(), resalte = this.resalteGrafo(), foco = this.focoVisualGrafo();
    const prioridad = (r: Relacion) => r.origen === foco || r.destino === foco ? 2 : resalte.ramas.has(r) ? 1 : 0;
    return foco ? [...enlaces].sort((a, b) => prioridad(a.rel) - prioridad(b.rel)) : enlaces;
  });
  caminoGrafo(a: NodoGrafo, b: NodoGrafo) {
    if (a.nivel === b.nivel || a.nivel === Infinity || b.nivel === Infinity) {
      const sx = Math.min(a.x, b.x) - 112;
      return 'M' + a.x + ' ' + a.y + 'C' + sx + ' ' + a.y + ' ' + sx + ' ' + b.y + ' ' + b.x + ' ' + b.y;
    }
    const m = (a.x + b.x) / 2;
    return 'M' + a.x + ' ' + a.y + 'C' + m + ' ' + a.y + ' ' + m + ' ' + b.y + ' ' + b.x + ' ' + b.y;
  }

  cambiarComparada(i: number, id: string) {
    this.comparadas.update(lista => lista.map((r, j) => i === j ? id : r));
  }
  readonly linajes = computed(() => {
    const plano = this.estado.religionesEnTrazado(), idsPlano = new Set(plano.map(r => r.id));
    const seleccion = [...new Set(this.comparadas().filter(id => id === '*' || idsPlano.has(id)))];
    const conjuntos = seleccion.map(id => id === '*' ? { id, nombre: this.i18n.t('todo'), elementos: plano } : {
      id, nombre: this.d.porId.get(id)!.nombre,
      elementos: this.cadenas.get(id)!.filter(r => idsPlano.has(r.id)),
    });
    const [primero, ...resto] = conjuntos.filter(g => g.id !== '*');
    const comun = resto.length ? [...primero.elementos].reverse().find(r => resto.every(g => g.elementos.some(e => e.id === r.id))) : undefined;
    const ids = new Set(conjuntos.filter(g => g.id !== '*').flatMap(g => g.elementos.map(r => r.id)));
    const cruzadas = this.relaciones().filter(r => !r.principal && ids.has(r.origen) && ids.has(r.destino));
    return { conjuntos, comun, cruzadas };
  });
  readonly graficoLinajes = computed(() => cronograma(this.linajes().conjuntos, this.x, this.hoy, this.densidadTemporal()));

  readonly amplitudTemporal = this.d.yDe(this.minimo) - this.d.yDe(this.hoy);
  readonly posicionAnio = computed(() => Math.round(this.d.yDe(this.minimo) - this.d.yDe(this.anio())));
  desdeDeslizador(posicion: number) {
    const y = this.d.yDe(this.minimo) - posicion;
    let a = this.minimo, b = this.hoy;
    while (a < b) {
      const medio = Math.floor((a + b) / 2);
      if (this.d.yDe(medio) > y) a = medio + 1; else b = medio;
    }
    this.anio.set(this.ajustarAnio(a));
  }
  editarFecha(campo: HTMLInputElement, final = false, confirmar = false) {
    const destino = final ? this.hasta : this.anio;
    const valor = campo.valueAsNumber;
    if (Number.isFinite(valor) && (confirmar || (valor >= this.minimo && valor <= this.hoy))) {
      destino.set(this.ajustarAnio(valor));
    }
    if (confirmar) campo.value = String(destino());
  }
  private ajustarAnio(valor: number) {
    const a = Math.max(this.minimo, Math.min(this.hoy, Math.round(Number.isFinite(valor) ? valor : this.anio())));
    return a === 0 ? 1 : a;
  }
  readonly fechasCorte = computed(() => {
    const a = this.anio(), b = this.periodo() && this.vista() === 'corte' ? this.hasta() : a;
    return [Math.min(a, b), Math.max(a, b)] as const;
  });
  private readonly coincidenciasEnTrazado = computed(() => {
    const [inicio, fin] = this.fechasCorte();
    return this.estado.religionesEnTrazado().filter(r => r.inicio <= fin && (r.fin ?? this.hoy) >= inicio);
  });
  readonly coincidencias = computed(() => this.coincidenciasEnTrazado().filter(r => this.idVisibles().has(r.id)));
  readonly corte = computed(() => this.agrupar(this.coincidenciasEnTrazado()).map(g => ({
    ...g, elementos: g.elementos.filter(r => this.idVisibles().has(r.id)),
  })));
  readonly mapa = computed(() => {
    const grupos = new Map(this.agrupar(this.coincidencias(), 'territorios').map(g => [g.id, g.elementos]));
    return this.regionesEnTrazado().map(r => {
      const [lon, lat, dx, dy] = MARCADORES[r.id];
      const elementos = grupos.get(r.id) ?? [];
      return { r, x: (lon + 180) * 2, y: (83 - lat) * 2, dx, dy, elementos,
        radio: 9 + Math.min(10, Math.sqrt(elementos.length)), segmentos: this.estado.segmentosAspectos(elementos) };
    });
  });
  readonly listaMapa = computed(() => this.mapa().find(p => p.r.id === this.regionMapa()));

  cambiarZona(id: string) {
    (this.vista() === 'arcos' ? this.zonaArcos : this.zona).set(id);
  }
  readonly arcos = computed(() => {
    const region = this.zonaArcosVisible(), cronologico = this.estado.capaEjeTiempo();
    const orden = new Intl.Collator(this.i18n.idioma);
    const nodos = this.estado.religionesEnTrazado().filter(r => !region || r.region === region)
      .sort(cronologico ? POR_FECHA : (a, b) => orden.compare(a.nombre, b.nombre) || a.id.localeCompare(b.id));
    if (!nodos.length) return null;
    const ids = new Set(nodos.map(r => r.id));
    const fin = cronologico ? nodos.at(-1)!.inicio : this.hoy;
    const inicio = cronologico ? Math.min(nodos[0].inicio, fin - 1) : this.minimo;
    const ancho = cronologico ? 1100 : Math.max(1100, nodos.length * 22);
    const x = (a: number) => 1100 * (this.d.yDe(inicio) - this.d.yDe(a)) / Math.max(.01, this.d.yDe(inicio) - this.d.yDe(fin));
    const posiciones = new Map(nodos.map((r, i) => [r.id, cronologico ? x(r.inicio) : (i + .5) * ancho / nodos.length]));
    const porPosicion = new Map<string, { a: number; b: number; rel: Relacion }[]>();
    for (const rel of this.enlacesFiltrados()) {
      if (!ids.has(rel.origen) || !ids.has(rel.destino)) continue;
      const a = posiciones.get(rel.origen)!, b = posiciones.get(rel.destino)!;
      const clave = Math.min(a, b) + ':' + Math.max(a, b);
      const grupo = porPosicion.get(clave) ?? [];
      grupo.push({ a, b, rel });
      porPosicion.set(clave, grupo);
    }
    const enlaces = [...porPosicion.values()].flatMap(grupo => {
      const separacion = Math.min(10, 58 / Math.max(1, grupo.length - 1));
      return grupo.map((e, i) => ({ ...e, separacion: (i - (grupo.length - 1) / 2) * separacion }));
    });
    const ocupados: number[] = [];
    const puntos = nodos.map(r => {
      const px = posiciones.get(r.id)!;
      let fila = ocupados.findIndex(ultimo => px - ultimo > 13);
      if (fila < 0) fila = ocupados.length;
      ocupados[fila] = px;
      return { r, x: px, y: 246 + fila * 15 };
    });
    return { enlaces, puntos: puntos.filter(p => this.idVisibles().has(p.r.id)),
      inicio, fin, x, ancho, alto: 265 + ocupados.length * 15 };
  });

  readonly seleccionArcos = computed(() => {
    const g = this.arcos();
    const id = this.estado.seleccion(), enlace = this.estado.relacion();
    return {
      nodo: id && g?.puntos.some(p => p.r.id === id) ? id : undefined,
      enlace: enlace && g?.enlaces.some(e => e.rel === enlace) ? enlace : undefined,
    };
  });
  readonly resalteArcos = computed(() => {
    const { nodo, enlace } = this.seleccionArcos();
    return resaltarGrafo(nodo, this.relaciones(), enlace);
  });
  arcoDirecto(rel: Relacion) {
    const { nodo, enlace } = this.seleccionArcos();
    return rel === enlace || rel.origen === nodo || rel.destino === nodo;
  }
  readonly enlacesArcos = computed(() => {
    const enlaces = this.arcos()?.enlaces ?? [];
    const resalte = this.resalteArcos();
    const nivel = (r: Relacion) => this.arcoDirecto(r) ? 2 : resalte.ramas.has(r) ? 1 : 0;
    return resalte.nodos.size ? [...enlaces].sort((a, b) => nivel(a.rel) - nivel(b.rel)) : enlaces;
  });

  arcoD(a: number, b: number, separacion: number) {
    const distancia = Math.abs(a - b);
    const h = Math.max(12, Math.min(185, 29 + 130 * (1 - Math.exp(-distancia / 530)) + separacion));
    const ancho = 23 + separacion * .3;
    const forma = a === b ? 'C' + (a - ancho) + ' ' + (206 - h) + ' ' + (a + ancho) + ' ' + (206 - h)
      : 'Q' + ((a + b) / 2) + ' ' + (206 - h * 2);
    return 'M' + a + ' 206' + forma + ' ' + b + ' 206';
  }

  readonly matriz = computed(() => {
    const por = this.agrupacionMatrizEfectiva();
    const plano = this.estado.religionesEnTrazado();
    const elementos = this.agrupar(por === 'tradiciones' ? plano.filter(r => r.region === this.origenMatriz()) : plano, por);
    const destinos = por === 'tradiciones' ? this.agrupar(plano.filter(r => r.region === this.destinoMatriz()), por) : elementos;
    const filas = new Set(elementos.map(g => g.id)), columnas = new Set(destinos.map(g => g.id));
    const celdas = new Map<string, Relacion[]>();
    for (const rel of this.enlacesFiltrados()) {
      const a = this.idGrupo(this.d.porId.get(rel.origen)!, por);
      const b = this.idGrupo(this.d.porId.get(rel.destino)!, por);
      if (!filas.has(a) || !columnas.has(b)) continue;
      const clave = a + ':' + b, lista = celdas.get(clave) ?? [];
      lista.push(rel);
      celdas.set(clave, lista);
    }
    return { filas: elementos, columnas: destinos, celdas, max: Math.max(1, ...[...celdas.values()].map(l => l.length)) };
  });
  readonly vinculosCelda = computed(() => {
    const c = this.celda();
    return c ? this.matriz().celdas.get(c.a + ':' + c.b) ?? [] : [];
  });
  opacidad(n: number, max: number) { return .21 + .79 * Math.log1p(n) / Math.log1p(max); }

  cambiarParalela(i: number, id: string) {
    this.territoriosParalelos.update(lista => lista.map((r, j) => i === j ? id : r));
    this.intervaloElegido.set(null);
  }
  readonly intervalos = [this.minimo, -50000, -10000, -3000, -1000, 1, 500, 1000, 1500, 1750, 1900, 1950, 2000, this.hoy];
  readonly paralelas = computed(() => {
    const visibles = this.visibles();
    const porAspectos = this.estado.agruparAspectos();
    const territorios = this.estado.capaTerritorios();
    const categorias = porAspectos ? this.agrupar(this.estado.religionesEnTrazado(), 'aspectos') : territorios
      ? [...new Set(this.territoriosParalelos())]
        .flatMap(id => this.regionesEnTrazado().filter(r => r.id === id))
      : [{ id: '*', nombre: this.i18n.t('todo'), color: 'var(--acento)' }];
    const grupos = categorias.map(r => ({
      r, tramos: this.intervalos.slice(0, -1).map((a, i) => {
        const b = this.intervalos[i + 1], ultimo = i === this.intervalos.length - 2;
        const elementos = visibles.filter(e => (r.id === '*' || this.idGrupo(e, porAspectos ? 'aspectos' : 'territorios') === r.id) &&
          e.inicio >= a && (ultimo ? e.inicio <= b : e.inicio < b));
        return { a, b, elementos, segmentos: porAspectos ? [] : this.estado.segmentosAspectos(elementos) };
      }),
    }));
    return { grupos, max: Math.max(1, ...grupos.flatMap(g => g.tramos.map(t => t.elementos.length))) };
  });
  readonly intervaloActivo = computed(() => {
    const x = this.intervaloElegido();
    return x ? this.paralelas().grupos.find(g => g.r.id === x.region)?.tramos[x.indice] : undefined;
  });

  readonly familiasDemograficas = computed(() => this.alfabeticas().filter(r => CONJUNTOS.has(r.id) && r.fieles !== null));
  readonly demografia = computed(() => {
    const conjuntos = this.nivelDemografico() === 'conjuntos', grupo = this.grupoDemografico();
    const elementos = this.visibles().filter(r => r.fieles !== null && (conjuntos ? CONJUNTOS.has(r.id)
      : !CONJUNTOS.has(r.id) && (!grupo || this.cadenas.get(r.id)!.slice(0, -1).some(a => a.id === grupo))));
    elementos.sort((a, b) => b.fieles! - a.fieles!);
    return { elementos, max: Math.max(1, ...elementos.map(r => r.fielesMax ?? r.fieles!)) };
  });
}
