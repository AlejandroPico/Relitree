import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { Datos, Region, Relacion, Religion } from './datos';
import { Estado } from './estado';
import { I18n } from './i18n';
import { ListaAtlas } from './lista-atlas';
import { EPOCAS_ATLAS, HazAtlas, MARCADORES, agruparEnlaces, enlacesVisibles, epocaDe } from './atlas-analisis';
import { nivelesGrafo, POR_FECHA } from './analisis';
import { descargarArchivo } from './descargar';
import type { Proyeccion, Vector3 } from './geometria-cono';
import {
  arcoEstratos, arcoGlobo, CamaraAtlas, distanciaSegmento, esfera, lazoGlobo,
  proyectarAtlas, RETICULA_GLOBO, tierraNaturalEarth, visibleGlobo,
} from './geometria-atlas';

const ALTURA = (epoca: number) => -.95 + epoca * .39;
const CAMARAS = {
  globo: { giro: -.48, inclinacion: .32, zoom: 1, panX: 0, panY: 0 },
  estratos: { giro: -.36, inclinacion: -.29, zoom: 1, panX: 0, panY: 0 },
};
interface NodoAtlas { punto: Vector3; color: string; nombre: string; radio: number; r?: Religion; region?: Region; segmentos?: ReturnType<Estado['segmentosAspectos']>; }
interface CaminoAtlas {
  puntos: Vector3[];
  color: string;
  ancho: number;
  influencia: boolean;
  haz?: HazAtlas;
  rel?: Relacion;
}
interface Marcado { p: Proyeccion; nodo: NodoAtlas; radio: number; }
interface Trazo { puntos: (Proyeccion | null)[]; ancho: number; enlace: CaminoAtlas; }
type PuntoPantalla = { x: number; y: number };

@Component({
  selector: 'app-espacio-atlas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './espacio-atlas.html',
  imports: [ListaAtlas],
})
export class EspacioAtlas {
  readonly d = inject(Datos);
  readonly estado = inject(Estado);
  readonly i18n = inject(I18n);
  readonly tema = input.required<string>();
  readonly esGlobo = computed(() => this.estado.visualizacion() === 'globo');
  readonly epocas = EPOCAS_ATLAS;
  readonly periodo = signal(-1);
  readonly linaje = signal(false);
  readonly zoom = signal(100);
  readonly regionElegida = signal('');
  readonly hazElegido = signal('');
  readonly textoHover = signal('');
  readonly posicionHover = signal<PuntoPantalla>({ x: 0, y: 0 });
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly tierra = signal<Vector3[][]>([]);
  private readonly tipos = [...this.d.tipos.keys()];
  private readonly genealogia = this.d.relaciones.filter(r => r.clase !== 'influencia');
  private readonly camara = { ...(this.esGlobo() ? CAMARAS.globo : CAMARAS.estratos) };
  private readonly dedos = new Map<number, PuntoPantalla>();
  private inicio: PuntoPantalla = { x: 0, y: 0 };
  private arrastre = false;
  private pan = false;
  private multitoque = false;
  private ruedaMarco = 0;
  private ancho = 0;
  private alto = 0;
  private marcados: Marcado[] = [];
  private trazos: Trazo[] = [];

  readonly disponibles = computed(() => this.d.religiones.filter(r => !this.estado.ocultos().has(r.id)));
  private readonly relaciones = computed(() => enlacesVisibles(this.d.relaciones,
    new Set(this.disponibles().map(r => r.id)), this.estado.capaInfluencias()));
  private readonly parientes = computed(() => {
    const id = this.estado.seleccion();
    return id ? nivelesGrafo(this.d.porId.get(id), this.disponibles(), this.genealogia) : null;
  });
  private readonly posiciones = new Map(this.d.religiones.map(r => [r.id, this.posicionEstrato(r)]));
  readonly estratos = computed(() => {
    const periodo = this.periodo(), parientes = this.linaje() ? this.parientes() : null;
    const elementos = this.disponibles().filter(r =>
      (periodo < 0 || epocaDe(r.inicio) === periodo) && (!parientes || parientes.has(r.id)));
    const ids = new Set(elementos.map(r => r.id));
    const escala = this.estado.escalaGrosorFieles();
    const caminos: CaminoAtlas[] = this.relaciones().filter(r => ids.has(r.origen) && ids.has(r.destino)).map(rel => {
      const destino = this.d.porId.get(rel.destino)!;
      return { rel, influencia: rel.clase === 'influencia', color: this.estado.color(destino),
        puntos: arcoEstratos(this.posiciones.get(rel.origen)!, this.posiciones.get(rel.destino)!),
        ancho: escala ? (rel.principal ? 1 : .65) * (1.3 + 5.7 * escala(destino.fieles)) : (rel.principal ? 1.65 : 1.05) };
    });
    const nodos: NodoAtlas[] = elementos.map(r => ({
      r, punto: this.posiciones.get(r.id)!, color: this.estado.color(r),
      nombre: r.nombre, radio: 1.8 + r.importancia * .65,
    }));
    return { caminos, nodos };
  });

  readonly conexionesGlobo = computed(() => {
    const periodo = this.periodo();
    const pertenece = (r: Religion) => periodo < 0 || epocaDe(r.inicio) === periodo;
    const relaciones = this.relaciones().filter(r => pertenece(this.d.porId.get(r.origen)!) ||
      pertenece(this.d.porId.get(r.destino)!));
    const haces = agruparEnlaces(relaciones, id => this.d.porId.get(id)!.region);
    const visibles = new Set(this.disponibles().filter(pertenece).map(r => r.id));
    for (const r of relaciones) {
      visibles.add(r.origen);
      visibles.add(r.destino);
    }
    const porRegion = new Map<string, Religion[]>();
    for (const r of this.disponibles()) {
      if (!visibles.has(r.id)) continue;
      const elementos = porRegion.get(r.region) ?? [];
      elementos.push(r);
      porRegion.set(r.region, elementos);
    }
    const caminos: CaminoAtlas[] = haces.map(haz => {
      const [lonA, latA] = MARCADORES[haz.a], [lonB, latB] = MARCADORES[haz.b];
      const relieve = .13 + (haz.influencia ? .075 : 0) + (haz.a > haz.b ? .034 : 0);
      const puntos = haz.a === haz.b ? lazoGlobo(lonA, latA, relieve) :
        arcoGlobo(esfera(lonA, latA), esfera(lonB, latB), relieve);
      return { haz, influencia: haz.influencia, puntos, color: this.d.region.get(haz.a)!.color,
        ancho: 1 + Math.min(7, Math.sqrt(haz.relaciones.length) * .55) };
    });
    const nodos: NodoAtlas[] = this.d.regiones.filter(r => porRegion.has(r.id)).map(region => {
      const [lon, lat] = MARCADORES[region.id];
      return { punto: esfera(lon, lat, 1.014), color: region.color, nombre: region.nombre, radio: this.estado.capaAspectos() ? 9 : 6, region,
        segmentos: this.estado.segmentosAspectos(porRegion.get(region.id)!) };
    });
    return { haces, caminos, nodos, porRegion };
  });
  readonly haz = computed(() => this.conexionesGlobo().haces.find(h => h.id === this.hazElegido()));
  readonly region = computed(() => {
    const id = this.regionElegida(), elementos = this.conexionesGlobo().porRegion.get(id);
    return elementos ? { nombre: this.d.region.get(id)!.nombre, elementos: [...elementos].sort(POR_FECHA) } : null;
  });

  constructor() {
    const destruir = inject(DestroyRef);
    if (this.esGlobo()) {
      const carga = new AbortController();
      fetch('atlas-natural-earth.svg', { signal: carga.signal })
        .then(r => r.ok ? r.text() : '')
        .then(svg => this.tierra.set(tierraNaturalEarth(svg)))
        .catch(() => undefined);
      destruir.onDestroy(() => carga.abort());
    }
    effect(limpiar => {
      const canvas = this.canvas().nativeElement;
      const medir = () => {
        this.ancho = canvas.clientWidth;
        this.alto = canvas.clientHeight;
        this.solicitarDibujo();
      };
      const observador = new ResizeObserver(medir);
      observador.observe(canvas);
      medir();
      limpiar(() => observador.disconnect());
    });
    effect(() => {
      this.tema(); this.periodo(); this.estado.foco(); this.regionElegida(); this.hazElegido();
      if (this.esGlobo()) { this.conexionesGlobo(); this.tierra(); }
      else this.estratos();
      this.solicitarDibujo();
    });
    destruir.onDestroy(() => cancelAnimationFrame(this.ruedaMarco));
  }

  private posicionEstrato(r: Religion): Vector3 {
    const region = this.d.region.get(r.region)!;
    const epoca = epocaDe(r.inicio);
    const carril = (r.x - region.x) / Math.max(1, region.ancho) - .5;
    const tipo = this.tipos.indexOf(r.tipo) / Math.max(1, this.tipos.length - 1);
    const anio0 = Math.max(this.d.marcas.at(-1)!, EPOCAS_ATLAS[epoca].desde);
    const anio1 = EPOCAS_ATLAS[epoca + 1]?.desde ?? this.d.marcas[0];
    const y0 = this.d.yDe(anio0), y1 = this.d.yDe(anio1);
    const avance = (y0 - this.d.yDe(r.inicio)) / Math.max(1, y0 - y1);
    return { x: (this.d.regiones.indexOf(region) - (this.d.regiones.length - 1) / 2) * .248 + carril * .19,
      y: ALTURA(epoca) + .012, z: (tipo - .5) * 1.05 + (avance - .5) * .12 };
  }

  nombreHaz(h: HazAtlas) {
    return this.d.region.get(h.a)?.nombre + ' → ' + this.d.region.get(h.b)?.nombre;
  }
  cambiarPeriodo(periodo: number) {
    this.periodo.set(periodo);
    this.regionElegida.set('');
    this.hazElegido.set('');
  }
  abrirRegion(id: string) {
    this.hazElegido.set('');
    this.regionElegida.set(id);
  }
  cerrarLista() {
    this.hazElegido.set('');
    this.regionElegida.set('');
  }

  private solicitarDibujo() {
    if (this.ruedaMarco) return;
    this.ruedaMarco = requestAnimationFrame(() => {
      this.ruedaMarco = 0;
      const canvas = this.canvas().nativeElement;
      if (!this.ancho || !this.alto) return;
      const dpr = Math.min(3, devicePixelRatio || 1);
      const w = Math.round(this.ancho * dpr), h = Math.round(this.alto * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      this.dibujar(canvas, dpr);
    });
  }

  private dibujar(canvas: HTMLCanvasElement, dpr: number, exportar = false) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const estilo = getComputedStyle(canvas);
    const fg = estilo.getPropertyValue('--texto').trim();
    const leve = estilo.getPropertyValue('--tenue').trim();
    const fondo = estilo.getPropertyValue('--fondo').trim();
    const acento = estilo.getPropertyValue('--acento').trim();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.ancho, this.alto);
    if (exportar) {
      ctx.fillStyle = fondo;
      ctx.fillRect(0, 0, this.ancho, this.alto);
    }
    const globo = this.esGlobo();
    const proyectar = proyectarAtlas(this.camara, this.ancho, this.alto, globo);
    const proyectarVisible = (v: Vector3): Proyeccion | null => {
      const p = proyectar(v);
      return globo && !visibleGlobo(v, p) ? null : p;
    };
    const foco = this.estado.foco(), id = this.estado.seleccion(), enlaceElegido = this.estado.relacion();
    const escena = globo ? this.conexionesGlobo() : this.estratos();
    const segmentos: Trazo[] = [];
    const marcas: Marcado[] = [];
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const ruta = (puntos: (Proyeccion | null)[]) => {
      ctx.beginPath();
      let anterior = false;
      for (const p of puntos) {
        if (p) {
          if (anterior) ctx.lineTo(p.x, p.y);
          else ctx.moveTo(p.x, p.y);
        }
        anterior = !!p;
      }
    };
    if (globo) {
      const c = proyectar({ x: 0, y: 0, z: 0 }), radio = c.escala * 6 / Math.sqrt(35);
      const luz = ctx.createRadialGradient(c.x - radio * .28, c.y - radio * .44, 0, c.x, c.y, radio * 1.14);
      luz.addColorStop(0, this.tema() === 'dia' ? '#e5efee' : '#263f53');
      luz.addColorStop(1, this.tema() === 'dia' ? '#a4bfca' : '#111d2a');
      ctx.beginPath();
      ctx.arc(c.x, c.y, radio, 0, Math.PI * 2);
      ctx.fillStyle = luz;
      ctx.fill();
      ctx.strokeStyle = leve;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = leve;
      ctx.globalAlpha = .32;
      ctx.lineWidth = .65;
      for (const meridiano of RETICULA_GLOBO) {
        ruta(meridiano.map(proyectarVisible));
        ctx.stroke();
      }
      ctx.strokeStyle = fg;
      ctx.globalAlpha = .67;
      ctx.lineWidth = 1;
      for (const costa of this.tierra()) {
        ruta(costa.map(proyectarVisible));
        ctx.stroke();
      }
      ctx.restore();
    } else {
      this.dibujarPlanos(ctx, proyectar, fg, leve, fondo, acento);
    }

    const prioridad = (c: CaminoAtlas) => c.rel === enlaceElegido && !!c.rel || !!id &&
      (c.rel?.origen === id || c.rel?.destino === id) || c.haz?.id === this.hazElegido();
    const orden = [...escena.caminos].sort((a, b) => Number(!!prioridad(a)) - Number(!!prioridad(b)));
    for (const enlace of orden) {
      const { ancho, influencia, rel, haz } = enlace;
      const marcado = prioridad(enlace);
      const puntos = enlace.puntos.map(proyectarVisible);
      ruta(puntos);
      const deRegion = this.regionElegida() && haz && (haz.a === this.regionElegida() || haz.b === this.regionElegida());
      const deLinaje = rel && foco?.has(rel.origen) && foco.has(rel.destino);
      ctx.globalAlpha = marcado ? .98 : deRegion || deLinaje ? .8 : foco && !globo ? .12 : globo ? .52 : .44;
      ctx.strokeStyle = marcado ? acento : enlace.color;
      ctx.lineWidth = marcado ? ancho + 1.3 : ancho;
      ctx.setLineDash(influencia ? [4, 4] : []);
      ctx.stroke();
      if (marcado && globo) this.flecha(ctx, puntos);
      segmentos.push({ puntos, ancho: ctx.lineWidth, enlace });
    }
    ctx.setLineDash([]);
    for (const { p, nodo } of escena.nodos
      .map(nodo => ({ nodo, p: proyectarVisible(nodo.punto) }))
      .filter((n): n is { nodo: NodoAtlas; p: Proyeccion } => !!n.p)
      .sort((a, b) => a.p.z - b.p.z)) {
      const seleccionado = !!id && nodo.r?.id === id || nodo.region?.id === this.regionElegida();
      const radio = nodo.radio + (seleccionado ? 2 : 0);
      ctx.globalAlpha = foco && nodo.r && !foco.has(nodo.r.id) ? .22 : .96;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radio, 0, Math.PI * 2);
      ctx.fillStyle = nodo.color;
      ctx.fill();
      ctx.strokeStyle = seleccionado ? acento : fondo;
      ctx.lineWidth = seleccionado ? 2 : 1;
      ctx.stroke();
      for (const segmento of nodo.segmentos ?? []) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, radio - 2, (segmento.desde - .25) * Math.PI * 2, (segmento.hasta - .25) * Math.PI * 2);
        ctx.strokeStyle = segmento.color;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      if (nodo.region || seleccionado) {
        ctx.font = '600 11px system-ui, sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeStyle = fondo;
        ctx.strokeText(nodo.nombre, p.x + 9, p.y - 7);
        ctx.fillStyle = fg;
        ctx.fillText(nodo.nombre, p.x + 9, p.y - 7);
      }
      marcas.push({ nodo, p, radio });
    }
    ctx.globalAlpha = 1;
    if (!exportar) { this.marcados = marcas; this.trazos = segmentos; }
  }

  private dibujarPlanos(ctx: CanvasRenderingContext2D, proyectar: (p: Vector3) => Proyeccion,
                        fg: string, leve: string, fondo: string, acento: string) {
    const periodo = this.periodo();
    const escalon = (i: number) => {
      const y = ALTURA(i);
      return [[-1.42, -.62], [1.42, -.62], [1.42, .62], [-1.42, .62]]
        .map(([x, z]) => proyectar({ x, y, z }));
    };
    const planos = EPOCAS_ATLAS.map((e, i) => ({ e, i, borde: escalon(i), z: proyectar({ x: 0, y: ALTURA(i), z: 0 }).z }))
      .sort((a, b) => a.z - b.z);
    ctx.font = '600 11px system-ui, sans-serif';
    for (const { e, i, borde } of planos) {
      const activo = periodo < 0 || i === periodo;
      ctx.globalAlpha = activo ? .56 : .14;
      ctx.beginPath();
      ctx.moveTo(borde[0].x, borde[0].y);
      for (const p of borde.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.closePath();
      ctx.fillStyle = periodo === i ? acento : leve;
      ctx.globalAlpha *= .17;
      ctx.fill();
      ctx.globalAlpha = activo ? .58 : .16;
      ctx.strokeStyle = periodo === i ? acento : leve;
      ctx.lineWidth = 1;
      ctx.stroke();
      for (let j = 1; j < this.d.regiones.length; j++) {
        const x = (j - this.d.regiones.length / 2) * .248, y = ALTURA(i);
        const a = proyectar({ x, y, z: -.62 }), b = proyectar({ x, y, z: .62 });
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      const etiqueta = borde.reduce((a, p) => p.x < a.x ? p : a);
      ctx.globalAlpha = activo ? .95 : .35;
      ctx.strokeStyle = fondo;
      ctx.lineWidth = 3;
      const texto = this.i18n.t(e.id);
      ctx.strokeText(texto, etiqueta.x + 6, etiqueta.y - 6);
      ctx.fillStyle = fg;
      ctx.fillText(texto, etiqueta.x + 6, etiqueta.y - 6);
    }
    ctx.globalAlpha = 1;
  }

  private flecha(ctx: CanvasRenderingContext2D, puntos: (Proyeccion | null)[]) {
    const i = Math.floor(puntos.length * .62);
    const a = puntos[i - 1], b = puntos[i];
    if (!a || !b) return;
    const giro = Math.atan2(b.y - a.y, b.x - a.x);
    ctx.setLineDash([]);
    ctx.beginPath();
    for (const lado of [-1, 1]) {
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - 9 * Math.cos(giro + lado * .48), b.y - 9 * Math.sin(giro + lado * .48));
    }
    ctx.stroke();
  }

  private punto(e: PointerEvent): PuntoPantalla {
    const rect = this.canvas().nativeElement.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }
  private recoger(p: PuntoPantalla): NodoAtlas | CaminoAtlas | undefined {
    const nodo = [...this.marcados].reverse().find(m => Math.hypot(p.x - m.p.x, p.y - m.p.y) <= m.radio + 4)?.nodo;
    if (nodo) return nodo;
    let cercania = Infinity, elegido: CaminoAtlas | undefined;
    for (const t of this.trazos) {
      for (let i = 1; i < t.puntos.length; i++) {
        const a = t.puntos[i - 1], b = t.puntos[i];
        if (!a || !b) continue;
        const d = distanciaSegmento(p.x, p.y, a, b);
        if (d > Math.max(5, t.ancho / 2 + 2) || d > cercania) continue;
        cercania = d;
        elegido = t.enlace;
      }
    }
    return elegido;
  }

  bajar(e: PointerEvent) {
    if (e.button !== 0 && e.button !== 2) return;
    const punto = this.punto(e);
    if (!this.dedos.size) {
      this.inicio = punto;
      this.arrastre = false;
      this.pan = e.button === 2 || e.shiftKey;
      this.multitoque = false;
    }
    this.dedos.set(e.pointerId, punto);
    if (this.dedos.size > 1) { this.multitoque = true; this.arrastre = true; }
    this.canvas().nativeElement.setPointerCapture(e.pointerId);
  }
  mover(e: PointerEvent) {
    const p = this.punto(e), previo = this.dedos.get(e.pointerId);
    if (!previo) {
      if (e.pointerType === 'touch') return;
      const hit = this.recoger(p);
      const etiqueta = hit && ('nombre' in hit ? hit.nombre : hit.haz
        ? this.nombreHaz(hit.haz) + ' · ' + hit.haz.relaciones.length
        : this.d.porId.get(hit.rel!.origen)!.nombre + ' → ' + this.d.porId.get(hit.rel!.destino)!.nombre);
      this.textoHover.set(etiqueta ?? '');
      this.posicionHover.set({ x: Math.max(0, Math.min(this.ancho - 170, p.x + 15)), y: Math.min(this.alto - 42, p.y + 14) });
      return;
    }
    if (!this.arrastre && this.dedos.size === 1 && Math.hypot(p.x - this.inicio.x, p.y - this.inicio.y) < 6) return;
    this.arrastre = true;
    this.textoHover.set('');
    const otro = [...this.dedos].find(([id]) => id !== e.pointerId)?.[1];
    if (otro) {
      const antes = Math.hypot(previo.x - otro.x, previo.y - otro.y);
      this.escalar(this.camara.zoom * Math.hypot(p.x - otro.x, p.y - otro.y) / Math.max(1, antes));
      this.camara.panX += (p.x - previo.x) / 2;
      this.camara.panY += (p.y - previo.y) / 2;
    } else if (this.pan) {
      this.camara.panX += p.x - previo.x;
      this.camara.panY += p.y - previo.y;
    } else if (!this.multitoque) {
      this.girar(p.x - previo.x, p.y - previo.y);
    }
    this.dedos.set(e.pointerId, p);
    this.solicitarDibujo();
  }
  subir(e: PointerEvent) {
    const previo = this.dedos.delete(e.pointerId);
    if (!previo || this.dedos.size || this.arrastre || e.button !== 0 || e.type !== 'pointerup') return;
    const hit = this.recoger(this.punto(e));
    if (!hit) { this.cerrarLista(); return; }
    if ('nombre' in hit) {
      if (hit.r) this.estado.elegir(hit.r);
      else this.abrirRegion(hit.region!.id);
    } else if (hit.rel) {
      this.estado.elegirRelacion(hit.rel);
    } else if (hit.haz) {
      this.regionElegida.set('');
      this.hazElegido.set(hit.haz.id);
    }
  }
  private girar(x: number, y: number) {
    this.camara.giro += x * .009;
    this.camara.inclinacion = Math.max(-1.4, Math.min(1.4, this.camara.inclinacion + y * .009));
  }
  private escalar(zoom: number) {
    this.camara.zoom = Math.max(.45, Math.min(5, zoom));
    this.zoom.set(Math.round(this.camara.zoom * 100));
    this.solicitarDibujo();
  }
  ajustarZoom(factor: number) { this.escalar(this.camara.zoom * factor); }
  rueda(e: WheelEvent) {
    e.preventDefault();
    const delta = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? this.alto : 1);
    this.ajustarZoom(Math.exp(-delta * .0016));
  }
  teclas(e: KeyboardEvent) {
    switch (e.key) {
      case 'ArrowLeft': this.girar(-20, 0); break;
      case 'ArrowRight': this.girar(20, 0); break;
      case 'ArrowUp': this.girar(0, -20); break;
      case 'ArrowDown': this.girar(0, 20); break;
      case '+': case '=': this.ajustarZoom(1.2); break;
      case '-': this.ajustarZoom(1 / 1.2); break;
      case '0': this.restablecer(); break;
      default: return;
    }
    e.preventDefault();
    this.solicitarDibujo();
  }
  restablecer() {
    Object.assign(this.camara, this.esGlobo() ? CAMARAS.globo : CAMARAS.estratos);
    this.escalar(1);
  }
  descargarImagen() {
    if (!this.ancho || !this.alto) return;
    const canvas = document.createElement('canvas');
    const dpr = Math.min(3, 5000 / Math.max(this.ancho, this.alto));
    canvas.width = Math.round(this.ancho * dpr);
    canvas.height = Math.round(this.alto * dpr);
    this.dibujar(canvas, dpr, true);
    canvas.toBlob(blob => { if (blob) descargarArchivo(blob, 'relitree-' + this.estado.visualizacion() + '.png'); }, 'image/png');
  }
}
