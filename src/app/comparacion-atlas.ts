import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Datos, Religion } from './datos';
import { Estado } from './estado';
import { I18n } from './i18n';
import { Desplazamiento } from './desplazamiento';
import { POR_FECHA } from './analisis';
import { EPOCAS_ATLAS, agruparEnlaces, enlacesVisibles, epocaDe, familiasAtlas } from './atlas-analisis';
import { ListaAtlas } from './lista-atlas';
import { descargarArchivo } from './descargar';

const DISPERSION = { ancho: 1040, alto: 590 };
const X0 = 96, X1 = 990, Y0 = 32, Y1 = 365, Y_FALTAN = 421;

interface Bloque {
  id: string;
  epoca: number;
  nombre: string;
  color: string;
  elementos: Religion[];
  segmentos?: ReturnType<Estado['segmentosAspectos']>;
  x: number;
  y: number;
  alto: number;
  entrada: number;
  salida: number;
}

@Component({
  selector: 'app-comparacion-atlas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Desplazamiento, ListaAtlas],
  templateUrl: './comparacion-atlas.html',
})
export class ComparacionAtlas {
  readonly d = inject(Datos);
  readonly estado = inject(Estado);
  readonly i18n = inject(I18n);
  readonly dispersion = computed(() => this.estado.visualizacion() === 'antiguedad');
  readonly epocas = EPOCAS_ATLAS;
  private readonly grafico = viewChild.required<ElementRef<SVGSVGElement>>('grafico');
  readonly limites = { x0: X0, x1: X1, y0: Y0, y1: Y1, faltan: Y_FALTAN };
  readonly hazElegido = signal('');
  readonly bloqueElegido = signal('');
  readonly zoom = signal(100);
  private readonly familia = familiasAtlas(this.d.relaciones, this.d.porId);
  readonly visibles = computed(() => this.d.religiones.filter(r => !this.estado.ocultos().has(r.id)));
  private readonly idiomaNumerico = new Intl.NumberFormat(this.i18n.idioma, { notation: 'compact' });
  private readonly cifras = this.d.religiones.filter(r => (r.fieles ?? 0) > 0);
  private readonly limitesLog = {
    inf: this.cifras.length ? Math.floor(Math.log10(Math.min(...this.cifras.map(r => r.fieles!)))) : 0,
    sup: Math.ceil(Math.log10(Math.max(10, ...this.cifras.map(r => r.fielesMax ?? r.fieles!)))),
  };

  color(r: Religion) { return this.estado.color(r); }
  private x(anio: number) {
    const reciente = this.d.yDe(this.d.marcas[0]), antiguo = this.d.yDe(this.d.marcas.at(-1)!);
    return X1 - (X1 - X0) * (this.d.yDe(anio) - reciente) / Math.max(1, antiguo - reciente);
  }
  private y(n: number) {
    const { inf, sup } = this.limitesLog;
    return Y1 - (Y1 - Y0) * (Math.log10(n) - inf) / Math.max(1, sup - inf);
  }
  readonly marcasAnio = this.d.marcas.slice().reverse().reduce<{ x: number; etiqueta: string }[]>((marcas, anio) => {
    const x = this.x(anio);
    if (!marcas.length || x - marcas.at(-1)!.x >= 88) marcas.push({ x, etiqueta: this.i18n.anio(anio) });
    else if (anio === this.d.marcas[0]) marcas[marcas.length - 1] = { x, etiqueta: this.i18n.anio(anio) };
    return marcas;
  }, []);
  readonly marcasPoblacion = Array.from({ length: this.limitesLog.sup - this.limitesLog.inf + 1 }, (_, i) => {
    const n = 10 ** (this.limitesLog.inf + i);
    return { y: this.y(n), etiqueta: this.idiomaNumerico.format(n) };
  });
  readonly puntos = computed(() => {
    const filas: number[] = [];
    const puntos = [...this.visibles()].sort(POR_FECHA).map(r => {
      const x = this.x(r.inicio);
      const n = r.fieles;
      if (n !== null && n > 0) {
        return { r, x, y: this.y(n), max: r.fielesMax && r.fielesMax > n ? this.y(r.fielesMax) : null,
          conocidos: true, radio: 3 + r.importancia * 1.15 };
      }
      let fila = filas.findIndex(ultimo => x - ultimo >= 10);
      if (fila === -1) fila = filas.length;
      filas[fila] = x;
      return { r, x, y: Y_FALTAN + 16 + fila * 9, max: null, conocidos: false, radio: 2 + r.importancia * .5 };
    });
    const alto = Math.max(DISPERSION.alto, Y_FALTAN + 64 + filas.length * 9);
    return { puntos: puntos.sort((a, b) => a.r.importancia - b.r.importancia),
      alto, plano: { ancho: DISPERSION.ancho, alto } };
  });
  readonly etiquetas = computed(() => {
    const prioridad = [...this.puntos().puntos].reverse().filter(p => p.conocidos && p.r.importancia >= 5);
    const usadas: { x: number; y: number; ancho: number }[] = [];
    return prioridad.filter(p => {
      const ancho = p.r.nombre.length * 6.7;
      const x = p.x > 790 ? p.x - ancho - 12 : p.x + 12;
      if (usadas.some(a => Math.abs(a.y - p.y) < 15 && a.x < x + ancho && x < a.x + a.ancho)) return false;
      usadas.push({ x, y: p.y, ancho });
      return true;
    });
  });
  rotulo(r: Religion) {
    return r.nombre + ' · ' + this.i18n.anio(r.inicio) + ' · ' +
      (r.fieles ? this.i18n.cantidad(r.fieles, r.fielesMax) : this.i18n.t('sinCifraAtlas'));
  }

  readonly aluvial = computed(() => {
    const bloques = new Map<string, Bloque>();
    const porReligion = new Map<string, string>();
    const ocultos = this.estado.ocultos();
    const porAspectos = this.estado.agruparAspectos() ? this.estado.gruposPorTradicion() : null;
    for (const r of this.estado.religionesEnTrazado()) {
      const aspecto = porAspectos?.get(r.id);
      const familia = aspecto?.id ?? this.familia.get(r.id)!;
      const epoca = epocaDe(r.inicio);
      const id = epoca + ':' + familia;
      porReligion.set(r.id, id);
      let b = bloques.get(id);
      if (!b) {
        const referencia = this.d.porId.get(familia);
        const region = this.d.region.get(referencia?.region ?? r.region)!;
        const nombre = aspecto?.nombre ?? referencia?.nombre ?? region.nombre + ' · ' + this.i18n.t('otrasAtlas');
        b = { id, epoca, nombre, color: aspecto?.color ?? region.color, elementos: [], x: 90 + epoca * 254, y: 0,
          alto: 0, entrada: 0, salida: 0 };
        bloques.set(id, b);
      }
      if (!ocultos.has(r.id)) b.elementos.push(r);
    }
    const ids = new Set(porReligion.keys());
    const relaciones = enlacesVisibles(this.d.relaciones, ids, this.estado.capaInfluencias());
    const hacesReservados = agruparEnlaces(relaciones, id => porReligion.get(id)!);
    const anchoDe = (cantidad: number) => cantidad * .7;
    for (const haz of hacesReservados) {
      bloques.get(haz.a)!.salida += anchoDe(haz.relaciones.length);
      bloques.get(haz.b)!.entrada += anchoDe(haz.relaciones.length);
    }
    let alto = 520;
    for (const [i] of EPOCAS_ATLAS.entries()) {
      let y = 52;
      const columna = [...bloques.values()].filter(b => b.epoca === i)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, this.i18n.idioma));
      for (const b of columna) {
        b.y = y;
        b.alto = Math.max(15, b.entrada, b.salida);
        b.entrada = b.y + (b.alto - b.entrada) / 2;
        b.salida = b.y + (b.alto - b.salida) / 2;
        y += b.alto + 15;
      }
      alto = Math.max(alto, y + 24);
    }
    const bandas = hacesReservados.sort((a, b) => bloques.get(a.b)!.y - bloques.get(b.b)!.y ||
      bloques.get(a.a)!.y - bloques.get(b.a)!.y).flatMap(haz => {
      const a = bloques.get(haz.a)!, b = bloques.get(haz.b)!;
      const reservado = anchoDe(haz.relaciones.length);
      const y0 = a.salida + reservado / 2, y1 = b.entrada + reservado / 2;
      a.salida += reservado;
      b.entrada += reservado;
      const visibles = haz.relaciones.filter(rel => !ocultos.has(rel.origen) && !ocultos.has(rel.destino));
      if (!visibles.length) return [];
      const grosor = anchoDe(visibles.length);
      const adelante = b.epoca > a.epoca;
      const x0 = a.x + 12, x1 = b.x + (adelante ? 0 : 12);
      const c1 = x0 + (adelante ? (x1 - x0) * .45 : 60);
      const c2 = adelante ? x1 - (x1 - x0) * .45 : x1 + 66;
      const bucle = a === b ? 13 + grosor / 2 : 0;
      const camino = `M${x0},${y0} C${c1},${y0 - bucle} ${c2},${y1 + bucle} ${x1},${y1}`;
      return [{ ...haz, relaciones: visibles, camino, grosor, color: a.color, nombre: a.nombre + ' → ' + b.nombre }];
    });
    const todos = [...bloques.values()];
    if (!porAspectos && this.estado.capaColor()) {
      for (const b of todos) b.segmentos = this.estado.segmentosAspectos(b.elementos);
    }
    return { bloques: todos, bandas, plano: { ancho: 1570, alto } };
  });
  readonly haz = computed(() => this.aluvial().bandas.find(h => h.id === this.hazElegido()));
  readonly bloque = computed(() => this.aluvial().bloques.find(b => b.id === this.bloqueElegido()));

  elegirHaz(id: string) {
    this.bloqueElegido.set('');
    this.hazElegido.set(this.hazElegido() === id ? '' : id);
  }
  elegirBloque(id: string) {
    this.hazElegido.set('');
    this.bloqueElegido.set(this.bloqueElegido() === id ? '' : id);
  }
  ajustarZoom(factor: number) {
    this.zoom.set(Math.max(100, Math.min(800, Math.round(this.zoom() * factor))));
  }
  restablecer() { this.zoom.set(100); }
  descargarImagen() {
    const svg = this.grafico().nativeElement;
    const copia = svg.cloneNode(true) as SVGSVGElement;
    const { width, height } = svg.viewBox.baseVal;
    copia.setAttribute('width', String(width));
    copia.setAttribute('height', String(height));
    const elementos = [svg, ...svg.querySelectorAll('text, line, circle, path, rect')];
    const copias = [copia, ...copia.querySelectorAll('text, line, circle, path, rect')];
    const propiedades = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'paint-order',
      'opacity', 'font-family', 'font-size', 'font-weight'];
    elementos.forEach((elemento, i) => {
      const estilo = getComputedStyle(elemento);
      const destino = copias[i] as SVGElement;
      for (const prop of propiedades) destino.style.setProperty(prop, estilo.getPropertyValue(prop));
    });
    const fondo = document.createElementNS(svg.namespaceURI, 'rect');
    fondo.setAttribute('width', '100%');
    fondo.setAttribute('height', '100%');
    fondo.setAttribute('fill', getComputedStyle(svg).getPropertyValue('--fondo').trim());
    copia.prepend(fondo);
    const xml = new XMLSerializer().serializeToString(copia);
    descargarArchivo(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }), 'relitree-' + this.estado.visualizacion() + '.svg');
  }
}
