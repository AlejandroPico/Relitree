import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, HostListener, computed, effect, inject, signal, viewChild } from '@angular/core';
import { CRITERIOS_ASPECTOS, type CriterioAspecto } from './aspectos';
import { NgTemplateOutlet } from '@angular/common';
import { Datos, Religion } from './datos';
import { Estado } from './estado';
import { I18n } from './i18n';
import { GLIFOS, UI } from './glifos';
import { CSS_LIENZO, Lienzo } from './lienzo';
import { Enciclopedia } from './enciclopedia';
import { VISTAS, Visualizacion } from './vistas';
import { Explorador } from './explorador';
import { Cono } from './cono';
import { ComparacionAtlas } from './comparacion-atlas';
import { EspacioAtlas } from './espacio-atlas';


interface PulsacionContextual { id: number; x: number; y: number; arrastre: boolean; }
interface SeleccionContextual { x: number; y: number; tiempo: number; }


type Tema = 'dia' | 'tarde' | 'noche' | 'auto';
type Panel = 'buscar' | 'filtros' | 'leyenda' | 'tema' | 'acerca' | 'herramientas' | 'visualizaciones' | null;
const REPO = 'https://github.com/AlejandroPico/Relitree';
const PORTFOLIO = 'https://alejandropico.github.io/Portfolio/';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Lienzo, Enciclopedia, Explorador, Cono, ComparacionAtlas, EspacioAtlas, NgTemplateOutlet],
  templateUrl: './app.html',
})
export class App {
  datos = inject(Datos); estado = inject(Estado); i18n = inject(I18n);
  ui = UI; glifos = GLIFOS; repo = REPO; portfolio = PORTFOLIO;
  editorWeb = 'https://alejandropico.github.io/Editor/'; editorRepo = 'https://github.com/AlejandroPico/Editor';
  temas: Tema[] = ['dia', 'tarde', 'noche', 'auto'];
  readonly vistas = VISTAS;
  readonly criteriosAspectos = CRITERIOS_ASPECTOS;
  readonly ramasAspectoAbiertas = signal<Partial<Record<CriterioAspecto, string>>>({});
  panel = signal<Panel>(null);
  readonly menuContextual = signal<{ x: number; y: number } | null>(null);
  readonly leyendaFijada = signal(false);
  readonly leyendaConEje = computed(() => this.estado.porTerritorios() && this.estado.capaEjeTiempo());
  private readonly contextual = viewChild<ElementRef<HTMLElement>>('contextual');
  private readonly acercaDialog = viewChild<ElementRef<HTMLDialogElement>>('acercaDialog');
  private readonly cono = viewChild(Cono);
  private readonly espacioAtlas = viewChild(EspacioAtlas);
  private readonly comparacionAtlas = viewChild(ComparacionAtlas);
  readonly esEspacioAtlas = computed(() => ['globo', 'estratos'].some(v => v === this.estado.visualizacion()));
  readonly esComparacionAtlas = computed(() => ['antiguedad', 'aluvial'].some(v => v === this.estado.visualizacion()));
  readonly esVistaAtlas = computed(() => this.esEspacioAtlas() || this.esComparacionAtlas());
  readonly menuCaptura = computed(() => this.estado.esLienzo() || this.esVistaAtlas());
  readonly capturaPNG = computed(() => this.estado.esCono() || this.esEspacioAtlas());
  private pulsacionContextual: PulsacionContextual | null = null;
  private seleccionContextual: SeleccionContextual | null = null;
  private temporizadorContextual: ReturnType<typeof setTimeout> | undefined;
  private focoContextual = 0;
  tema = signal<Tema>(leer('relitree.tema') as Tema ?? 'auto');
  temaReal = signal<'dia' | 'tarde' | 'noche'>('noche');
  consulta = signal('');
  resultados = computed(() => this.datos.buscar(this.consulta()));
  instalable = signal<any>(null);
  private lienzo = viewChild(Lienzo);
  readonly explorador = viewChild(Explorador);

  sel = computed(() => this.datos.porId.get(this.estado.seleccion() ?? '') ?? null);
  vinculos = computed(() => {
    const r = this.sel(); if (!r) return [];
    const d = this.datos, t = (k: string) => this.i18n.t(k);
    const it = (id: string, nota: string) => ({ r: d.porId.get(id)!, nota });
    return [
      { titulo: t('origen'), items: d.padres(r.id).map((x) => it(x.origen, t('r_' + x.clase))) },
      { titulo: t('recibe'), items: d.influenciasDe(r.id).map((x) => it(x.origen, '')) },
      { titulo: t('ramas'), items: d.hijas(r.id).map((x) => it(x.destino, this.i18n.anio(d.porId.get(x.destino)!.inicio))).sort((a, b) => a.r.inicio - b.r.inicio) },
      { titulo: t('influye'), items: d.influyeEn(r.id).map((x) => it(x.destino, '')) },
    ].filter((b) => b.items.length);
  });
  rel = computed(() => {
    const x = this.estado.relacion(); if (!x) return null;
    return { clase: x.clase, a: this.datos.porId.get(x.origen)!, b: this.datos.porId.get(x.destino)! };
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cerrarContexto());
    const estilo = document.createElement('style'); estilo.textContent = CSS_LIENZO; document.head.appendChild(estilo);
    this.datos.cargar();
    effect(() => {
      const t = this.tema(); guardar('relitree.tema', t);
      const real = t === 'auto' ? temaPorHora() : t;
      this.temaReal.set(real); document.documentElement.dataset['tema'] = real;
    });
    setInterval(() => { if (this.tema() === 'auto') { const r = temaPorHora(); this.temaReal.set(r); document.documentElement.dataset['tema'] = r; } }, 60000);
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); this.instalable.set(e); });
  }

  abrir(p: Panel) { this.panel.set(this.panel() === p ? null : p); if (p === 'buscar') setTimeout(() => document.querySelector<HTMLInputElement>('.buscador input')?.focus()); }
  info(e: MouseEvent) {
    if (e.altKey) { this.abrir('herramientas'); return; }
    this.cerrarContexto();
    const dialog = this.acercaDialog()?.nativeElement;
    if (dialog && !dialog.open) { this.panel.set('acerca'); dialog.showModal(); }
  }
  cerrarAcerca(): void { this.acercaDialog()?.nativeElement.close(); }
  alCerrarAcerca(): void { if (this.panel() === 'acerca') this.panel.set(null); }
  clicAcerca(e: MouseEvent): void {
    if (e.target === this.acercaDialog()?.nativeElement) this.cerrarAcerca();
  }
  fechaVersion(): string {
    return new Intl.DateTimeFormat(this.i18n.idioma, { dateStyle: 'long' }).format(new Date(2026, 11, 19));
  }
  ir(r: Religion) { this.panel.set(null); this.consulta.set(''); this.estado.elegir(r, this.estado.esLienzo()); }
  color(r: Religion) { return this.estado.color(r); }
  cambiarVista(vista: Visualizacion) {
    this.cerrarContexto();
    this.panel.set(null);
    if (vista === this.estado.visualizacion()) return;
    this.estado.elegir(null);
    this.estado.irA.set(null);
    this.estado.visualizacion.set(vista);
  }
  verArbol(r: Religion) {
    if (!this.estado.esLienzo()) this.cambiarVista('columnas');
    this.estado.elegir(r, true);
  }
  exportar() { this.lienzo()?.exportar(); }
  instalar() { this.instalable()?.prompt(); this.instalable.set(null); }
  wiki(r: Religion) { return `https://${this.i18n.idioma}.wikipedia.org/w/index.php?search=${encodeURIComponent(r.nombre)}`; }
  todos(conj: 'regionesOff' | 'tiposOff', ids: string[], ver: boolean) { this.estado[conj].set(new Set(ver ? [] : ids)); }
  alternarRamasAspecto(criterio: CriterioAspecto, grupo: string): void {
    this.ramasAspectoAbiertas.update(abiertas => ({
      ...abiertas, [criterio]: abiertas[criterio] === grupo ? undefined : grupo,
    }));
  }
  idsRegiones() { return this.datos.regiones.map((r) => r.id); }
  idsTipos() { return [...this.datos.tipos.keys()]; }


  private esSuperficie(e: Event): boolean {
    return e.target instanceof Element && !!e.target.closest('app-lienzo, app-cono, app-explorador, app-comparacion-atlas, app-espacio-atlas');
  }

  @HostListener('pointerdown', ['$event']) iniciarContexto(e: PointerEvent): void {
    if (e.button !== 2 || !this.esSuperficie(e)) {
      if (!(e.target instanceof Element && e.target.closest('.menu-contextual'))) this.cerrarContexto();
      return;
    }
    this.menuContextual.set(null);
    this.pulsacionContextual = { id: e.pointerId, x: e.clientX, y: e.clientY, arrastre: false };
  }

  @HostListener('pointermove', ['$event']) moverContexto(e: PointerEvent): void {
    const pulsacion = this.pulsacionContextual;
    if (pulsacion?.id !== e.pointerId || pulsacion.arrastre ||
        Math.hypot(pulsacion.x - e.clientX, pulsacion.y - e.clientY) < 6) return;
    pulsacion.arrastre = true;
    this.cerrarContexto();
  }

  @HostListener('pointerup', ['$event']) soltarContexto(e: PointerEvent): void {
    const pulsacion = this.pulsacionContextual;
    if (pulsacion?.id !== e.pointerId || e.button !== 2) return;
    this.pulsacionContextual = null;
    if (pulsacion.arrastre || !this.esSuperficie(e)) return;
    const ultima = this.seleccionContextual, ahora = performance.now();
    if (this.capturaPNG() && ultima && ahora - ultima.tiempo <= 320 &&
        Math.hypot(ultima.x - e.clientX, ultima.y - e.clientY) < 24) {
      this.cerrarContexto();
      this.restablecerVista();
      return;
    }
    this.cerrarContexto();
    if (this.capturaPNG()) {
      // El clic sencillo se resuelve al terminar la ventana del doble clic.
      this.seleccionContextual = { x: e.clientX, y: e.clientY, tiempo: ahora };
      this.temporizadorContextual = setTimeout(() => this.mostrarContexto(e.clientX, e.clientY), 320);
    } else {
      this.mostrarContexto(e.clientX, e.clientY);
    }
  }

  @HostListener('pointercancel', ['$event']) cancelarPulsacion(e: PointerEvent): void {
    if (this.pulsacionContextual?.id === e.pointerId) this.pulsacionContextual = null;
  }

  @HostListener('contextmenu', ['$event']) abrirContextual(e: MouseEvent): void {
    if (!this.esSuperficie(e)) return;
    e.preventDefault();
    // El puntero se procesa al soltarlo. El teclado emite solamente contextmenu.
    if (e.button === 2 || this.pulsacionContextual) return;
    const rect = (e.target as Element).getBoundingClientRect();
    this.mostrarContexto(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2);
  }

  private mostrarContexto(x: number, y: number): void {
    this.cerrarContexto();
    const ancho = 242;
    const filas = this.menuCaptura() ? 4 : 2;
    this.menuContextual.set({
      x: Math.max(8, Math.min(x, innerWidth - ancho - 8)),
      y: Math.max(8, Math.min(y, innerHeight - filas * 37 - 22)),
    });
    this.focoContextual = requestAnimationFrame(() =>
      this.contextual()?.nativeElement.querySelector<HTMLElement>('[role="menuitem"]')?.focus());
  }

  cerrarContexto(): void {
    clearTimeout(this.temporizadorContextual);
    cancelAnimationFrame(this.focoContextual);
    this.seleccionContextual = null;
    this.menuContextual.set(null);
  }

  teclasContexto(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      e.stopPropagation();
      this.cerrarContexto();
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    const items = [...(this.contextual()?.nativeElement.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    if (!items.length) return;
    const actual = items.indexOf(document.activeElement as HTMLElement);
    const siguiente = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1
      : (actual + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    e.preventDefault();
    e.stopPropagation();
    items[siguiente].focus();
  }

  abrirFiltrosContexto(): void {
    this.cerrarContexto();
    this.panel.set('filtros');
  }

  fijarLeyenda(): void {
    this.cerrarContexto();
    if (this.panel() === 'leyenda') this.panel.set(null);
    this.leyendaFijada.update(fijada => !fijada);
  }

  restablecerVista(): void {
    this.cerrarContexto();
    if (this.estado.esCono()) this.cono()?.restablecer();
    else if (this.esEspacioAtlas()) this.espacioAtlas()?.restablecer();
    else if (this.esComparacionAtlas()) this.comparacionAtlas()?.restablecer();
    else this.lienzo()?.restablecer();
  }

  capturarVista(): void {
    this.cerrarContexto();
    if (this.estado.esCono()) this.cono()?.descargarImagen();
    else if (this.esEspacioAtlas()) this.espacioAtlas()?.descargarImagen();
    else if (this.esComparacionAtlas()) this.comparacionAtlas()?.descargarImagen();
    else void this.lienzo()?.exportar(true);
  }


  @HostListener('window:keydown', ['$event']) tecla(e: KeyboardEvent) {
    if (this.acercaDialog()?.nativeElement.open) return;
    if (e.key === 'Escape') {
      this.cerrarContexto();
      this.panel.set(null);
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); this.abrir('buscar'); }
  }
}

function leer(k: string): string | null { try { return localStorage.getItem(k); } catch { return null; } }
function guardar(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } }
/** Tema automático según fecha y hora locales: los días son más largos en verano. */
function temaPorHora(): 'dia' | 'tarde' | 'noche' {
  const ahora = new Date(), h = ahora.getHours() + ahora.getMinutes() / 60;
  const dia = Math.floor((+ahora - +new Date(ahora.getFullYear(), 0, 0)) / 864e5);
  const medio = 2.6 * Math.cos(((dia - 172) / 365) * 2 * Math.PI);      // ±2,6 h en torno al solsticio
  const amanece = 7.3 - medio / 2, anochece = 19.2 + medio / 2;
  return h >= amanece && h < anochece - 1.2 ? 'dia' : h >= anochece - 1.2 && h < anochece + 0.9 ? 'tarde' : 'noche';
}
