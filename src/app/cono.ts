import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender,
  computed, effect, inject, untracked, viewChild,
} from '@angular/core';
import { Datos } from './datos';
import { Estado } from './estado';
import {
  dibujarCono, proyectarCono, VUELTA,
  type EscenaCono, type NodoCono, type Proyeccion, type TrazoCono, type Vector3,
} from './geometria-cono';
import { GLIFOS } from './glifos';
import { I18n } from './i18n';
import { descargarArchivo } from './descargar';

type Proyectar = (p: Vector3) => Proyeccion;
type Punto = { x: number; y: number };
type NodoPantalla = { nodo: NodoCono; punto: Proyeccion; radio: number };
type TrazoPantalla = { trazo: TrazoCono; puntos: Proyeccion[]; profundidad: number };

const acotar = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

@Component({
  selector: 'app-cono',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    :host { position: absolute; inset: 0; display: block; }
    canvas { width: 100%; height: 100%; display: block; touch-action: none; cursor: grab; }
    canvas:active { cursor: grabbing; }
    canvas:focus-visible { outline: 2px solid var(--acento); outline-offset: -2px; }
  `],
  template: `
    <canvas #superficie tabindex="0" [attr.aria-label]="i18n.t('cono')"
      [attr.aria-description]="i18n.t('ayudaCono')" [title]="i18n.t('ayudaCono')"
      (pointerdown)="agarrar($event)" (pointermove)="mover($event)"
      (pointerup)="soltar($event)" (pointercancel)="soltar($event)" (lostpointercapture)="soltar($event)"
      (pointerleave)="salir()" (wheel)="rueda($event)" (keydown)="tecla($event)"></canvas>
  `,
})
export class Cono {
  readonly i18n = inject(I18n);
  private readonly datos = inject(Datos);
  private readonly estado = inject(Estado);
  private readonly lienzo = viewChild.required<ElementRef<HTMLCanvasElement>>('superficie');
  private readonly limitesHistoricos = {
    presente: this.datos.yDe(this.datos.marcas[0]),
    pasado: this.datos.yDe(this.datos.marcas.at(-1)!),
  };
  private readonly limites = computed(() => this.estado.capaEjeTiempo() ? this.limitesHistoricos :
    { presente: 0, pasado: this.estado.trazado().alto ?? 1 });
  private readonly escena = computed(() => {
    const fuentes = this.estado.capaFuentesCono();
    const relaciones = fuentes ? this.datos.relaciones : this.datos.relaciones.filter(r => r.principal || r.clase === 'influencia');
    const puentes = this.estado.mostrarLineasVida() && this.estado.capaPuentes() ? this.estado.ocultos() : null;
    const calendario = this.estado.capaEjeTiempo() ? (anio: number) => this.datos.yDe(anio) : null;
    return dibujarCono(this.estado.trazado(), relaciones, this.limites(), calendario, puentes);
  });
  private readonly punteros = new Map<number, Punto>();
  private readonly iconos = new Map<string, HTMLImageElement>();
  private readonly glifos = new Map<string, Path2D>();
  private nodosPantalla: NodoPantalla[] = [];
  private trazosPantalla: TrazoPantalla[] = [];
  private sobre: string | null = null;
  private giro = -.32;
  private inclinacion = .22;
  private zoom = 1;
  private objetivoY = 0;
  private recorrido = 0;
  private multitoque = false;
  private arrastreTemporal: number | null = null;
  private cuadro = 0;
  private cerrado = false;

  constructor() {
    const destruccion = inject(DestroyRef);
    let medida: ResizeObserver | undefined;
    let tema: MutationObserver | undefined;
    afterNextRender(() => {
      medida = new ResizeObserver(() => this.solicitarDibujo());
      medida.observe(this.lienzo().nativeElement);
      tema = new MutationObserver(() => this.solicitarDibujo());
      tema.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
      this.solicitarDibujo();
    });
    effect(() => {
      this.escena();
      this.estado.clasificacionCapas(); this.estado.capaEjeTiempo();
      this.estado.capaLineasVida(); this.estado.epocasTiempo();
      this.estado.capaRejilla();
      this.estado.capaInfluencias();
      this.estado.escalaGrosorFieles();
      this.estado.ocultos();
      this.estado.foco();
      this.solicitarDibujo();
    });
    effect(() => {
      const peticion = this.estado.irA();
      if (peticion) untracked(() => this.enfocar(peticion.id));
    });
    destruccion.onDestroy(() => {
      this.cerrado = true;
      cancelAnimationFrame(this.cuadro);
      medida?.disconnect();
      tema?.disconnect();
    });
  }

  private solicitarDibujo(): void {
    if (this.cuadro || this.cerrado) return;
    this.cuadro = requestAnimationFrame(() => { this.cuadro = 0; this.dibujar(); });
  }

  private dibujar(): void {
    const lienzo = this.lienzo().nativeElement;
    this.pintar(lienzo, lienzo.clientWidth, lienzo.clientHeight, Math.min(2, window.devicePixelRatio || 1));
  }

  private pintar(lienzo: HTMLCanvasElement, ancho: number, alto: number, dpr: number, captura = false): void {
    if (!ancho || !alto) return;
    const ctx = lienzo.getContext('2d');
    if (!ctx) return;
    const pixelesX = Math.round(ancho * dpr), pixelesY = Math.round(alto * dpr);
    if (lienzo.width !== pixelesX || lienzo.height !== pixelesY) {
      lienzo.width = pixelesX;
      lienzo.height = pixelesY;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, ancho, alto);
    const estilos = getComputedStyle(document.documentElement);
    const fondo = estilos.getPropertyValue('--fondo').trim() || '#11171d';
    const texto = estilos.getPropertyValue('--texto').trim() || '#e7eaee';
    const tenue = estilos.getPropertyValue('--tenue').trim() || '#a5b0bc';
    const acento = estilos.getPropertyValue('--acento').trim() || '#6abfe2';
    if (captura) {
      ctx.fillStyle = fondo;
      ctx.fillRect(0, 0, ancho, alto);
    }
    const escala = this.escalaProyeccion(ancho, alto);
    const proyectar = proyectarCono({
      giro: this.giro, inclinacion: this.inclinacion, escala, objetivoY: this.objetivoY,
      centroX: ancho / 2, centroY: alto / 2 + 8,
    });
    const escena = this.escena();
    const trazos = this.proyectarTrazos(escena, proyectar);
    this.pintarSuperficie(ctx, escena, proyectar, tenue);
    this.pintarFechas(ctx, escena, proyectar, { fondo, tenue }, ancho, alto, escala);
    this.pintarSubsectores(ctx, escena, proyectar);
    this.pintarTrazos(ctx, escena, trazos);
    this.pintarPuntos(ctx, escena, proyectar, { fondo, texto, acento }, ancho, alto);
    // Las etiquetas de sectores se calculan al final para que permanezcan legibles al girar.
    this.rotularSectores(ctx, escena, proyectar, fondo, ancho, alto);
  }

  private trazar(ctx: CanvasRenderingContext2D, puntos: Punto[], cerrar = false): void {
    const primero = puntos[0];
    if (!primero) return;
    ctx.beginPath();
    ctx.moveTo(primero.x, primero.y);
    for (let i = 1; i < puntos.length; i++) ctx.lineTo(puntos[i].x, puntos[i].y);
    if (cerrar) ctx.closePath();
  }

  private anillo(escena: EscenaCono, proyectar: Proyectar, y: number): Proyeccion[] {
    return Array.from({ length: 65 }, (_, i) => proyectar(escena.superficie(VUELTA * i / 64, y)));
  }

  private pintarSuperficie(ctx: CanvasRenderingContext2D, escena: EscenaCono, proyectar: Proyectar, tenue: string): void {
    const { pasado, presente } = this.limites();
    const malla = [];
    for (const sector of escena.sectores) {
      const base = proyectar(escena.superficie(sector.desde, pasado));
      for (let i = 0; i < 6; i++) {
        const a = sector.desde + (sector.hasta - sector.desde) * i / 6;
        const b = sector.desde + (sector.hasta - sector.desde) * (i + 1) / 6;
        const puntos = [
          proyectar(escena.superficie(a, pasado)), proyectar(escena.superficie(a, presente)),
          proyectar(escena.superficie(b, presente)), proyectar(escena.superficie(b, pasado)),
        ];
        malla.push({ puntos, color: sector.region.color, z: (puntos[1].z + puntos[2].z) / 2 });
      }
      this.trazar(ctx, [base, proyectar(escena.superficie(sector.desde, presente))]);
      ctx.strokeStyle = tenue;
      ctx.globalAlpha = .26;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    for (const panel of malla.sort((a, b) => a.z - b.z)) {
      this.trazar(ctx, panel.puntos, true);
      ctx.globalAlpha = panel.z >= 0 ? .101 : .05;
      ctx.fillStyle = panel.color;
      ctx.fill();
    }
    this.trazar(ctx, this.anillo(escena, proyectar, presente));
    ctx.strokeStyle = tenue;
    ctx.lineWidth = 1;
    ctx.globalAlpha = .58;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  private proyectarTrazos(escena: EscenaCono, proyectar: Proyectar): TrazoPantalla[] {
    const ocultos = this.estado.ocultos(), influencias = this.estado.capaInfluencias();
    const vidas = this.estado.mostrarLineasVida();
    return escena.trazos.flatMap(trazo => {
      if (!vidas && (trazo.clase === 'vida' || trazo.clase === 'extension')) return [];
      if (ocultos.has(trazo.id) || (trazo.relacion && ocultos.has(trazo.relacion.origen)) ||
          (trazo.clase === 'influencia' && !influencias)) return [];
      const puntos = trazo.puntos.map(proyectar);
      return [{ trazo, puntos, profundidad: (puntos[0].z + puntos.at(-1)!.z) / 2 }];
    }).sort((a, b) => a.profundidad - b.profundidad);
  }

  private pintarTrazos(ctx: CanvasRenderingContext2D, escena: EscenaCono, trazos: TrazoPantalla[]): void {
    const foco = this.estado.foco(), relacion = this.estado.relacion();
    const escala = this.estado.escalaGrosorFieles();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const { trazo, puntos, profundidad } of trazos) {
      const r = escena.nodos.get(trazo.id)!.r;
      const interactiva = trazo.relacion;
      const destacada = !foco || (foco.has(r.id) &&
        (!interactiva || (relacion ? relacion === interactiva : foco.has(interactiva.origen))));
      const avanzada = profundidad > -.12;
      ctx.globalAlpha = destacada ? (avanzada ? 1 : .42) * (trazo.clase === 'influencia' ? .4 : .8) : .1;
      ctx.strokeStyle = this.estado.color(r);
      const principal = trazo.clase === 'rama' || trazo.clase === 'vida';
      const base = escala ? .9 + 4.7 * escala(r.fieles) : 1.3;
      ctx.lineWidth = acotar(base * (principal ? 1 : .58) * Math.sqrt(this.zoom), principal ? .8 : .55, principal ? 10 : 6);
      ctx.setLineDash(trazo.clase === 'influencia' ? [4, 5]
        : trazo.clase === 'extension' || interactiva?.clase === 'renacimiento' ? [1.5, 4]
        : trazo.clase === 'fuente' ? [5, 2] : []);
      this.trazar(ctx, puntos);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    this.trazosPantalla = trazos;
  }

  private pintarPuntos(ctx: CanvasRenderingContext2D, escena: EscenaCono, proyectar: Proyectar,
                        colores: { fondo: string; texto: string; acento: string }, ancho: number, alto: number): void {
    const ocultos = this.estado.ocultos(), seleccion = this.estado.seleccion(), foco = this.estado.foco();
    const puntos = [...escena.nodos.values()].flatMap(nodo => {
      if (ocultos.has(nodo.r.id)) return [];
      const punto = proyectar(nodo.punto);
      if (punto.x < -22 || punto.x > ancho + 22 || punto.y < -22 || punto.y > alto + 22) return [];
      const radio = acotar((1.45 + nodo.r.importancia * .44) * Math.sqrt(this.zoom), 2, 13);
      return [{ nodo, punto, radio }];
    }).sort((a, b) => a.punto.z - b.punto.z);

    for (const { nodo, punto, radio } of puntos) {
      const r = nodo.r, color = this.estado.color(r), elegida = r.id === seleccion;
      ctx.globalAlpha = foco && !foco.has(r.id) ? .22 : punto.z >= -.25 || elegida ? 1 : .53;
      ctx.beginPath();
      ctx.arc(punto.x, punto.y, radio, 0, VUELTA);
      ctx.fillStyle = colores.fondo;
      ctx.fill();
      ctx.strokeStyle = elegida ? colores.acento : color;
      ctx.lineWidth = elegida ? 2 : 1.15;
      ctx.setLineDash(r.fin === null ? [] : [2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      this.pintarIcono(ctx, nodo, punto, radio, color);
    }
    ctx.globalAlpha = 1;
    this.nodosPantalla = puntos;
    const labels = puntos.filter(({ nodo, punto }) =>
      nodo.r.id === seleccion || nodo.r.id === this.sobre || nodo.r.id === 'origen' ||
      (punto.z >= -.18 && nodo.r.importancia >= (this.zoom > 2.4 ? 2 : ancho < 600 ? 5 : 4)));
    labels.sort((a, b) => {
      const prioridad = (p: NodoPantalla) =>
        (p.nodo.r.id === seleccion ? 20 : p.nodo.r.id === this.sobre ? 18 : p.nodo.r.id === 'origen' ? 16 : 0)
          + p.nodo.r.importancia;
      return prioridad(b) - prioridad(a) || b.punto.z - a.punto.z;
    });
    ctx.font = ancho < 600 ? '10px system-ui, sans-serif' : '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = colores.fondo;
    ctx.fillStyle = colores.texto;
    const ocupados: { x: number; y: number; ancho: number }[] = [];
    for (const { nodo, punto, radio } of labels) {
      const texto = nodo.r.nombre;
      const mitad = ctx.measureText(texto).width / 2 + 5;
      const x = acotar(punto.x, mitad + 4, ancho - mitad - 4), y = punto.y + radio + 9;
      if (y < 51 || y > alto - 8 || ocupados.some(f => Math.abs(f.y - y) < 14 && Math.abs(f.x - x) < f.ancho + mitad)) continue;
      ocupados.push({ x, y, ancho: mitad });
      ctx.strokeText(texto, x, y);
      ctx.fillText(texto, x, y);
    }
  }

  private pintarIcono(ctx: CanvasRenderingContext2D, nodo: NodoCono, punto: Punto, radio: number, color: string): void {
    const { r } = nodo;
    if (radio < 4.2) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(punto.x, punto.y, Math.max(.7, radio - 1.25), 0, VUELTA);
      ctx.fill();
      return;
    }
    if (r.icono) {
      let icono = this.iconos.get(r.icono);
      if (!icono) {
        icono = new Image();
        icono.onload = () => this.solicitarDibujo();
        icono.src = r.icono;
        this.iconos.set(r.icono, icono);
      }
      if (icono.complete && icono.naturalWidth) {
        const lado = radio * (r.heredado ? .9 : 1.28);
        ctx.save();
        ctx.beginPath();
        ctx.arc(punto.x, punto.y, radio - 1, 0, VUELTA);
        ctx.clip();
        ctx.fillStyle = '#f6f3ea';
        ctx.fillRect(punto.x - radio, punto.y - radio, 2 * radio, 2 * radio);
        const proporcion = lado / Math.max(icono.naturalWidth, icono.naturalHeight);
        const w = icono.naturalWidth * proporcion, h = icono.naturalHeight * proporcion;
        if (r.heredado) ctx.globalAlpha *= .56;
        ctx.drawImage(icono, punto.x - w / 2, punto.y - h / 2, w, h);
        ctx.restore();
        return;
      }
    }
    const glifo = GLIFOS[r.tipo] ?? GLIFOS['mon'];
    let path = this.glifos.get(glifo.d);
    if (!path) {
      path = new Path2D(glifo.d);
      this.glifos.set(glifo.d, path);
    }
    ctx.save();
    ctx.translate(punto.x, punto.y);
    ctx.scale(radio * .067, radio * .067);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    if (glifo.relleno) ctx.fill(path);
    else ctx.stroke(path);
    ctx.restore();
  }

  private pintarFechas(ctx: CanvasRenderingContext2D, escena: EscenaCono, proyectar: Proyectar,
                       colores: { fondo: string; tenue: string }, ancho: number, alto: number, escala: number): void {
    if (!this.estado.capaEjeTiempo()) return;
    const guiado = this.estado.capaRejilla();
    const epocas = this.estado.epocasTiempo();
    const { pasado, presente } = this.limites();
    const rango = pasado - presente;
    const marcas = this.datos.marcasUniformes(rango * 20 / escala);
    // El lado izquierdo de la proyección queda fijo al girar el cono.
    const meridiano = -this.giro - Math.PI / 2;
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colores.tenue;
    ctx.strokeStyle = colores.fondo;
    const alturas: number[] = [];
    for (const epoca of epocas) {
      this.trazar(ctx, this.anillo(escena, proyectar, epoca.hasta));
      ctx.strokeStyle = colores.tenue;
      ctx.globalAlpha = .5;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.globalAlpha = 1;
      const p = proyectar(escena.superficie(meridiano, epoca.hasta));
      if (p.y > 50 && p.y < alto - 13) {
        const x = Math.max(ctx.measureText(epoca.nombre).width + 7, p.x - 12);
        ctx.strokeStyle = colores.fondo;
        ctx.lineWidth = 3;
        ctx.strokeText(epoca.nombre, x, p.y - 7);
        ctx.fillText(epoca.nombre, x, p.y - 7);
        alturas.push(p.y - 7);
      }
    }
    for (const { y, anio, aproximada } of marcas) {
      const p = proyectar(escena.superficie(meridiano, y));
      if (p.y < 53 || p.y > alto - 16 || p.x > ancho || alturas.some(a => Math.abs(a - p.y) < 22)) continue;
      alturas.push(p.y);
      if (guiado) {
        this.trazar(ctx, this.anillo(escena, proyectar, y));
        ctx.lineWidth = .85;
        ctx.globalAlpha = .23;
        ctx.strokeStyle = colores.tenue;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const etiqueta = (aproximada ? '≈ ' : '') + this.i18n.anio(anio);
      const x = Math.max(ctx.measureText(etiqueta).width + 7, p.x - 7);
      ctx.lineWidth = 3;
      ctx.strokeStyle = colores.fondo;
      ctx.strokeText(etiqueta, x, p.y);
      ctx.fillText(etiqueta, x, p.y);
    }
  }

  private pintarSubsectores(ctx: CanvasRenderingContext2D, escena: EscenaCono, proyectar: Proyectar): void {
    ctx.globalAlpha = .8;
    ctx.lineWidth = 2.3;
    for (const [nivel, fila] of escena.subsectores.entries()) {
      for (const s of fila) {
        const pasos = Math.max(2, Math.ceil((s.hasta - s.desde) * 18));
        const puntos = Array.from({ length: pasos + 1 }, (_, i) =>
          proyectar(escena.superficie(s.desde + (s.hasta - s.desde) * i / pasos,
            this.limites().presente, .022 + nivel * .035)));
        this.trazar(ctx, puntos);
        ctx.strokeStyle = s.region.color;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  private rotularSectores(ctx: CanvasRenderingContext2D, escena: EscenaCono, proyectar: Proyectar,
                        fondo: string, ancho: number, alto: number): void {
    ctx.font = ancho < 600 ? '10px system-ui, sans-serif' : '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 4;
    ctx.strokeStyle = fondo;
    const rotulos = escena.sectores.map(sector => ({
      sector,
      p: proyectar(escena.superficie((sector.desde + sector.hasta) / 2, this.limites().presente, .15)),
    })).sort((a, b) => b.p.z - a.p.z);
    const huecos: { x: number; y: number; mitad: number }[] = [];
    for (const { sector, p } of rotulos) {
      if (p.z < -.08 || p.y < 56 || p.y > alto - 12) continue;
      const mitad = ctx.measureText(sector.region.nombre).width / 2 + 5;
      const x = acotar(p.x, mitad, ancho - mitad);
      if (huecos.some(h => Math.abs(h.x - x) < h.mitad + mitad && Math.abs(h.y - p.y) < 17)) continue;
      huecos.push({ x, y: p.y, mitad });
      ctx.fillStyle = sector.region.color;
      ctx.strokeText(sector.region.nombre, x, p.y);
      ctx.fillText(sector.region.nombre, x, p.y);
    }
  }

  descargarImagen(): void {
    const actual = this.lienzo().nativeElement;
    const { clientWidth: ancho, clientHeight: alto } = actual;
    if (!ancho || !alto) return;
    const copia = document.createElement('canvas');
    const escala = Math.min(4, 8192 / Math.max(ancho, alto), Math.sqrt(24_000_000 / (ancho * alto)));
    this.pintar(copia, ancho, alto, escala, true);
    copia.toBlob(archivo => {
      if (archivo) descargarArchivo(archivo, 'relitree-cono.png');
    }, 'image/png');
  }

  restablecer(): void {
    this.giro = -.32;
    this.inclinacion = .22;
    this.objetivoY = 0;
    this.zoom = 1;
    this.solicitarDibujo();
  }

  private escalaProyeccion(ancho: number, alto: number): number {
    return this.zoom * Math.min(ancho / (ancho < 600 ? 2.85 : 2.65), alto / 2.86);
  }

  agarrar(e: PointerEvent): void {
    if (e.button !== 0 && e.button !== 2) return;
    if (e.button === 2) this.arrastreTemporal = e.pointerId;
    const lienzo = this.lienzo().nativeElement;
    if (!this.punteros.size) { this.recorrido = 0; this.multitoque = false; }
    this.punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lienzo.setPointerCapture?.(e.pointerId);
    lienzo.focus({ preventScroll: true });
    if (this.punteros.size > 1) { this.multitoque = true; this.recorrido = Math.max(this.recorrido, 8); }
  }

  mover(e: PointerEvent): void {
    const previo = this.punteros.get(e.pointerId);
    if (!previo) {
      if (e.pointerType === 'mouse') {
        const id = this.nodoEn(this.local(e))?.nodo.r.id ?? null;
        if (this.sobre !== id) { this.sobre = id; this.solicitarDibujo(); }
      }
      return;
    }
    const actual = { x: e.clientX, y: e.clientY }, dx = actual.x - previo.x, dy = actual.y - previo.y;
    this.punteros.set(e.pointerId, actual);
    this.recorrido += Math.hypot(dx, dy);
    if (this.arrastreTemporal === e.pointerId) {
      if (this.recorrido >= 6) this.desplazarTiempo(dy);
    } else if (this.punteros.size > 1) {
      const otro = [...this.punteros.entries()].find(([id]) => id !== e.pointerId)![1];
      const antes = Math.hypot(previo.x - otro.x, previo.y - otro.y);
      if (antes > 1) this.escalar(Math.hypot(actual.x - otro.x, actual.y - otro.y) / antes);
      this.desplazarTiempo(dy / 2);
    } else if (!this.multitoque) {
      this.rotar(dx * .0075, dy * .0065);
    }
  }

  private desplazarTiempo(dy: number): void {
    const { clientWidth, clientHeight } = this.lienzo().nativeElement;
    const { presente, pasado } = this.limites(), superficie = this.escena().superficie;
    const escala = this.escalaProyeccion(clientWidth, clientHeight);
    this.objetivoY = acotar(this.objetivoY + dy / Math.max(1, escala),
      superficie(0, pasado).y, superficie(0, presente).y);
    this.solicitarDibujo();
  }

  soltar(e: PointerEvent): void {
    const tenia = this.punteros.delete(e.pointerId);
    if (this.arrastreTemporal === e.pointerId) {
      this.arrastreTemporal = null;
      return;
    }
    if (tenia && e.type === 'pointerup' && this.recorrido < 5) this.elegir(this.local(e));
  }

  salir(): void {
    if (this.sobre !== null) { this.sobre = null; this.solicitarDibujo(); }
  }

  rueda(e: WheelEvent): void {
    e.preventDefault();
    this.escalar(Math.exp(-e.deltaY * .0016));
  }

  tecla(e: KeyboardEvent): void {
    switch (e.key) {
      case 'ArrowLeft': this.rotar(-.13, 0); break;
      case 'ArrowRight': this.rotar(.13, 0); break;
      case 'ArrowUp': this.rotar(0, .1); break;
      case 'ArrowDown': this.rotar(0, -.1); break;
      case '+': case '=': this.escalar(1.2); break;
      case '-': this.escalar(1 / 1.2); break;
      case '0': this.restablecer(); break;
      default: return;
    }
    e.preventDefault();
  }

  private rotar(giro: number, altura: number): void {
    this.giro = (this.giro + giro) % VUELTA;
    this.inclinacion = acotar(this.inclinacion + altura, -1.32, 1.32);
    this.solicitarDibujo();
  }

  private escalar(factor: number): void {
    this.zoom = acotar(this.zoom * factor, .65, 7);
    this.solicitarDibujo();
  }

  private enfocar(id: string): void {
    const nodo = this.escena().nodos.get(id);
    if (!nodo) return;
    this.giro = -nodo.angulo;
    this.objetivoY = nodo.punto.y;
    this.zoom = Math.max(1.6, this.zoom);
    this.solicitarDibujo();
  }

  private local(e: PointerEvent): Punto {
    const rect = this.lienzo().nativeElement.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private nodoEn(p: Punto): NodoPantalla | undefined {
    for (let i = this.nodosPantalla.length - 1; i >= 0; i--) {
      const nodo = this.nodosPantalla[i], { punto, radio } = nodo;
      if ((punto.x - p.x) ** 2 + (punto.y - p.y) ** 2 <= Math.max(6, radio + 2.5) ** 2) return nodo;
    }
    return undefined;
  }

  private elegir(p: Punto): void {
    const nodo = this.nodoEn(p);
    if (nodo) { this.estado.elegir(nodo.nodo.r); return; }
    let cerca: TrazoCono | undefined;
    let minimo = 20;
    for (let i = this.trazosPantalla.length - 1; i >= 0; i--) {
      const { trazo, puntos } = this.trazosPantalla[i];
      for (let j = 1; j < puntos.length; j++) {
        const d = distanciaCuadrada(p, puntos[j - 1], puntos[j]);
        if (d < minimo) { cerca = trazo; minimo = d; }
      }
    }
    if (cerca?.relacion) this.estado.elegirRelacion(cerca.relacion);
    else this.estado.elegir(cerca?.id ?? null);
  }
}

function distanciaCuadrada(p: Punto, a: Punto, b: Punto): number {
  const x = b.x - a.x, y = b.y - a.y;
  const longitud = x * x + y * y;
  const t = longitud ? acotar(((p.x - a.x) * x + (p.y - a.y) * y) / longitud, 0, 1) : 0;
  return (p.x - a.x - t * x) ** 2 + (p.y - a.y - t * y) ** 2;
}
