import { ascendencia, origenes, POR_FECHA } from './analisis';
import type { Region, Relacion, Religion, Trazado } from './datos';

export const CRITERIOS_ASPECTOS = ['divinidad', 'autoridad', 'practicas'] as const;
export type CriterioAspecto = typeof CRITERIOS_ASPECTOS[number];
const SIN_DATOS = 'documentar';

const PALETA: Record<string, string> = {
  mono: '#4d91ed', poli: '#e08433', suprema: '#9b6ce5', unidad: '#28a698',
  dual: '#e45a76', noTeista: '#45a75a', espiritus: '#ac8742', filosofia: '#6079b7',
  plural: '#c85aad', documentar: '#858999',
  papal: '#4d91ed', conciliar: '#e08433', reforma: '#9c6ee1', profetas: '#28a698',
  maestros: '#45a75a', comunidad: '#ac8742', revelaciones: '#c85aad',
  salvacion: '#4d91ed', liberacion: '#9b6ce5', armonia: '#28a698', natural: '#ac8742',
  devocion: '#e08433', ritual: '#e45a76', interioridad: '#c85aad', razon: '#6079b7',
};

export const GRUPOS_ASPECTOS: Record<CriterioAspecto, readonly string[]> = {
  divinidad: ['mono', 'poli', 'suprema', 'unidad', 'dual', 'noTeista', 'espiritus', 'filosofia', 'plural', SIN_DATOS],
  autoridad: ['papal', 'conciliar', 'reforma', 'profetas', 'maestros', 'comunidad', 'revelaciones', SIN_DATOS],
  practicas: ['salvacion', 'liberacion', 'armonia', 'natural', 'devocion', 'ritual', 'interioridad', 'razon', SIN_DATOS],
};

// Se conserva la tipología del atlas como aproximación; los tipos que describen un
// origen (renacimientos, sincretismos o movimientos nuevos) no implican una teología.
const DIVINIDAD_POR_TIPO: Readonly<Record<string, string>> = {
  mon: 'mono', pol: 'poli', hen: 'suprema', pan: 'unidad', dua: 'dual', nte: 'noTeista',
  ani: 'espiritus', cha: 'espiritus', ant: 'espiritus', fil: 'filosofia', sin: 'plural',
};

interface Referencia { familia?: boolean; rama?: string; divinidad?: string; autoridad?: string; practicas?: string; }
const REFERENCIAS: Readonly<Record<string, Referencia>> = {
  cristianismo: { familia: true, practicas: 'salvacion' },
  catolica: { rama: 'catolica', autoridad: 'papal' },
  uniatas: { rama: 'catolica', autoridad: 'papal' },
  veterocatolicos: { rama: 'catolica', autoridad: 'conciliar' },
  lefebvristas: { rama: 'catolica', autoridad: 'papal' },
  palmariana: { rama: 'catolica', autoridad: 'revelaciones' },
  ortodoxa: { rama: 'ortodoxa', autoridad: 'conciliar' },
  miafisismo: { rama: 'ortodoxaOriental', autoridad: 'conciliar' },
  copta: { rama: 'ortodoxaOriental', autoridad: 'conciliar' },
  etiope: { rama: 'ortodoxaOriental', autoridad: 'conciliar' },
  armenia: { rama: 'ortodoxaOriental', autoridad: 'conciliar' },
  'iglesia-oriente': { rama: 'iglesia-oriente', autoridad: 'conciliar' },
  anglicanismo: { rama: 'anglicanismo', autoridad: 'conciliar' },
  luteranismo: { rama: 'protestantismo', autoridad: 'reforma' },
  reformada: { rama: 'protestantismo', autoridad: 'reforma' },
  anabaptismo: { rama: 'protestantismo', autoridad: 'reforma' },
  bautistas: { rama: 'protestantismo', autoridad: 'reforma' },
  metodismo: { rama: 'protestantismo', autoridad: 'reforma' },
  pentecostalismo: { rama: 'protestantismo', autoridad: 'reforma' },
  mormonismo: { rama: 'restauracionismo', divinidad: 'plural', autoridad: 'revelaciones' },
  restauracionismo: { rama: 'restauracionismo', autoridad: 'revelaciones' },
  judaismo: { familia: true, autoridad: 'profetas', practicas: 'ritual' },
  rabinico: { rama: 'rabinico', autoridad: 'maestros' },
  'judaismo-humanista': { divinidad: 'noTeista', autoridad: 'comunidad', practicas: 'razon' },
  islam: { familia: true, autoridad: 'profetas', practicas: 'salvacion' },
  sunismo: { rama: 'sunismo' },
  chiismo: { rama: 'chiismo', autoridad: 'maestros' },
  ibadismo: { rama: 'ibadismo' },
  sufismo: { rama: 'sufismo', autoridad: 'maestros', practicas: 'interioridad' },
  drusos: { familia: true, autoridad: 'maestros', divinidad: 'mono' },
  bahai: { familia: true, autoridad: 'revelaciones' },
  babismo: { familia: true, autoridad: 'revelaciones' },
  sijismo: { familia: true, autoridad: 'maestros', practicas: 'devocion' },
  zoroastrismo: { familia: true, autoridad: 'profetas', practicas: 'salvacion' },
  hinduismo: { familia: true, divinidad: 'plural' },
  vedica: { familia: true, practicas: 'ritual' },
  brahmanismo: { familia: true, divinidad: 'plural', practicas: 'ritual' },
  shivaismo: { rama: 'shivaismo', divinidad: 'suprema', practicas: 'devocion' },
  visnuismo: { rama: 'visnuismo', divinidad: 'suprema', practicas: 'devocion' },
  shaktismo: { rama: 'shaktismo', divinidad: 'suprema', practicas: 'devocion' },
  advaita: { rama: 'advaita', divinidad: 'unidad', autoridad: 'maestros', practicas: 'liberacion' },
  smarta: { divinidad: 'plural', practicas: 'devocion' },
  budismo: { familia: true, autoridad: 'maestros', practicas: 'liberacion' },
  theravada: { rama: 'theravada' },
  mahayana: { rama: 'mahayana' },
  vajrayana: { rama: 'vajrayana' },
  chan: { rama: 'chan' },
  zen: { rama: 'chan' },
  yogachara: { divinidad: 'noTeista' },
  madhyamaka: { divinidad: 'noTeista' },
  jainismo: { familia: true, autoridad: 'maestros', practicas: 'liberacion' },
  taoismo: { familia: true, divinidad: 'plural', autoridad: 'maestros', practicas: 'armonia' },
  confucianismo: { familia: true, autoridad: 'maestros', practicas: 'armonia' },
  shinto: { familia: true, divinidad: 'espiritus', autoridad: 'comunidad', practicas: 'ritual' },
  'shinto-estatal': { divinidad: 'espiritus' },
  'china-pop': { familia: true, practicas: 'ritual' },
  yoruba: { familia: true, practicas: 'ritual' },
  vodun: { familia: true, practicas: 'ritual' },
  kejawen: { familia: true, autoridad: 'comunidad', practicas: 'interioridad' },
  subud: { familia: true, divinidad: 'plural', autoridad: 'comunidad', practicas: 'interioridad' },
  humanismo: { familia: true, divinidad: 'noTeista', autoridad: 'comunidad', practicas: 'razon' },
  positivismo: { familia: true, autoridad: 'maestros', practicas: 'razon' },
  charvaka: { divinidad: 'noTeista', practicas: 'razon' },
  deismo: { divinidad: 'mono', practicas: 'razon' },
  cienciologia: { familia: true, divinidad: 'plural', autoridad: 'maestros', practicas: 'interioridad' },
  dianetica: { familia: true, practicas: 'interioridad' },
  'new-age': { familia: true, divinidad: 'plural', practicas: 'interioridad' },
  wicca: { familia: true, divinidad: 'plural', autoridad: 'comunidad', practicas: 'natural' },
  asatru: { familia: true, divinidad: 'poli', practicas: 'ritual' },
  rodnoveria: { divinidad: 'poli', practicas: 'ritual' },
  'helenismo-neo': { divinidad: 'poli', practicas: 'ritual' },
  kemetismo: { divinidad: 'poli', practicas: 'ritual' },
};
const RAMAS_CON_TRADUCCION = new Set(['protestantismo', 'ortodoxaOriental']);
const TIPOS_NO_HEREDAN = new Set(['rit', 'sin', 'nmr', 'neo', 'eso', 'fil']);

export interface PerfilAspectos {
  familia: string | null;
  rama: string | null;
  grupos: Record<CriterioAspecto, string>;
}

export function clasificarAspectos(porId: ReadonlyMap<string, Religion>, relaciones: Relacion[]): Map<string, PerfilAspectos> {
  const padres = origenes(relaciones);
  return new Map([...porId.values()].map(r => {
    const propia = REFERENCIAS[r.id];
    const genealogia = ascendencia(r.id, padres, porId).reverse();
    const cadena = TIPOS_NO_HEREDAN.has(r.tipo) ? [r] : genealogia;
    const grupoHeredado = (criterio: 'autoridad' | 'practicas') => {
      // La primera familia explícita delimita lo que se puede heredar de sus precedentes.
      for (const nodo of cadena) {
        const ref = REFERENCIAS[nodo.id];
        if (ref?.[criterio]) return ref[criterio];
        if (ref?.familia) break;
      }
      return criterio === 'practicas' && ['ani', 'cha', 'ant'].includes(r.tipo) ? 'natural' : SIN_DATOS;
    };
    const familia = genealogia.find(nodo => REFERENCIAS[nodo.id]?.familia)?.id ?? null;
    const hastaFamilia = familia ? genealogia.slice(0, genealogia.findIndex(nodo => nodo.id === familia) + 1) : cadena;
    const rama = hastaFamilia.find(nodo => REFERENCIAS[nodo.id]?.rama);
    return [r.id, {
      familia,
      rama: rama ? REFERENCIAS[rama.id].rama! : null,
      grupos: {
        divinidad: propia?.divinidad ?? DIVINIDAD_POR_TIPO[r.tipo] ?? SIN_DATOS,
        autoridad: grupoHeredado('autoridad'),
        practicas: grupoHeredado('practicas'),
      },
    }];
  }));
}

export interface GrupoAspecto {
  id: string;
  nombre: string;
  color: string;
  orden: number;
}
export interface ClasificacionAspecto {
  grupo: GrupoAspecto;
  subgrupo: { id: string; nombre: string };
}

export function aspectoDe(perfil: PerfilAspectos, criterio: CriterioAspecto,
                          porId: ReadonlyMap<string, Religion>, t: (clave: string) => string): ClasificacionAspecto {
  const id = perfil.grupos[criterio];
  const familia = perfil.familia ? porId.get(perfil.familia)?.nombre : null;
  const rama = perfil.rama
    ? RAMAS_CON_TRADUCCION.has(perfil.rama) ? t('aspecto_' + perfil.rama) : porId.get(perfil.rama)?.nombre
    : null;
  const nombre = familia && rama && familia !== rama ? familia + ' · ' + rama : rama || familia || t('aspecto_sinFamilia');
  return {
    grupo: { id, nombre: t('aspecto_' + id), color: PALETA[id], orden: GRUPOS_ASPECTOS[criterio].indexOf(id) },
    subgrupo: { id: perfil.rama ?? perfil.familia ?? '', nombre },
  };
}

/** Reparte los carriles por aspecto y subfamilia conservando las coordenadas temporales. */
export function trazarPorAspectos(plano: Trazado, aspectos: ReadonlyMap<string, ClasificacionAspecto>,
                                 completas: boolean): Trazado {
  const grupos = new Map<string, { grupo: GrupoAspecto; subgrupos: Map<string, Religion[]> }>();
  const bandaPorId = new Map<string, string>();
  for (const r of plano.religiones) {
    const { grupo, subgrupo } = aspectos.get(r.id)!;
    const banda = grupos.get(grupo.id) ?? { grupo, subgrupos: new Map<string, Religion[]>() };
    grupos.set(grupo.id, banda);
    const lista = banda.subgrupos.get(subgrupo.id) ?? [];
    banda.subgrupos.set(subgrupo.id, lista);
    lista.push(r);
    bandaPorId.set(r.id, grupo.id);
  }

  let x = 0;
  const porId = new Map<string, Religion>();
  const regiones: Region[] = [];
  for (const { grupo, subgrupos } of [...grupos.values()].sort((a, b) => a.grupo.orden - b.grupo.orden)) {
    const desde = x;
    x += 70;
    const familias = [...subgrupos.entries()].sort(([a], [b]) => Number(!a) - Number(!b) || a.localeCompare(b));
    for (const [, lista] of familias) {
      // Se asigna un carril libre en el modo compacto solo si los intervalos no se pisan.
      const ocupados: number[] = [];
      for (const r of lista.sort((a, b) => a.yFin - b.yFin || POR_FECHA(a, b) || a.id.localeCompare(b.id))) {
        const libre = completas ? -1 : ocupados.findIndex(fin => fin < r.yFin - 18);
        const carril = libre < 0 ? ocupados.length : libre;
        ocupados[carril] = r.y + r.r + r.lineas.length * 15 + 45;
        porId.set(r.id, { ...r, x: x + carril * 143 });
      }
      x += ocupados.length * 143 + 32;
    }
    regiones.push({ ...grupo, x: desde, ancho: x - desde });
  }
  return { ancho: x, regiones, religiones: plano.religiones.map(r => porId.get(r.id)!), porId, bandaPorId };
}
