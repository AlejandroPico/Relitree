import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { Datos, Relacion, Religion } from './datos';
import { Estado } from './estado';
import { I18n } from './i18n';

@Component({
  selector: 'app-lista-atlas',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="atlas-lista" [attr.aria-label]="titulo()">
      <header><strong>{{ titulo() }}</strong>
        <button type="button" class="atlas-cierre" (click)="cerrar.emit()" [attr.aria-label]="i18n.t('cerrar')">×</button>
      </header>
      @if (relaciones().length) {
        <ul>
          @for (r of relaciones(); track r) {
            <li><button type="button" (click)="estado.elegirRelacion(r)">
              {{ datos.porId.get(r.origen)?.nombre }} → {{ datos.porId.get(r.destino)?.nombre }}
              <span>{{ i18n.t('r_' + r.clase) }}</span>
            </button></li>
          }
        </ul>
      } @else {
        <ul>
          @for (r of religiones(); track r.id) {
            <li><button type="button" (click)="estado.elegir(r)">
              @if (estado.capaAspectos()) { <i [style.background]="estado.color(r)"></i> }{{ r.nombre }}<span>{{ i18n.anio(r.inicio) }}</span>
            </button></li>
          }
        </ul>
      }
    </aside>
  `,
})
export class ListaAtlas {
  readonly datos = inject(Datos);
  readonly estado = inject(Estado);
  readonly i18n = inject(I18n);
  readonly titulo = input.required<string>();
  readonly relaciones = input<Relacion[]>([]);
  readonly religiones = input<Religion[]>([]);
  readonly cerrar = output<void>();
}
