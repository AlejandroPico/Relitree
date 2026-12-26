# Relitree · guía para agentes y colaboradores

Relitree es **el árbol de las religiones**: un mapa interactivo y vectorial de las tradiciones espirituales de la humanidad. Eje vertical = tiempo (presente arriba, escala no lineal); eje horizontal = once territorios. Cada tradición es una línea de vida; las ramas indican de dónde procede. Publicado en GitHub Pages mediante GitHub Actions.

## Arquitectura

```
religiones/<id>/        ← datos estructurales. Una carpeta por religión
   ficha.json              región, fechas, tipo, importancia, padres, influencias, fieles, icono
   icono.svg               símbolo propio (opcional)
i18n/<idioma>/          ← TODOS los textos traducibles, centralizados
   interfaz.json           textos de la interfaz (clave → texto)
   catalogo.json           nombres de territorios y tipos
   religiones.json         por id: nombre, alias y resumen
enciclopedia/<idioma>/  ← artículos largos en Markdown
   temas/NN-slug.md        temas generales (id "tema:slug"): solo cómo leer el árbol, tipos, glosarios…
   religiones/<id>.md      artículo principal de cada religión
   religiones/<id>/<slug>.md   subartículos de desarrollo (id "<id>/<slug>"): concilios, cruzadas…
backend/                ← Python: valida, calcula el trazado y genera SQLite
   relitree/modelo.py      regiones, tipos, carga y validación; herencia de símbolos por tronco
   relitree/escala.py      escala temporal adaptativa
   relitree/trazado.py     trazado automático: carril (x) de cada religión y altura de su línea de vida
   relitree/construir.py   → public/datos/relitree.sqlite + public/datos/iconos/
   relitree/iconos.py      descarga símbolos libres de Wikimedia Commons
   relitree/simbolos.py    biblioteca de símbolos propios (motivos vectoriales originales) y su asignación
   relitree/sembrar.py     alta de tradiciones nuevas desde backend/semilla/religiones.txt
   tests/                  pytest
src/app/                ← Angular 22 (standalone, signals, sin zone.js). Sin textos en el código.
   datos.ts · estado.ts · lienzo.ts · app.ts/app.html · enciclopedia.ts · i18n.ts · glifos.ts
favicon.svg             ← icono del proyecto en la RAÍZ (lo leen el portfolio y otras herramientas); copia en public/
```

## Traducción

El idioma base es `es`. Para traducir: copiar `i18n/es/` a `i18n/<idioma>/` y `enciclopedia/es/` a `enciclopedia/<idioma>/`, y traducir los valores (nunca las claves ni los ids, ni los `[[enlaces]]`). No hace falta que una traducción esté completa: lo que falte se muestra en español. La interfaz ya está en es, ca, en, fr, de, pt, it; el contenido (catálogo, religiones, enciclopedia), solo en es.

`public/datos/` es un artefacto generado: no se versiona ni se edita a mano.

## Cómo se dibuja el árbol

- **Nodo** = símbolo + nombre + fechas, colocado en el año de inicio. Aro discontinuo = tradición extinguida.
- **Línea de vida**: tramo continuo desde el inicio hasta el fin de la ficha o la marca «Hoy» si la tradición sigue vigente. Solo se prolonga en punteado para conectar una rama que surge después de la extinción.
- **Rama**: sale de la línea de vida del origen y llega al nodo hijo. Las conexiones pueden ser horizontales o curvarse hacia el presente para evitar que coincidan. Conservan el degradado cuando cambian de territorio. Las segundas fuentes van en curva fina continua y las influencias en curva discontinua. Las influencias entre territorios se muestran al seleccionar.
- **Grosor por seguidores**: capa opcional activada al abrir. Usa una escala de raíz cuadrada del número estimado de fieles, relativa al máximo del catálogo. Las conexiones usan la cifra de su destino. Si falta una cifra, se usa el trazo fino de referencia.
- El lienzo por territorios adapta los carriles horizontales al área entre el eje de años y el borde derecho. Las bandas cubren el fondo y los años conservan su escala temporal.
- **Selección**: resalta todo el linaje ascendente, todo el árbol que desciende y las influencias directas.
- **Etiquetas**: en cada nivel de zoom se muestran todas las que caben sin pisarse, por orden de importancia.
- La capa «Árbol sin territorios» se ofrece en las vistas Por territorios y Cono 3D. Su valor inicial es independiente y está desactivado en ambas. Recalcula los carriles horizontales a partir de las relaciones principales y conserva las fechas del trazado activo. Oculta las bandas y el eje territorial. Los filtros y el color geográfico siguen disponibles para identificar el contexto de cada tradición.
- **Cono 3D**: el tiempo determina la altura y el radio de la superficie. Los once sectores tienen el mismo ángulo y cada carril mantiene su posición relativa dentro de su sector. En modo genealógico, el carril del nuevo trazado determina el ángulo sin franjas. La cámara se gira e inclina y las capas actualizan la proyección.
- **Vistas del atlas**: dispersión de antigüedad y seguidores, aluvial de relaciones por época, globo territorial y estratos cronológicos. Comparten los filtros de catálogo. Los dos dedos desplazan las cámaras 3D y mantienen la pinza para ampliar.
- **Vista radial**: la misma geometría en polares (ángulo = posición horizontal, radio = tiempo; lo más antiguo en el centro).
- La capa «Todas las líneas vigentes hasta hoy» arranca desactivada. El trazado completo asigna un carril exclusivo por tradición. El plano compacto permite compartir carriles en intervalos separados y dibuja las líneas de menor importancia solo hasta su última rama. SQLite incluye las coordenadas de ambos planos. El selector actualiza la geometría de las vistas por territorios y radial, el eje de territorios y el exportador SVG. En el plano completo los orígenes más antiguos se colocan primero y sus ramas reciben los carriles libres más cercanos por orden cronológico. Las marcas del tramo más antiguo tienen separación visual uniforme.

- El panel de filtros y capas separa cronología, agrupación, apariencia y visibilidad. El eje cronológico gobierna el trazado por años, la regla y las épocas. Sin eje, se usa orden alfabético dentro de los grupos activos en Por territorios, Radial, Cono 3D, Cronología, Linajes y Arcos. Las fichas de cada agrupación ocultan sus elementos y conservan su espacio por defecto. La casilla «Quitar espacio» compacta los filtros de su desplegable. Las preferencias de una agrupación se conservan al desactivarla y vuelven a aplicarse al reactivarla. Las capas de apariencia conservan las posiciones de los nodos.

## Flujo de trabajo

1. Editar o crear carpetas en `religiones/` (y artículos en `enciclopedia/temas/`).
2. `npm test` → valida fichas y trazado.
3. `npm start` → regenera la SQLite y arranca Angular en local (`npm run build` para producción).
4. Trabajar en `main`. Con autorización de Alejandro, publicar directamente en `main`. Las ramas secundarias requieren una indicación expresa. Actions prueba, compila y publica.

## ficha.json

| Campo | Significado |
|---|---|
| `id` | Igual que el nombre de la carpeta (minúsculas, guiones). |
| `region` | `afr eur opr asn asm aso sea oce nam mes sam`. |
| `inicio`, `fin` | Años; negativos = a. C.; `fin: null` = sigue viva. |
| `tipo` | Clave de `modelo.TIPOS`. |
| `importancia` | 1–5. Tamaño del nodo y prioridad de su etiqueta. |
| `padres` | `[{id, relacion}]`. El primero es el origen principal. `relacion`: derivacion, cisma, reforma, sincretismo, renacimiento. |
| `influencias` | Ids de tradiciones que influyeron sin ser origen. |
| `fieles`, `fieles_max`, `fieles_fuente` | Fieles actuales (mínimo y, si las fuentes dan un rango, máximo) y su fuente. Solo en tradiciones vivas. **Nunca una cifra sin fuente**: la validación lo rechaza. |
| `icono` | `null` o `{archivo, fuente, licencia, autor}` (lo rellena `iconos.py`). |

Nombre, alias y resumen NO van en la ficha: van en `i18n/es/religiones.json`.

Cuando una ficha carezca de `padres`, investigar primero su formación y las tradiciones que intervinieron. Exponer los antecedentes documentados en el resumen visible del atlas y en el artículo. Registrar como rama una filiación demostrada y como influencia los contactos o préstamos; conservar las reconstrucciones debatidas con su grado de certeza.

**Símbolos**, por orden de preferencia:
1. Emblema libre de Wikimedia Commons (`iconos.py`), con autor y licencia en la ficha.
2. Dibujo propio (`simbolos.py`): motivo característico de la cultura (pilar en T de Göbekli Tepe, kanaga dogón, tambor de Dong Son…). `ficha.icono.fuente = "propio"` y `motivo` describe lo dibujado. Para añadir uno: definir el motivo con `@motivo`, asignarlo en `ASIGNACION` y ejecutar `python -m relitree.simbolos <id>` (`--forzar` para redibujar los propios).
3. Renacimiento moderno: adopta el símbolo de la religión que revive.
4. Rama sin emblema propio: muestra el símbolo de su tronco (`modelo.FAMILIAS_ICONO`) **atenuado y más pequeño**, para que se vea que no es la matriz. No heredan neopaganismos, filosofías, esoterismo ni nuevos movimientos.
5. Si nada de lo anterior, el glifo de su tipo. El símbolo oficial de Cienciología es una excepción aprobada para identificar su ficha, con procedencia y condición de marca documentadas. Para los demás logotipos registrados se mantiene el criterio general.

**Alta de tradiciones:** añadir líneas a `backend/semilla/religiones.txt` y ejecutar `python -m relitree.sembrar` (solo crea las que no existen), o crear a mano la carpeta, la entrada de i18n y el artículo.

## Enciclopedia: normas (obligatorias en todas las fases y todas las religiones)

El plan completo, con la lista de artículos de cada fase, está en `enciclopedia/PLAN.md` (fases E00–E77).

**Extensión**
1. Desde E18, cada ficha principal que se desarrolla para una tradición del árbol tiene **al menos 10.000 palabras de cuerpo**. Los estudios internos de una tradición, situados en los desplegables de su ficha, tienen un mínimo de 5.000. El plan conserva el estado de las entregas anteriores y sus ampliaciones pendientes.
2. Cuando sobre una tradición se sabe poco (culturas arqueológicas, religiones extinguidas mal documentadas, movimientos breves), la extensión se alcanza con contenido real: contexto histórico y geográfico, registro arqueológico, fuentes antiguas y su fiabilidad, interpretaciones académicas y sus debates, comparación con tradiciones vecinas, legado y recepción. **Nunca se inventa**: lo hipotético se señala como hipótesis.

**Enfoque**
3. Cada religión se explica con el detalle con que la conocería alguien formado dentro de ella: creencias, mitos, doctrinas, mandamientos y normas, textos sagrados, ritos, calendario, festividades, vida cotidiana, organización, lugares sagrados y **simbología** (apartado obligatorio). Si está extinguida, todo lo que se sabe y cómo se sabe.
4. Historia completa y cronológica (Antigüedad, Edad Media, Moderna y Contemporánea cuando proceda): orígenes, causas, desarrollo, momentos de fuerza y de debilidad, relación con el poder, persecuciones sufridas y ejercidas, cismas y derivaciones.
5. Sin apartados genéricos tipo «luces y sombras»: los hechos, honrosos o vergonzosos, se cuentan en su momento histórico y con detalle. La polémica no se evita; se documenta y se presentan las posturas enfrentadas.
6. Tono neutral y respetuoso: se exponen las creencias como creencias («según la tradición…», «los fieles sostienen…») y se distingue lo que afirma la fe de lo que establece la investigación histórica.

**Estructura**
7. Todo episodio, figura o concepto mayor tiene **artículo propio** enlazado desde el principal: cada concilio, cada cruzada y guerra santa, cada cisma, cada revuelta, cada fundador, profeta, apóstol, papa o líder mayor, cada texto sagrado. Cuantas más subdivisiones, mejor.
8. Las listas extensas (papas, califas, imanes, gurús, patriarcas, dalái lamas, tirthankaras…) son completas: cada miembro con su propio apartado; los principales, además, con artículo propio. Las figuras menores pueden agruparse en artículos colectivos de ≥ 5.000 palabras.
9. Panteones: cada deidad con su apartado (iconografía, mitos, culto, símbolos, festividades, lugares). Hinduismo: **al menos 100 deidades**. Mismo criterio para los panteones egipcio, mesopotámico, griego, romano, nórdico, celta, mexica, maya, inca y yoruba.
10. Índice lateral en árbol, con anidación ilimitada (religión → categorías → subcategorías → artículos). Dentro del artículo, el índice de secciones y subsecciones lleva a cada encabezado.
11. Recursos visuales: cada ficha principal desarrollada desde E18 incluye **al menos seis imágenes o figuras distintas en E18 y diez en las fichas principales desde E19** relacionadas con el contenido. Dar prioridad a documentos, retratos, fotografías y lugares de archivo, con autor y licencia de Wikimedia Commons. Los diagramas, las cronologías, los mapas y las tablas pueden ser de elaboración propia. Vídeo solo de fuentes institucionales oficiales (museos, universidades, organismos públicos, las propias instituciones religiosas), nunca de canales particulares. En la revisión de cada tanda, contrastar los emblemas institucionales con su uso documentado y distinguirlos de los motivos históricos y las atribuciones modernas.

**Rigor**
12. Cada artículo termina con sus fuentes (bibliografía académica y obras de referencia). Fechas, cifras y citas se contrastan antes de dar el artículo por completo. Las citas de textos sagrados, en traducciones de dominio público o parafraseadas.
13. Cabecera YAML en cada artículo que se desarrolle: `estado` (borrador | completo), `fase`, `palabras`, `fuentes`. La compilación comprueba que las fichas principales con estado `completo` desde E18 alcancen 10.000 palabras de cuerpo y seis recursos visuales en E18 o diez desde E19. Mantiene el mínimo de 5.000 palabras para los estudios internos. El recuento excluye títulos, citas numéricas, bibliografía, bloques citados, tablas y pies de figura. El lector conserva los metadatos de forma interna. Las fichas breves antiguas sin cabecera se registran como borradores e incorporan la cabecera al ampliarse. Los borradores nunca se contabilizan como artículos terminados. Abren con un aviso visible «Bloque en desarrollo» que indica su episodio y qué falta. Cuando un artículo completo remite parte de la materia a otro episodio, puede advertirlo al principio.

Una ficha resumen se define en la cabecera con `ficha_resumen: {"Etiqueta": "Valor"}`. Usar un mapa en una línea, con claves y valores de texto entre comillas dobles. El lector coloca la ficha al comienzo del artículo. Para agrupar figuras relacionadas se pueden envolver varios elementos `<figure>` en `<div class="galeria-articulo" role="group" aria-label="…">`. Conservar el texto alternativo, pie y crédito de cada pieza.

**Archivos**
14. Artículo principal: `enciclopedia/es/religiones/<id>.md`. Subartículos: `enciclopedia/es/religiones/<id>/<categoria>/<slug>.md`, con tantos niveles de carpeta como haga falta; cada carpeta lleva un `_indice.md` con su título y orden. Temas generales: `enciclopedia/es/temas/`. Imágenes: `enciclopedia/medios/`.
Los índices de categoría usan `_indice.md` con un encabezado `# Título` y, opcionalmente, `orden` numérico en la cabecera YAML. Por ejemplo, la carpeta `cristianismo/historia/concilios/` se muestra bajo Cristianismo → Historia → Concilios. Sus artículos usan enlaces como `[[cristianismo/historia/concilios/nicea-i|Nicea I]]`. Si el artículo de destino todavía falta, el lector muestra un aviso y permite regresar al artículo de origen.

En `cristianismo/concilios/`, encabezar cada artículo con el año o intervalo antes del nombre (por ejemplo, `# 553 · Concilio de Constantinopla II`) e indicar el primer año como `orden` en la cabecera YAML. El índice usa este valor para ordenar los concilios cronológicamente.

15. Al cerrar cada fase: actualizar `PLAN.md` y `tareas.md`, y dar los comandos PowerShell de git y de ejecución local.

## Desarrollo de las tradiciones de E14–E22

Cada tradición se desarrolla en `enciclopedia/es/religiones/<id>.md` y se abre desde su propia entidad del árbol. Los estudios adicionales y sus índices se sitúan en la carpeta de esa entidad. Desarrollar cada ficha principal desde E18 con al menos 10.000 palabras de cuerpo y seis imágenes o figuras distintas en E18, diez desde E19. Incluir cronología, contexto, enseñanzas, ritos, organización, textos, símbolos, variantes y comparaciones documentadas. Se pueden distribuir las secciones en subcategorías cuando la navegación lo justifique. Aplicar el mantenimiento de E01 en cada entrega.

Antes de retomar una fase, consultar el reparto y las casillas de `enciclopedia/PLAN.md` y comprobar la versión y las últimas entregas en `tareas.md`. Si una tanda queda interrumpida, retomar la primera entrega pendiente con sus archivos y fuentes de trabajo. Actualizar el registro al publicar.

### Punto de relevo

**Relevo actual (1.8.146).** E48 cerrada (7/7) y E49 cerrada (12/12). E50 iniciada (2/12). Siguiente: Cheondoísmo (E50.3, cheondo).

Relitree 1.8.146. E50.2 completa Bon (10.725 palabras de cuerpo, 16 esquemas originales y 36 referencias numeradas). Identidad de Yungdrung Bon, Zhangzhung, Tönpa Shenrab, Dodu, Zermik y Ziji, Kangyur y Katen, historia medieval, nueve vehículos, Dzogchen, cuatro señores trascendentes, protectores, yungdrung, ritos y calendario, Menri, Triten Norbutse y diáspora. Nepal 2021: 67.223 personas (0,23 % del censo); sin cifra global. Se retira la derivación no documentada desde siberia, se sitúa convencionalmente el nodo institucional hacia 1000 y se clasifica como sincretismo comparativo sin reducirlo a chamanismo. Revisión acumulativa de E01 (05–10) y enlace recíproco desde Budismo tibetano. Las piezas documentales se enlazan mediante sus fichas de catálogo, sin descarga local. E50: dos de doce fichas completas. Siguiente: Cheondoísmo (E50.3, cheondo).

Relitree 1.8.145. E50.1 completa Ritos prehistóricos de Asia oriental (10.985 palabras de cuerpo, 17 esquemas originales y 29 referencias numeradas). Xiamabei, Shiyu, Zhoukoudian, Shuidonggou, Tianyuan, Sakitari, Shiraho-Saonetabaru, comparación con Denisova y Yana y transición al Holoceno. Se distinguen evidencias arqueológicas, prácticas funerarias e hipótesis religiosas; se retira la derivación no documentada desde sasia-pre. Revisión acumulativa de E01 (04–10). Las reproducciones documentales se enlazan mediante sus fichas institucionales y artículos científicos, sin descarga local. E50: una de doce fichas completas. Siguiente: Bon (E50.2, bon).

Relitree 1.8.144. E49.5b y E49.6a–b completan Chamanismo coreano (5.698 palabras de cuerpo, 12 figuras y 23 referencias), Persecuciones religiosas en China (5.584 palabras, 14 figuras y 22 referencias) y Religión y Estado en Japón (5.505 palabras, 15 figuras y 22 referencias). En conjunto: 16.787 palabras de cuerpo, 41 figuras (35 esquemas originales y seis reproducciones documentales acreditadas) y 67 referencias numeradas por artículo acumuladas. Corea: especialistas, historia, divinidades, gut, ritos de difuntos, celebraciones de Gangneung y Jeju, y patrimonio vivo. China: campañas antibudistas, misiones, época republicana, Revolución Cultural, regulación contemporánea, libertades religiosas y contraste de fuentes oficiales e independientes. Japón: corte antigua, sincretismo, Tokugawa, Meiji, sintoísmo estatal, Directiva de 1945, Constitución de 1946–1947 y jurisprudencia Tsu y Ehime. Revisión acumulativa de E01 (05–10). Las fichas principales de Religión tradicional china, Muismo coreano, Sintoísmo y Sintoísmo estatal conservan sus borradores E50, E51 y E52. E49 cerrada: doce de doce entradas completas. Siguiente: Ritos prehistóricos de Asia oriental (E50.1, aso-paleo).

Relitree 1.8.143. E49.3b, E49.4a–b y E49.5a completan Culto a los antepasados en China (5.727 palabras de cuerpo, 17 figuras y 16 referencias), Los kami y la mitología japonesa (5.806 palabras, 14 figuras y 22 referencias), El Kojiki y el Nihon Shoki (5.526 palabras, 15 figuras y 17 referencias) y Santuarios sintoístas (5.653 palabras, 18 figuras y 20 referencias). En conjunto: 22.712 palabras de cuerpo, 64 figuras (52 esquemas originales nuevos, 11 fotografías/reproducciones acreditadas nuevas y una figura reutilizada entre estudios) y 75 referencias numeradas por artículo acumuladas. Culto ancestral: Shang, confucianismo, ritos domésticos y de linaje, retratos, duelo, Qingming, controversia de los ritos y medición de prácticas. Kami: repertorio abierto, perfiles individuales, cosmogonía, cueva, Izumo, descenso y cultos históricos. Crónicas: composición, tres y treinta libros respectivamente, fuentes primarias, variantes, manuscritos y recepción. Santuarios: espacios, simbología, tipos arquitectónicos, personal, festivales y diez casos representativos. Revisión acumulativa de E01 (05–10). Las fichas principales de Religión tradicional china y Sintoísmo mantienen sus borradores E50 y E52. E49: nueve de doce entradas completas. Siguiente: Chamanismo coreano (E49.5b).

Relitree 1.8.142. E49.1b, E49.2a–b y E49.3a completan Zhuangzi (5.576 palabras de cuerpo, 15 figuras y 9 referencias), Confucio y las Analectas (5.360 palabras, 16 figuras y 10 referencias), El panteón chino (6.563 palabras, 16 figuras y 45 referencias) y Los Ocho Inmortales (5.815 palabras, 17 figuras y 22 referencias). En conjunto: 23.314 palabras de cuerpo, 64 figuras (53 esquemas originales nuevos, 9 fotografías/reproducciones acreditadas nuevas y 2 documentos reutilizados) y 86 referencias numeradas por artículo acumuladas. Zhuangzi: contexto, autoría, transmisión de 33 capítulos, guía íntegra, motivos y comentarios. Confucio: biografía tradicional, manuscritos, ética y ritos, discípulos y guía de los veinte libros. Panteón: repertorio abierto, tres dominios, figuras cosmogónicas, Tres Puros, Tres Oficiales, protectores de hogar y territorio, Mazu, divinidades astrales, Diez Reyes y tradiciones budistas. Baxian: ocho perfiles individuales, Ocho Ocultos, cruce del mar, banquetes, iconografía y lugares de culto. Sin estimaciones de adeptos por figura. Las fichas principales de Taoísmo, Confucianismo y Religión tradicional china siguen como borradores hasta sus fases correspondientes. Revisión acumulativa de E01 (05–10). E49: cinco de doce entradas completas. Siguiente: Culto a los antepasados en China (E49.3b).

En la versión 1.7.51 está completa la fase E14, entregas 14.1–14.6. Sus doce entradas se abren desde sus entidades en el árbol. Los seis artículos de 14.4–14.6 tienen entre 5.000 y 5.500 palabras de cuerpo y dos esquemas cada uno. El objetivo de ampliación editorial sigue siendo 10.000 palabras por artículo. El glosario y los cinco temas comparativos de E01 recogen la fase. El índice de la Enciclopedia destaca en negrita los artículos con estado completo a partir de E14.

En la versión 1.7.53 está completa la fase **E15**, con 12 fichas publicadas. Las entregas **15.4–15.6** reúnen 19 figuras acreditadas y 5.042–5.456 palabras de cuerpo por artículo. Queda abierta la ampliación de esas seis entradas al objetivo editorial de 10.000 palabras. Los seis temas de E01 recogen la entrega. La siguiente fase es E16, que comienza con la Iglesia ortodoxa siríaca.

En la versión 1.7.83 se publicó la entrega **21.6** de E21. Queda completa la fase E21. La siguiente fase es E22.

En la versión 1.7.87 se publicaron las entregas **22.1–22.3** de E22. Las seis fichas están completas y suman 65 figuras acreditadas. La siguiente entrega del plan es la **22.4**, Iglesia ortodoxa e Iglesia ortodoxa serbia.

En la versión 1.7.88 queda completa la fase E22. Las seis fichas de 22.4–22.6 se abren desde el árbol y se han actualizado los seis temas de E01. La siguiente fase es E23, Judaísmo · Fundamentos.

En la versión 1.7.89 se incorporaron los motivos propios de Hesicasmo, Viejos creyentes e Iglesias católicas orientales. Las seis fichas de 22.4–22.6 tienen icono propio en el atlas.

La fase E23 se completó en la versión 1.7.91. Los doce artículos de Fundamentos del judaísmo se abren desde los nodos históricos del atlas. La siguiente fase es E24, Judaísmo · Historia.

En la versión 1.7.92 se desarrolló por adelantado la ficha de E25 Judaísmo del Segundo Templo. El nombre de la rama del índice, Judaísmo, se establece con `titulo_indice`. La ficha de Cabañismo chileno integra el estudio de Alfredo Loje como sección y remite a la ficha de la AEMINPU. La siguiente fase pendiente es E24, Judaísmo · Historia.

En la versión 1.7.93 se publicaron 24.1–24.3. Historia del judaísmo reúne los seis primeros estudios de E24 en la rama Judaísmo. La siguiente entrega es 24.4, la diáspora de Askenaz y las expulsiones y persecuciones medievales.

En la versión 1.7.94 queda completa E24. Historia del judaísmo reúne doce estudios en la rama Judaísmo. La siguiente fase es E25, Judaísmo · tradiciones (1/2), con la ficha del Segundo Templo ya publicada.

En la versión 1.7.95 se completó 25.1. La ficha de Yahvismo israelita se abre desde el atlas y enlaza con la del Segundo Templo. La siguiente entrega es 25.2, Judaísmo helenístico y Esenios.

En la versión 1.7.96 se completó 25.2. La siguiente entrega es 25.3, Fariseos y Judaísmo rabínico.

En la versión 1.7.97 se completó 25.3. La siguiente entrega es 25.4, Caraísmo y Cábala.

En la versión 1.7.98 se completó 25.4. La siguiente entrega es 25.5, Sabateísmo y Jasidismo.

En la versión 1.7.99 se completó 25.5. La siguiente entrega es 25.6, Jabad-Lubavitch y Haskalá.

En la versión 1.8.0 se completó E25. La próxima entrega es 26.1, Judaísmo reformista y Judaísmo conservador. El plan de E26 recoge seis entregas.

En la versión 1.8.2 se completó 26.1. La siguiente entrega es 26.2, Judaísmo reconstruccionista y Judaísmo humanista.

En la versión 1.8.3 se completó 26.2. La siguiente entrega es 26.3, Judaísmo ortodoxo moderno y Saduceos.

En la versión 1.8.4 se completó 26.3. La siguiente entrega es 26.4, Mandeísmo y Beta Israel.

En la versión 1.8.6 se completó 26.4. La siguiente entrega es 26.5, Samaritanismo y Religión cananea.

En la versión 1.8.7 se completó 26.5. La siguiente entrega es 26.6, Religión fenicia y Religión púnica.

En la versión 1.8.8 se completó 26.6. La fase E26 queda completa. Continúa la fase E27, Islam · Fundamentos.

En la versión 1.8.9 se publicó **El islam por épocas**, artículo general de Islam. La versión 1.8.15 incorpora **La vida de Mahoma (I): La Meca** y **La vida de Mahoma (II): Medina** en Fundamentos del islam. La versión 1.8.16 incorpora **El Corán** y **Hadiz y sunna** en la misma categoría. La versión 1.8.17 añade **Los cinco pilares**, **Sharía y escuelas jurídicas** y **Teología islámica (kalam)**. La versión 1.8.18 incorpora **Profetas del Corán** y **Ángeles, yinn y escatología**. La versión 1.8.19 cierra E27 con **Calendario, festividades y peregrinación** y **Simbología y arte islámico**. La siguiente entrega es **Abu Bakr**, primer estudio de E28, **Islam · Califas y conquistas**.

La versión 1.8.20 completa los anexos **Dianética** (17.7) y **Millerismo** (18.3). El recorrido continúa en E28 con Abu Bakr.

La versión 1.8.21 inició E28 con Abu Bakr y Umar. E03 muestra con casillas sus ocho artículos completos y sus dieciséis borradores publicados.

La versión 1.8.22 completa Uzmán, Alí y Las grandes conquistas.

La versión 1.8.23 completa La primera fitna, La segunda fitna y Kerbala, El califato omeya y El califato abasí.

La versión 1.8.24 completa E28 con Al-Ándalus, El califato fatimí y Los doce imanes.

La versión 1.8.25 publica los cuatro primeros estudios de E29. La versión 1.8.26 incorpora el Imperio safávida, el Imperio mogol y los recorridos regionales de África y el Sudeste Asiático. E29 alcanza ocho estudios. La versión 1.8.27 cierra E29 con Reformismo y salafismo, Islamismo político, Grandes maestros sufíes y El islam hoy. Los doce estudios de la fase están completos. La entrega 30.1 publica Islam suní e Islam chií. La ficha chií se adelanta desde E32 junto a la ficha suní. El artículo principal de Islam ya está desarrollado en E27. La entrega 30.2 publica Mutazilismo y Escuela hanafí. El plan enlaza el artículo general ya completado. La entrega 30.3 publica Movimiento deobandí y Movimiento barelví. La entrega 30.4 publica Escuela malikí, Sufismo y Qadiriyya. Relitree 1.8.32 publica por adelantado la ficha completa de Abangan (E31) y actualiza seis temas comparativos de E01. La entrega 30.5, publicada en 1.8.33, completa E30 con Orden chishtí, Shadhiliyya y Orden mevleví. La entrega 31.1 publica Bektashismo y Naqshbandiyya en Relitree 1.8.34. La entrega 31.2 publica Tijaniyya, Sanusiyya y Muridiyya en Relitree 1.8.35. La entrega 31.3 publica Escuela shafií y Escuela hanbalí en Relitree 1.8.36. La entrega 31.4 publica Wahabismo y Asharismo en Relitree 1.8.37. La entrega 31.5 publica Islam del archipiélago malayo, Kejawèn y Subud en Relitree 1.8.38. E31 está completa. La entrega 32.1 publica Din-i Ilahi y Salafismo en Relitree 1.8.42. La entrega 32.2 publica Ahmadía, Templo de la Ciencia Morisca y Nación del Islam en Relitree 1.8.44. La entrega 32.3 publica Jariyismo e Ibadismo en Relitree 1.8.45. La entrega 32.4 publica borradores ampliados de Zaidismo, Ismailismo, Cármatas y Fe drusa en Relitree 1.8.46. Relitree 1.8.47 completa Zaidismo, Ismailismo, Cármatas y Fe drusa y cierra E32. La entrega 33.1 inicia E33 con Bohras (mustalíes), Nizaríes y Alauismo en Relitree 1.8.48. La entrega 33.2 completa Chiismo duodecimano, Shaijismo y Babismo en Relitree 1.8.49. La entrega 33.3 completa Fe bahá’í y Alevismo en Relitree 1.8.50. La entrega 33.4 completa Politeísmo árabe preislámico en Relitree 1.8.51. La entrega 33.5 cierra E33 con Hanifismo, Religión nabatea y Sabeos de Harrán en Relitree 1.8.52. Las doce fichas de E33 están completas. La siguiente fase es E34, Hinduismo y sijismo · Fundamentos.

La entrega 34.1 publica cuatro de los doce artículos de E34 en Relitree 1.8.56. Los Vedas, Las Upanishads y El Mahabharata y la Bhagavad Gita se enlazan desde El hinduismo por épocas y se abren en Fundamentos del hinduismo. Quedó previsto continuar por El Ramayana.

La entrega 34.2 publica El Ramayana, Los Puranas, Dharma, karma, samsara y moksha, y Castas y varnas en Relitree 1.8.57. Los ocho artículos publicados de E34 se abren en la rama Hinduismo. Quedó previsto continuar por Las seis escuelas filosóficas.

La entrega 34.3 completa los doce artículos de E34 en Relitree 1.8.58. Los cuatro estudios nuevos se enlazan desde El hinduismo por épocas. La siguiente fase es E35, Hinduismo y sijismo · Las deidades (I), desde Brahma y Sarasvati.

La entrega 35.1 abre E35 con Brahma y Sarasvati, Vishnu y Lakshmi, y Shiva y Parvati en Relitree 1.8.59. Los tres estudios se abren en Deidades hindúes (I) y se enlazan desde El hinduismo por épocas. La siguiente entrada es Los diez avatares de Vishnu.

La entrega 35.2 publica Los diez avatares de Vishnu, Krishna, Rama y Sita, y Ganesha en Relitree 1.8.60. Deidades hindúes (I) reúne siete estudios completos. La siguiente entrada es Kartikeya (Murugan).

La entrega 35.3 publica Kartikeya (Murugan), Hanuman, Durga, Kali y Las Mahavidyas en Relitree 1.8.61. Deidades hindúes (I) queda completa con doce estudios. El siguiente paso es E36, Deidades hindúes (II), empezando por Indra y los dioses védicos.

La entrega 36.1 abre Deidades hindúes (II) en Relitree 1.8.62 con Indra y los dioses védicos, Agni, Soma y Surya, Varuna, Mitra y los Adityas, y Yama y los dioses del inframundo. Hay cuatro estudios completos de doce. La siguiente entrada es Los Navagraha (nueve astros).

La entrega 36.2 incorpora Los Navagraha, Los Dikpala, Las Matrikas y diosas madres, y Ríos sagrados: Ganga, Yamuna, Sarasvati a Deidades hindúes (II), en Relitree 1.8.63. Hay ocho estudios completos de doce. La siguiente entrada es Diosas de aldea del sur.

La entrega 36.3 publica Diosas de aldea del sur, Garuda, Nandi y los vahanas, Nagas, yakshas, gandharvas y apsaras, y Asuras, rakshasas y demonios en Relitree 1.8.64. Deidades hindúes (II) queda completa con doce estudios. El siguiente paso es E37, Sijismo, empezando por su artículo principal.

La entrega 37.1 abre E37 en Relitree 1.8.65 con Sijismo, Gurú Nanak, Los gurús del segundo al quinto y Los gurús del sexto al décimo. Hay cuatro artículos completos de doce. La siguiente entrada es El Gurú Granth Sahib.

La entrega 37.2 publica El Gurú Granth Sahib, El Templo Dorado, La Khalsa y los cinco símbolos, y Persecuciones y martirios sijs en Relitree 1.8.66. Hay ocho artículos completos de doce. La siguiente entrada es El Imperio sij.

La entrega 37.3 publica El Imperio sij en Relitree 1.8.67. Hay nueve artículos completos de doce. La siguiente entrada es La partición de 1947 y 1984.

La entrega 37.4 completa los doce artículos de E37 en Relitree 1.8.68. La siguiente entrada es Religión védica (E38).

La entrega 38.1 publica Religión védica, Brahmanismo y Samkhya en Relitree 1.8.69. Hay tres fichas completas de doce en E38. La siguiente entrada es Yoga clásico. E03 cuenta con las 24 fichas publicadas, ocho completas y dieciséis en ampliación, con el registro actualizado.

La entrega 38.4 completa E38 en Relitree 1.8.73. Las doce entradas están marcadas en el plan. Los seis estudios finales se abren desde sus nodos y se han revisado los seis temas comparativos de E01. El siguiente artículo es Lingayatismo (`lingayat`), al comienzo de E39.

La entrega 39.1 abre E39 en Relitree 1.8.74. Lingayatismo y Vaishnavismo se abren desde sus nodos y se han revisado los seis temas comparativos de E01. El siguiente artículo es Movimiento bhakti (`bhakti`).

La entrega 39.2 publica Movimiento bhakti y Tradición varkari en Relitree 1.8.75. Cuatro de las doce entradas de E39 están completas. El siguiente artículo es Vaishnavismo gaudiya (`gaudiya`).

La entrega 39.3 publica Vaishnavismo gaudiya y Hare Krishna (ISKCON) en Relitree 1.8.76. Seis de las doce entradas de E39 están completas. Para ampliar la variedad visual se combinan fotografías reales reutilizables con esquemas originales y se consignan créditos y licencias. El siguiente artículo es Sri vaishnavismo (`sri-vaishnavismo`).

La entrega 39.4 publica Sri vaishnavismo y Dvaita vedanta en Relitree 1.8.77. Ocho de las doce entradas de E39 están completas. Cada nueva ficha incorpora cinco fotografías reales y cinco esquemas originales. El siguiente artículo es Tradición ramanandi (`ramanandi`).

La entrega 39.5 publica Tradición ramanandi y Pushtimarg en Relitree 1.8.78. Diez de las doce entradas de E39 están completas. Cada nueva ficha incorpora cinco fotografías reales y cinco esquemas originales. Los siguientes artículos son Swaminarayan (`swaminarayan`) y Ayyavazhi (`ayyavazhi`).

La entrega 39.6 completa las doce entradas de E39 en Relitree 1.8.79 con Swaminarayan y Ayyavazhi. Cada ficha incluye cinco fotografías documentales y cinco esquemas. Nuevo Acerca de según el diseño de Historicmap. Siguiente fase E40: Hinduismo del Sudeste Asiático y Hinduismo balinés.

La entrega 40.1 abre E40 en Relitree 1.8.80: Hinduismo del Sudeste Asiático y Hinduismo balinés. Dos de once fichas completas; 21 esquemas originales y mantenimiento de los seis temas comparativos de E01. Próximos artículos: Shaktismo (`shaktismo`) y Vedanta advaita (`advaita`).

La entrega 40.2 publica Shaktismo y Vedanta advaita en Relitree 1.8.81. Cuatro de once fichas de E40 completas; 21.620 palabras de cuerpo nuevas, 10 fotografías o reproducciones documentales con licencia y 26 esquemas originales. Actualizados los seis temas de E01. Próximos artículos: Tradición smarta (`smarta`) y Misión Ramakrishna (`ramakrishna`). Continúa pendiente completar la fotografía documental en E40.1.

La entrega 40.3 publica Tradición smarta y Misión Ramakrishna en Relitree 1.8.82. Seis de once fichas completas; 20.992 palabras de cuerpo y 24 figuras. Actualizados los seis temas de E01. Próximos artículos: Meditación Trascendental (`meditacion-t`) y Brahmo Samaj (`brahmo`). Continúa pendiente la fotografía documental en E40.1.

La entrega 40.4 publica Meditación Trascendental y Brahmo Samaj en Relitree 1.8.83. Ocho de once fichas completas; 20.465 palabras de cuerpo y 25 figuras. Actualizados los seis temas de E01. Próximos artículos: Arya Samaj (`arya-samaj`) y Religión del valle del Indo (`indo`). Continúa pendiente la fotografía documental en E40.1.

La entrega 40.5 publica Arya Samaj en Relitree 1.8.84. Nueve de once fichas completas; 10.607 palabras de cuerpo y 15 figuras, con seis documentos visuales y nueve esquemas. Actualizados los seis temas de E01. Próximos artículos: Religión del valle del Indo (`indo`) y Religión popular dravídica (`dravidica`). Continúa pendiente la fotografía documental en E40.1.

La entrega 40.6 publica ambas fichas finales en Relitree 1.8.85. E40.6: 21.041 palabras de cuerpo, 29 figuras (12 fotografías o reproducciones acreditadas y 17 esquemas originales), 50 referencias bibliográficas. Once de once fichas completas; mantenimiento de los seis temas de E01. Retirada la filiación directa no demostrada Indo–dravídica. Pendiente específico de fotografía documental de E40.1. La siguiente fase E41 comienza con Tradiciones prehistóricas del sur de Asia (sasia-pre) y Religión indoirania (indo-irania).

La entrega 41.1 publica tres fichas en Relitree 1.8.86. E41.1: 30.282 palabras de cuerpo, 47 figuras (12 fotografías o reproducciones acreditadas, 35 esquemas originales) y 88 referencias bibliográficas. Tres de nueve fichas completas; mantenimiento de los seis temas comparativos de E01 y del tema de los orígenes, además del artículo principal de hinduismo. Retirada la filiación directa no demostrada Levante-Asia meridional prehistórica y sustituido el icono de la tradición sant por un motivo propio. Pendiente específico de fotografía documental de E40.1. Siguientes: Sijismo (sijismo), Khalsa (khalsa), Namdhari (namdhari).

La entrega 41.2 publica tres fichas en Relitree 1.8.87. E41.2: 32.140 palabras de cuerpo, 49 figuras (15 fotografías o reproducciones acreditadas, 34 esquemas originales) y 89 referencias bibliográficas. Seis de nueve fichas completas; mantenimiento de los seis temas comparativos de E01 y de las fichas de tradición sant e hinduismo. Reclasificada la relación sant-sijismo como influencia y la corriente namdhari como reforma sij. La Khalsa se mantiene como institución de origen sij; sin doble recuento poblacional. Pendiente específico de fotografía documental de E40.1. Siguientes: Kabir Panth (kabir-panth), Radha Soami (radhasoami) y Ravidassia (ravidassia).

La entrega 41.3 publica tres fichas en Relitree 1.8.88. E41.3: 31.438 palabras de cuerpo, 57 figuras (14 fotografías o reproducciones acreditadas, 43 esquemas originales) y 72 referencias bibliográficas. Fase E41 cerrada: nueve de nueve fichas completas, 93.860 palabras de cuerpo, 153 figuras y 249 referencias bibliográficas en las tres entregas. Mantenimiento de los seis temas comparativos E01 y de las fichas de tradición sant, hinduismo y sijismo. Emblema Har Nishaan acreditado para Ravidassia. Pendiente específico de fotografía documental de E40.1. Siguiente fase E42: Budismo (artículo principal, por épocas), La vida del Buda y Las cuatro nobles verdades y el óctuple sendero.

La entrega 42.1 abre E42 con Budismo en Relitree 1.8.89. E42.1: artículo matriz Budismo por épocas, 16.932 palabras de cuerpo, 46 figuras (25 fotografías y reproducciones acreditadas, 21 esquemas originales) y 61 referencias bibliográficas. Una de doce entradas de E42 completada. Once estudios internos en borrador, organizados bajo el índice de Budismo y con mínimo previsto de 5.000 palabras de cuerpo. Mantenimiento de los seis temas comparativos E01 y de las fichas de hinduismo y movimientos shramánicos. Pendiente específico anterior de fotografía documental de E40.1. Siguientes: La vida del Buda y Las cuatro nobles verdades y el óctuple sendero (estudios internos, mínimo de 5.000 palabras de cuerpo cada uno).

Relitree 1.8.90. E42.2: cuatro estudios internos de Budismo completados (21.605 palabras de cuerpo, 58 figuras: 30 fotografías y reproducciones acreditadas, incluidas cuatro nuevas, y 28 esquemas originales; 97 referencias bibliográficas por artículo acumuladas). Cinco de doce entradas de E42 completadas; siete pendientes. Se revisan los seis temas E01, sin modificación de las estimaciones demográficas. Se conserva el pendiente específico de fotografía documental de E40.1. La vida del Buda: 5.744 palabras, 13 figuras; Las cuatro nobles verdades y el óctuple sendero: 5.266 palabras, 14 figuras; El canon pali: 5.306 palabras, 14 figuras; Los sutras mahayana: 5.289 palabras, 17 figuras. Siguientes: Los concilios budistas y Ashoka; después Bodhisattvas y Budas del pasado y del futuro. Todos los estudios internos requieren al menos 5.000 palabras de cuerpo.

Relitree 1.8.91. E43.1: artículo matriz de Jainismo y tres estudios internos completados (27.162 palabras de cuerpo, 68 figuras: 32 fotografías/reproducciones acreditadas, con 15 archivos documentales nuevos reutilizados según pertinencia, y 36 esquemas originales; 75 referencias acumuladas por artículo). Cuatro de doce entradas de E43 completadas; E42 conserva cinco de doce entradas completas y siete pendientes. Mantenimiento acumulativo de los seis temas E01. Jainismo: 11.008 palabras, 27 figuras; Mahavira: 5.108 palabras, 13 figuras; Los veinticuatro tirthankaras: 5.316 palabras, 14 figuras; Cosmología jainista: 5.730 palabras, 14 figuras. Siguiente en E43: Ahimsa y ascetismo jainista; además continúan pendientes los siete estudios de E42 y las otras siete entradas de E43. No se cierran esas fases todavía.

Relitree 1.8.92. E42.3: cuatro estudios internos de Budismo completados (22.254 palabras de cuerpo, 60 figuras: 34 fotografías/reproducciones acreditadas, con 15 archivos documentales nuevos, y 26 esquemas originales; 61 referencias bibliográficas por artículo acumuladas). Nueve de doce entradas de E42 completadas; tres pendientes. Se actualizan cinco temas E01 y se revisa el sexto sin modificar datos demográficos. E43 conserva cuatro de doce entradas completas. Los concilios budistas: 5.604 palabras, 17 figuras; Ashoka: 5.560 palabras, 14 figuras; Bodhisattvas: 5.237 palabras, 15 figuras; Budas del pasado y del futuro: 5.853 palabras, 14 figuras. Pendientes de E42: Monacato budista, Expansión del budismo por Asia y Simbología budista (al menos 5.000 palabras de cuerpo cada uno). En E43 sigue Ahimsa y ascetismo jainista y las otras siete entradas pendientes; se conserva el pendiente específico de fotografía documental de E40.1.

Relitree 1.8.93. E42.4: tres estudios internos de Budismo completados (19.938 palabras de cuerpo, 87 figuras: 58 fotografías/reproducciones acreditadas, con 28 archivos documentales nuevos, y 29 esquemas originales; 74 referencias bibliográficas por artículo acumuladas). Fase E42 cerrada: doce de doce entradas completas. Se actualizan cinco temas E01 y se revisa el sexto sin modificar datos demográficos. E43 conserva cuatro de doce entradas completas. Monacato budista: 6.484 palabras, 21 figuras; Expansión del budismo por Asia: 6.895 palabras, 32 figuras; Simbología budista: 6.559 palabras, 34 figuras. Siguiente estudio de E43: Ahimsa y ascetismo jainista; quedan ocho entradas pendientes en E43. Se conserva el pendiente específico de fotografía documental de E40.1.

Relitree 1.8.94. E43.2: cuatro estudios internos de Jainismo y Budismo completados (22.594 palabras de cuerpo, 101 figuras: 52 fotografías/reproducciones acreditadas, con 22 archivos documentales nuevos, y 49 esquemas originales; 87 referencias bibliográficas por artículo acumuladas). E43 alcanza ocho de doce entradas completas; E42 permanece cerrada. Se actualizan cinco temas E01 y se revisa el sexto sin modificar datos demográficos. Ahimsa y ascetismo jainista: 5.566 palabras, 20 figuras; Vacuidad y no-yo: 5.413 palabras, 21 figuras; Meditación budista: 5.567 palabras, 27 figuras; El budismo tibetano y los dalái lamas: 6.048 palabras, 33 figuras. Pendientes de E43: Zen: historia y koans, Budismo de la Tierra Pura, El budismo en Occidente y El budismo hoy. E42 permanece cerrada. Se conserva el pendiente específico de fotografía documental de E40.1.

Relitree 1.8.95. E43.3: cuatro estudios internos de Budismo completados (21.846 palabras de cuerpo, 108 figuras: 59 fotografías/reproducciones acreditadas, con 21 archivos documentales nuevos, y 49 esquemas originales; 73 referencias bibliográficas por artículo acumuladas). Fase E43 cerrada: doce de doce entradas completas. E42 permanece cerrada. Se actualizan los seis temas E01, manteniendo las estimaciones demográficas de referencia y distinguiendo medidas alternativas. Zen: historia y koans: 5.824 palabras, 21 figuras; Budismo de la Tierra Pura: 5.562 palabras, 25 figuras; El budismo en Occidente: 5.265 palabras, 27 figuras; El budismo hoy: 5.195 palabras, 35 figuras. Siguiente fase E44: tradiciones de Budismo y Jainismo (1/5). Las dos fichas matrices ya desarrolladas se revisarán en E44; quedan diez fichas de tradición por desarrollar. Se conserva el pendiente específico de fotografía documental de E40.1.












## Mantenimiento acumulativo de E01

**Aplicación obligatoria en la misma entrega.** Quien añada una tradición a la enciclopedia o revise de manera sustancial una tradición existente, aunque el cambio se haga en un subartículo, debe revisar los seis temas comparativos de E01. Se considera sustancial un cambio que aporta información nueva, corrige una interpretación o sustituye un dato o una fuente relevante. Aplicar también el procedimiento al corregir, renombrar, fusionar o retirar una tradición si ello afecta a sus referencias en E01. Los ajustes de ortografía o presentación se benefician de una corrección directa cuando también afectan a una entrada comparativa.

1. Identificar el artículo de referencia y su identificador canónico. Revisar sus fuentes y anotar qué información se incorpora, qué ámbito tiene y qué datos anteriores quedan corregidos.
2. Abrir los seis archivos indicados abajo. Consultar siempre el glosario. En cada tema aplicable, añadir, corregir o ampliar la entrada con la información pertinente y documentada en esta entrega. Dar preferencia a actualizar una entrada existente y separar sus variantes por territorio, época, escuela o uso cuando la documentación lo permita.
3. Añadir junto al dato un enlace interno al artículo o subartículo de referencia y una fuente que sustente la afirmación. Enlazar desde el artículo de la tradición al tema general cuando facilite seguir la comparación. Comprobar que los identificadores y las remisiones sean válidos y que las secciones nuevas se puedan abrir desde el índice. Si se corrige un dato, revisar también las tablas, figuras, pies y referencias relacionadas.
4. Cuando la nueva información resulte insuficiente para algún tema, indicar en el registro de la entrega en `tareas.md` qué tema se revisó y, si procede, qué evidencia queda por conseguir. Las tradiciones históricas pueden documentarse mediante el territorio y las fechas de su presencia. Dejar sin cuantificar los datos de población sin fundamento y distinguir los grados de certeza de cualquier atribución.
5. Mantener el aviso visible de cada borrador y ajustar lo que queda por desarrollar. Recontar las palabras de cuerpo y actualizar `palabras`, `fuentes`, el plan y el estado editorial según la validación de la enciclopedia. Al cerrar la entrega, comprobar la compilación y anotar qué entradas y referencias de E01 se tocaron.

| Tema en `enciclopedia/es/temas/` | Qué incorporar cuando la tradición aporte evidencia |
|---|---|
| `05-textos-sagrados.md` · Textos y transmisión | Nombre propio y variantes, lengua, corpus escrito u oral, periodo de composición o testimonio, forma de transmisión, autoridad reconocida y uso. Diferenciar manuscrito, edición, traducción, comentario y canon. Explicar qué grupo acepta un corpus y documentar las variantes internas. |
| `06-simbologia-religiosa.md` · Simbología comparada | Motivo, soporte, época, procedencia, comunidad que lo usa, sentido documentado y variantes. Contrastar la semejanza visual y la posible transmisión mediante indicios fechados. Para una pieza ilustrada, registrar además autoría, procedencia, licencia, texto alternativo y fuente. |
| `07-calendarios-festividades.md` · Calendarios y festividades | Nombre, fecha o regla en su propio calendario, duración, rito y ámbito regional o comunitario. Toda equivalencia gregoriana requiere año, ámbito y fuente. Distinguir reglas de cómputo, anuncios de fechas y prácticas locales. |
| `08-mapa-religioso-actual.md` · Demografía y tendencias | Territorio, año de referencia, medida, población cubierta y fuente. Para porcentajes, precisar el denominador. Incluir el intervalo o la limitación de cobertura cuando la fuente los proporcione. Diferenciar afiliación, práctica, registro y estimaciones de presencia histórica. |
| `09-historia-estudio-religiones.md` · Historiografía | Autoría y fecha del estudio, tipos de fuente, método, pregunta, aportación y desacuerdos relevantes. Situar por separado las fuentes antiguas y el estudio moderno que las interpreta. |
| `10-glosario-general.md` · Glosario general | Lema y variantes o transliteración, definición con alcance, ejemplo documentado y enlace al caso. Buscar primero el término y sus variantes. Ampliar acepciones en la misma entrada cuando se trate del mismo lema y diferenciar los usos técnicos de los propios de una comunidad. |

Ejemplo de aplicación. Una revisión que identifica dos formas locales documentadas de celebrar una fiesta debe explicar su regla y ámbito en el artículo de la tradición y en Calendarios. Si introduce un término nuevo de cómputo, incorporarlo al Glosario. Si el estudio incluye además una revisión de las fuentes históricas de la fiesta, incorporar el debate a Historiografía. Registrar los demás temas revisados cuando la evidencia no aporte datos para ampliarlos.

Actualizar «Qué es una religión» y «Los orígenes del pensamiento religioso en la prehistoria» cuando una revisión aporte evidencia pertinente para una definición o una interpretación arqueológica tratada en ellos. Mantener las tradiciones en sus entradas propias del árbol y usar los temas generales como puntos de comparación y consulta.

## Criterios editoriales (obligatorios)

- **Contenido propio.** Selección, fechas, relaciones y textos se redactan a partir de fuentes académicas y enciclopédicas contrastadas (Wikipedia, Britannica, bibliografía especializada). No se transcriben ni calcan infografías, mapas o textos de terceros.
- **Iconos:** solo símbolos de dominio público o licencia libre (Wikimedia Commons), con la licencia anotada en la ficha; los logotipos registrados quedan fuera del criterio general, salvo la excepción documentada para Cienciología. Si no hay símbolo libre, se usa el glifo del tipo.
- Las fechas antiguas son aproximadas; en prehistoria se representan evidencias arqueológicas, no doctrinas.
- Una rama es una decisión editorial: cuando el origen es discutido, se elige el consenso mayoritario y se explica en el artículo.
- Tono neutral y respetuoso con todas las tradiciones, contando tanto sus luces como sus sombras, con hechos.

## Convenciones de interfaz (preferencias de Alejandro)

- Sin títulos sobre el lienzo; minimalismo, mucho aire; nada de cajetines ni filas de divisores.
- Barra superior fija con todos los botones juntos: buscar · filtros y capas · leyenda · enciclopedia (libro abierto) · Visualizaciones (ojo, selección de diecisiete vistas con territorios por defecto) · tema · Acerca de. Sin controles de zoom (rueda, pellizco, teclas + − 0). **Alt + clic en Acerca de** abre Herramientas (exportar SVG, enlaces al editor Atlas, SQLite).
- Las visualizaciones del catálogo colocan sus controles a la izquierda de la barra superior y dedican la superficie inferior a los datos.
- El editor es un proyecto aparte: https://github.com/AlejandroPico/Editor (web: https://alejandropico.github.io/Editor/). Aquí solo se enlaza.
- Temas día / tarde / noche / automático (según fecha y hora locales).
- Todo vectorial: nada de imágenes de mapa de bits en el árbol.
- `favicon.svg` en la raíz del proyecto (obligatorio) y copia en `public/`.
- Panel de detalle: cabecera fija (símbolo, nombre, fechas, cerrar) y cuerpo desplazable sin barra de scroll visible.
- Índice de la enciclopedia conmutable: alfabético total o por territorios desplegables.
- La enciclopedia usa todo el ancho de pantalla y tiene botón de lectura en voz alta.
- Al cerrar cada fase: dar los comandos PowerShell de git y los de ejecución local; mantener `tareas.md` al día quitando lo terminado.

Los enlaces de la enciclopedia usan el fragmento `#enciclopedia/id-del-articulo`. Una sección añade `?seccion=id-del-encabezado` dentro del fragmento. Los identificadores admiten la ruta completa de los subartículos. Mantener el historial al abrir enlaces y al regresar al atlas.

## Continuidad del árbol y de la enciclopedia

Cada publicación compara las entidades, las relaciones con su tipo y nivel de filiación, y los artículos con el inventario anterior. Para una retirada, reclasificación o traslado justificado, añade al array de `enciclopedia/revisiones-inventario.json` el commit anterior en `base`, la `clave` mostrada por la comprobación, el `motivo` y la `fuente`. Conserva el contexto documental en la ficha correspondiente. La compilación coteja además SQLite con las fuentes, incluidos los artículos y los enlaces de índice. Consulta la [auditoría histórica](enciclopedia/auditoria-inventario.md), el [cotejo del atlas anterior](enciclopedia/cotejo-atlas-historico.md) y el registro de la entrega.

## Versionado de entregas

- En cada entrega publicada, incrementa la versión de Relitree y sincroniza `package.json`, la versión raíz de `package-lock.json` y `README.md`. La ficha «Acerca de» lee la versión de los metadatos generados a partir de `package.json`.

Relitree 1.8.70 completa las 24 fichas de E03. Las dieciséis ampliaciones cumplen la extensión de los estudios internos. El siguiente artículo de E38 sigue siendo Yoga clásico.

La entrega 38.2 publica Yoga clásico y Mimamsa en Relitree 1.8.71. Hay cinco fichas completas de doce en E38. La siguiente es Hinduismo clásico.

La entrega 38.3 publica Hinduismo clásico en Relitree 1.8.72. El estudio se abre desde la ficha de Hinduismo y el índice de Fundamentos. Hay seis fichas completas de doce en E38. La siguiente es Shaivismo.

Relitree 1.8.96. E44.1: Movimientos shramánicos y Charvaka completados (20.681 palabras de cuerpo, 46 figuras: 16 fotografías/reproducciones acreditadas, con dos archivos documentales de Barabar nuevos, y 30 esquemas originales; 40 referencias acumuladas por ficha). E44 alcanza cuatro de doce entradas completas, incluidas las dos matrices ya publicadas; quedan ocho tradiciones pendientes. E42 y E43 siguen cerradas. Movimientos shramánicos: 10.365 palabras, 13 fotografías/reproducciones, 13 esquemas, 22 fuentes; Charvaka: 10.316 palabras, 3 fotografías/reproducciones, 17 esquemas, 18 fuentes. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de las matrices Budismo y Jainismo. No se asignan cifras demográficas ni iconografía institucional a corrientes antiguas sin documentación. Siguientes: Jainismo digambara y Jainismo shvetambara. Se conserva el pendiente específico de fotografía documental de E40.1.

Relitree 1.8.97. E44.2: Jainismo digambara y Jainismo shvetambara completados (20.948 palabras de cuerpo, 47 figuras: 18 fotografías/reproducciones acreditadas, con cinco archivos documentales nuevos, y 29 esquemas originales; 52 referencias acumuladas por ficha). E44 alcanza seis de doce entradas completas, incluidas las dos matrices publicadas anteriormente; quedan seis tradiciones pendientes. E42 y E43 siguen cerradas. Jainismo digambara: 10.448 palabras, 9 fotografías/reproducciones, 14 esquemas, 25 fuentes; Jainismo shvetambara: 10.500 palabras, 9 fotografías/reproducciones, 15 esquemas, 27 fuentes. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de la matriz Jainismo. Se distinguen tradición y evidencia histórica en la separación de las ramas; no se asignan cifras demográficas individuales sin un censo desglosado. Siguientes: Sthanakvasi y Terapanth. Se conserva el pendiente específico de fotografía documental de E40.1.

Relitree 1.8.98. E44.3: Sthanakvasi, Terapanth y Ajivika completados (32.260 palabras de cuerpo, 40 figuras: 11 fotografías/reproducciones acreditadas reutilizadas del repositorio y 29 esquemas originales; 62 referencias acumuladas por ficha). E44 alcanza nueve de doce entradas completas, incluidas las dos matrices publicadas anteriormente; quedan tres tradiciones pendientes: Escuelas budistas tempranas, Sarvastivada y Budismo de Gandhara. E42 y E43 siguen cerradas. Sthanakvasi: 10.992 palabras, 4 fotografías/reproducciones, 9 esquemas, 20 fuentes; Terapanth: 10.532 palabras, 3 fotografías/reproducciones, 10 esquemas, 22 fuentes; Ajivika: 10.736 palabras, 4 fotografías/reproducciones, 10 esquemas, 20 fuentes. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de Jainismo, Jainismo shvetambara, Movimientos shramánicos y Charvaka. Se separan las tradiciones jainas de los homónimos, los testimonios directos de Ajivika de la literatura polémica y los datos agregados de los censos de las estimaciones por corriente. Las fotografías nuevas se enlazan documentalmente, sin incorporarlas al repositorio porque no se pudo descargar los archivos; se conserva el pendiente específico de fotografía documental de E40.1.

Relitree 1.8.99. E44.4: Escuelas budistas tempranas, Sarvastivada y Budismo de Gandhara completados (30.561 palabras de cuerpo, 43 figuras: 12 fotografías/reproducciones acreditadas reutilizadas del repositorio y 31 esquemas originales; 54 referencias en total entre las tres fichas). E44 queda cerrada con doce de doce entradas completas, incluidas las dos matrices publicadas anteriormente. E42 y E43 siguen cerradas; próxima fase E45 (tradiciones de Budismo y Jainismo, 2/5). Escuelas budistas tempranas: 10.123 palabras, 4 fotografías/reproducciones, 10 esquemas y 18 fuentes; Sarvastivada: 10.098 palabras, 4 fotografías/reproducciones, 10 esquemas y 16 fuentes; Budismo de Gandhara: 10.340 palabras, 4 fotografías/reproducciones, 11 esquemas y 20 fuentes. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de la matriz Budismo. Se distinguen las genealogías tradicionales, los linajes de ordenación y las doctrinas, así como la diversidad regional de Gandhara; no se asignan demografías modernas a escuelas antiguas extinguidas. Las nuevas fotografías/reproducciones institucionales se enlazan mediante sus fichas documentales sin descargar los archivos, al no estar disponible esa conexión en el entorno. Se conserva el pendiente específico de fotografía documental de E40.1.

Relitree 1.8.100. E45.1: Budismo theravada y Theravada del Sudeste Asiático completados (20.842 palabras de cuerpo, 32 figuras: 11 usos de fotografías/reproducciones acreditadas del repositorio y 21 esquemas originales; 44 referencias acumuladas entre ambas fichas). E45 alcanza dos de doce entradas completas; E42, E43 y E44 siguen cerradas. Budismo theravada: 10.397 palabras, 7 fotografías/reproducciones, 10 esquemas y 21 fuentes; Theravada del Sudeste Asiático: 10.445 palabras, 4 fotografías/reproducciones, 11 esquemas y 23 fuentes. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10), Budismo (17.292 palabras) y Escuelas budistas tempranas (10.225 palabras, 21 fuentes). Se distinguen el canon pali, las controversias de ordenación y las historias regionales; las cifras nacionales de budistas no se extrapolan a escuelas individuales. Las nuevas fuentes documentales de patrimonio se enlazan, sin incorporar fotografías nuevas por falta de acceso de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguientes: Dhammayuttika y Movimiento vipassana.

Relitree 1.8.101. E45.2a: Dhammayuttika completado (10.518 palabras de cuerpo, 15 figuras: 3 fotografías/reproducciones acreditadas reutilizadas y 12 esquemas originales; 23 fuentes). E45 alcanza tres de doce entradas completas; quedan nueve. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de Budismo, Budismo theravada y Theravada del Sudeste Asiático. Se distingue la organización del linaje y de los templos de las estimaciones de afiliación laica, y la corriente forestal del conjunto de la fraternidad. No fue posible descargar fotografías nuevas, incluido el retrato documental de Mongkut, cuya ficha se enlaza en las fuentes. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Movimiento vipassana (E45.2b).

Relitree 1.8.102. E45.2b: Movimiento vipassana completado (10.409 palabras de cuerpo, 16 figuras: 4 fotografías/reproducciones acreditadas reutilizadas y 12 esquemas originales; 26 fuentes). E45 alcanza cuatro de doce entradas completas; quedan ocho. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de Budismo, Budismo theravada, Theravada del Sudeste Asiático y Dhammayuttika. Se distinguen el discernimiento canónico, las redes modernas de meditación laica, los diversos linajes birmanos y los programas seculares de mindfulness; no se asigna a vipassana un censo confesional inexistente. Los documentos visuales de la Global Vipassana Pagoda y el retrato de Mahāsi se enlazan, al no estar disponible la descarga de nuevas fotografías. Se conserva el pendiente específico de fotografía documental de E40.1. Siguientes: Dhammakaya y Budismo navayana.

Relitree 1.8.103. E45.3a: Dhammakaya completado (10.252 palabras de cuerpo, 15 figuras: 3 fotografías/reproducciones acreditadas reutilizadas y 12 esquemas originales; 23 fuentes). E45 alcanza cinco de doce entradas completas; quedan siete. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de Budismo, Budismo theravada, Theravada del Sudeste Asiático, Dhammayuttika y Movimiento vipassana. Se distingue la tradición de Sodh de la administración de Wat Phra Dhammakaya y otros centros; las controversias doctrinales y los procedimientos jurídicos se tratan por separado, con atribución y cronología. Las fotografías nuevas del gran cetiya se enlazan mediante sus fichas documentales, sin incorporar archivos por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Budismo navayana (E45.3b).

Relitree 1.8.104. E45.3b: Budismo navayana completado (11.857 palabras de cuerpo, 17 figuras: 4 fotografías/reproducciones acreditadas reutilizadas y 13 esquemas originales; 23 fuentes). E45 alcanza seis de doce entradas completas; quedan seis. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de Budismo. Se explica la conversión de Nagpur, la crítica anticastas, la lectura del Dhamma y las relaciones con el budismo preexistente. Se distinguen las cifras oficiales de budistas de India y Maharashtra en 2011 de las de Navayana, sin desglose por escuela. Nuevas fichas documentales de Deekshabhoomi y Chaitya Bhoomi enlazadas; no se incorporan archivos fotográficos nuevos por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Budismo mahayana (E45.4a).

Relitree 1.8.105. E45.4a: Budismo mahayana completado (10.216 palabras de cuerpo, 21 figuras: 9 fotografías/reproducciones acreditadas reutilizadas y 12 esquemas originales; 30 fuentes). E45 alcanza siete de doce entradas completas; quedan cinco. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de Budismo, Escuelas budistas tempranas, Sarvastivada y Budismo de Gandhara. Se distinguen las evidencias de los orígenes, el camino del bodhisattva, las familias textuales, Madhyamaka, Yogācāra, los linajes de ordenación y las formas regionales. Se contextualizan las cifras de población budista agregada sin atribuirlas a Mahayana. Se enlazan nuevas fichas documentales institucionales del Metropolitan Museum, sin incorporar archivos fotográficos nuevos por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Budismo chino (E45.4b).

Relitree 1.8.106. E45.4b: Budismo chino completado (10.147 palabras de cuerpo, 18 figuras: 6 fotografías/reproducciones acreditadas reutilizadas y 12 esquemas originales; 30 fuentes). E45 alcanza ocho de doce entradas completas; quedan cuatro. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10) y de Budismo y Budismo mahayana. Se distinguen las tradiciones han del conjunto de budistas de China, los proyectos de traducción, las escuelas y los linajes de ordenación, y las medidas de afiliación formal y creencia en las encuestas de 2018. Se enlazan nuevas fichas documentales institucionales del Metropolitan Museum, British Library y UNESCO, sin incorporar archivos fotográficos nuevos por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Budismo de la Tierra Pura (E45.5a).

Relitree 1.8.107. E45.5a: Budismo de la Tierra Pura completado (10.086 palabras de cuerpo, 24 figuras: 12 fotografías/reproducciones acreditadas reutilizadas y 12 esquemas originales; 25 fuentes). E45 alcanza nueve de doce entradas completas; quedan tres. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10), Budismo, Budismo mahayana, Budismo chino y el estudio doctrinal interno de Tierra Pura (E43). Se distinguen los sutras, los votos y las prácticas chinas compartidas de las instituciones japonesas, los diversos linajes y el patrimonio de Asia oriental. No se asigna un total demográfico a la tradición sin desglose por práctica o afiliación. Se enlazan fichas documentales institucionales del Metropolitan Museum, Byōdō-in y UNESCO, sin incorporar archivos fotográficos nuevos por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Sociedades del Loto Blanco (E45.5b).

Relitree 1.8.108. E45.5b: Sociedades del Loto Blanco completado (10.088 palabras de cuerpo, 16 figuras: 4 fotografías/reproducciones acreditadas reutilizadas en su contexto y 12 esquemas originales; 22 fuentes). E45 alcanza diez de doce entradas completas; quedan dos. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10), Budismo, Budismo chino y Budismo de la Tierra Pura. Se distingue la asociación budista de época Song de las posteriores categorías administrativas, los baojuan de distintas comunidades y las atribuciones historiográficas de continuidad; no se asigna un total demográfico a una etiqueta histórica. Se enlaza documentación académica y museística sin incorporar fotografías nuevas por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Budismo chan (E45.6a).

Relitree 1.8.109. E45.6a: Budismo chan completado (10.695 palabras de cuerpo, 20 figuras: 8 fotografías/reproducciones acreditadas reutilizadas y 12 esquemas originales; 26 fuentes). E45 alcanza once de doce entradas completas; queda una. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10), Budismo, Budismo mahayana, Budismo chino, Budismo de la Tierra Pura y el estudio histórico de Zen y koans (E43). Se distinguen las genealogías, las escrituras, las instituciones Song y la recepción china y regional, sin asignar a Chan un total demográfico por ausencia de desglose. Se enlazan nuevas fichas documentales de arte chino del Metropolitan Museum, sin incorporar archivos fotográficos nuevos por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Budismo vietnamita (thiền), E45.6b.

Relitree 1.8.110. E45.6b: Budismo vietnamita (thiền) completado (11.223 palabras de cuerpo, 16 figuras: 4 fotografías/reproducciones acreditadas reutilizadas, 12 esquemas originales; 30 fuentes). E45 queda completa: doce de doce entradas desarrolladas, sin fichas pendientes de esta fase. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10), Budismo, Budismo mahayana, Budismo chino, Budismo chan, Tierra Pura, Theravada del Sudeste Asiático y el estudio histórico de Zen y koans (E43). Se distinguen los primeros contactos budistas, las genealogías tradicionales, Trúc Lâm y el patrimonio de Yên Tử, la renovación de Thích Thanh Từ, Thích Nhất Hạnh y las diásporas. Se conservan las definiciones no equivalentes del censo de 2019 y la encuesta de Pew de 2024, sin estimar una afiliación específica de Thiền. Se enlazan nuevas fichas documentales institucionales de UNESCO y del patrimonio xilográfico, sin incorporar archivos fotográficos nuevos por falta de conexión de descarga. Se conserva el pendiente específico de fotografía documental de E40.1. E42, E43 y E44 siguen cerradas. Próxima fase: E46.

Relitree 1.8.111. E46.1a: Bửu Sơn Kỳ Hương completado (10.891 palabras de cuerpo, 14 figuras: 2 reproducciones acreditadas reutilizadas como contexto comparativo y 12 esquemas originales; 21 fuentes). E46 alcanza una de doce entradas completas; quedan once. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10), Budismo, Budismo mahayana y Budismo vietnamita (thiền). Se distinguen la fundación de 1849, las cuatro gratitudes, Hội Long Hoa, la diversidad de tradiciones del delta y el dato administrativo de diciembre de 2021, sin sumar las poblaciones de corrientes relacionadas. Las fuentes patrimoniales y documentales nuevas se enlazan; no se incorporan archivos fotográficos nuevos. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Hòa Hảo (E46.1b).

Relitree 1.8.112. E46.1b: Hòa Hảo completado (11.615 palabras de cuerpo, 14 figuras: 2 reproducciones acreditadas reutilizadas como contexto comparativo y 12 esquemas originales; 27 fuentes). E46 alcanza dos de doce entradas completas; quedan diez. Revisión acumulativa de E01 (05, 06, 07, 08, 09 y 10), Budismo, Budismo mahayana, Budismo vietnamita (thiền) y Bửu Sơn Kỳ Hương (11.009 palabras de cuerpo y 23 fuentes tras ampliar la comparación demográfica). Se distinguen el corpus de seis libros, las cuatro gratitudes, el culto doméstico, la historia institucional y las comunidades independientes. Se contrastan las categorías separadas del censo vietnamita de 2019 y las cifras administrativas de diciembre de 2021, sin inferir crecimiento ni sumar poblaciones. Se enlazan nuevas fuentes documentales y confesionales; no se incorporan archivos fotográficos nuevos. Se conserva el pendiente específico de fotografía documental de E40.1. Siguiente: Budismo coreano (seon), E46.2a.

Relitree 1.8.113. E46.2a: Budismo coreano (seon) completado (10.776 palabras de cuerpo, 15 figuras: una fotografía acreditada reutilizada como contexto de Silla y 14 esquemas originales; 30 fuentes). E46 alcanza tres de doce entradas completas; quedan nueve. Revisión acumulativa de E01 (05–10), Budismo, Budismo mahayana y Budismo chan. Se desarrollan la implantación en las Nueve Montañas, Jinul y el debate súbito/gradual, la investigación del hwadu, el patrimonio textual de Goryeo, la transformación institucional, las comunidades femeninas y el calendario. Se incorporan los datos censales de Corea del Sur de 2025 publicados en 2026, sin atribuirlos a Seon. Pendiente específico de fotografía documental de E40.1. Siguiente: Budismo won (E46.2b).

Relitree 1.8.114. E46.2b: Budismo won completado (11.732 palabras de cuerpo, 17 figuras: 16 esquemas originales y reproducción sin modificar del emblema acreditado; 32 fuentes). E46 alcanza cuatro de doce entradas completas; quedan ocho. Revisión acumulativa de E01 (05–10), Budismo, Budismo mahayana y Seon (10.855 palabras, 31 fuentes). Se desarrollan la fundación en 1916, la evolución institucional, Sotaesan y Chongsan, Il-Won-Sang, Cuatro Gracias, Cuatro Principios Esenciales, Triple Estudio, Ocho Artículos, canon, culto y presencia internacional. Se distinguen las cifras censales surcoreanas de 2015 (84.141) y 2025 (84.373), sin inferir un crecimiento preciso. Pendiente específico de fotografía documental de E40.1. Siguiente: Zen (E46.3a).

Relitree 1.8.115. Complemento documental E40.1 cerrado: se incorporan ocho fotografías reales de Wikimedia Commons al repositorio, verificadas y acreditadas con autoría, procedencia, licencia y dimensiones. Hinduismo del Sudeste Asiático: 11.759 palabras de cuerpo, 14 figuras (10 esquemas y 4 fotografías de Mỹ Sơn, Prambanan y Angkor Wat), 29 fuentes. Hinduismo balinés: 13.761 palabras de cuerpo, 15 figuras (11 esquemas y 4 fotografías de Besakih, Tirta Empul, canang sari y Jatiluwih), 33 fuentes. Los textos y las estimaciones previas no cambian. E40 permanece completa (11/11); E46 mantiene cuatro de doce entradas completas. Siguiente: Zen (E46.3a).

Relitree 1.8.116. Corrección de publicación del complemento E40.1: los ocho JPEG se sitúan en `enciclopedia/medios`, la carpeta fuente que la compilación copia a `public/datos/medios`. Se mantiene la ruta pública `datos/medios/` de las figuras. La compilación comprueba que las imágenes locales de los artículos existen tanto en el origen como en la salida. Las dos fichas conservan sus 25.520 palabras de cuerpo, 21 esquemas originales y ocho fotografías. E40: 11/11; E46: 4/12. Siguiente: Zen (E46.3a).

Relitree 1.8.117. E46.3a completa Zen con 10.208 palabras de cuerpo, 11 figuras reutilizadas (siete fotografías o reproducciones acreditadas y cuatro esquemas de Relitree) y 36 referencias. Se distinguen la implantación medieval, los linajes Rinzai, Sōtō y Ōbaku, el registro de los hogares, la liturgia, la simbología y la recepción internacional. Se revisan E01 (05–10), Budismo, Budismo chan y Zen: historia y koans. El año 1191 se mantiene como hito de transmisión y se documentan las limitaciones de las cifras de afiliación. E46 alcanza cinco de doce entradas completas. Siguiente entrega E46.3b, Sōtō.


Relitree 1.8.118. E46.3b completa Sōtō con 12.017 palabras de cuerpo, 12 figuras (cuatro fotografías o reproducciones acreditadas nuevas de Dōgen, Keizan y Sōji-ji, dos reutilizadas y seis esquemas originales) y 33 referencias. Se desarrollan la transmisión Caodong, Dōgen y Keizan, los dos monasterios principales, shikantaza, práctica-realización, preceptos, corpus textual, disciplina, culto familiar, festividades, simbología, mujeres y difusión internacional. Se mantiene 1227 como hito de retorno de Dōgen; la cifra mundial de fieles permanece desconocida. Revisión acumulativa de E01 (05–10), Budismo, Budismo mahayana, Budismo chan, Zen y Zen: historia y koans. E46 alcanza seis de doce entradas completas; quedan seis. Siguiente: Luoísmo (E46.4a).


Relitree 1.8.119. E46.4a completa Luoísmo con 10.581 palabras de cuerpo, 12 figuras (tres documentos visuales nuevos acreditados y nueve esquemas originales) y 25 referencias. Se estudian Luo Qing, la edición de 1509 y los cinco libros en seis fascículos, Wuweijiao, los antecedentes Chan y Tierra Pura, los transportistas del Gran Canal, las prohibiciones, Longhua y las salas de abstinencia de Taiwán. Se conserva la incertidumbre biográfica y demográfica. Revisión acumulativa de E01 (05–10), Budismo chino, Chan y Sociedades del Loto Blanco. E46: siete de doce entradas; quedan cinco. Siguiente: Xiantiandao (E46.4b).

Relitree 1.8.120. E46.4b completa Xiantiandao con 10.405 palabras de cuerpo, 12 figuras (dos fotografías patrimoniales nuevas, una reutilizada y nueve esquemas originales) y 22 referencias. Se estudian Huang Dehui, la cronología discutida, la Madre sin nacimiento, las tres edades, las Tres Enseñanzas, el cultivo, los salones de Zhaijiao, Penghu y las redes de migración del Sudeste Asiático. Se distingue 1650 como referencia convencional de la constitución histórica en Jiangxi durante el siglo XVIII y se mantiene desconocida la demografía. Revisión acumulativa de E01 (05–10), Budismo chino, Chan, Sociedades del Loto Blanco y Luoísmo. E46: ocho de doce entradas; quedan cuatro. Siguiente: Yiguandao (E46.5a).

Relitree 1.8.121. E46.5a completa Yiguandao con 10.493 palabras de cuerpo, 12 figuras (cuatro fotografías nuevas acreditadas y ocho esquemas originales) y 22 referencias. Se estudian Wang Jueyi, Liu Qingxu, Zhang Tianran y Sun Suzhen, la Madre Eterna, los tres ámbitos, las cinco enseñanzas, las Tres Joyas, la organización laica, los fotang, la etapa taiwanesa, el levantamiento de la prohibición de transmisión en 1987 y la asociación general de 1988, las redes internacionales y la cautela demográfica. Revisión acumulativa de E01 (05–10), Budismo chino, Chan, Sociedades del Loto Blanco, Luoísmo y Xiantiandao. E46: nueve de doce entradas; quedan tres. Siguiente: Tiantai (E46.5b).

Relitree 1.8.122. E46.5b completa Tiantai con 10.425 palabras de cuerpo, 13 figuras (dos fotografías nuevas acreditadas, una reutilizada y diez esquemas originales) y 20 referencias. Se estudian Zhiyi, Guanding, el Sutra del Loto, las tres verdades, los tres mil ámbitos, las cinco etapas, las ocho enseñanzas, los cuatro samādhis, la recuperación Song y las transmisiones a Corea y Japón. Se conserva 575 como referencia histórica del retiro de Zhiyi en Tiantai y se mantiene desconocida la demografía. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Budismo chino, Chan y Tierra Pura. E46: diez de doce entradas; quedan dos. Siguiente: Tendai (E46.6a).

Relitree 1.8.123. E46.6a completa Tendai con 10.185 palabras de cuerpo, 13 figuras (una fotografía nueva acreditada, una reutilizada y once esquemas originales) y 25 referencias. Se estudian Saichō, la ordenación Mahāyāna, Ennin, Enchin, Annen, Sanmon y Jimon, Genshin, hongaku, Taimitsu, Hiei, Sannō y las reconstrucciones modernas. Se distingue 806 como reconocimiento administrativo de la escuela y 822 como aprobación de sus procedimientos de ordenación. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Tiantai, Tierra Pura y Zen. E46: once de doce entradas; queda una. Siguiente: Jōdo-shū y Jōdo Shinshū (E46.6b).

Relitree 1.8.124. E46.6b completa Jōdo-shū y Jōdo Shinshū con 10.434 palabras de cuerpo, 18 figuras (una fotografía nueva acreditada, seis reutilizadas y once esquemas originales) y 37 referencias. Se estudian Hōnen y Shinran, los tres sutras y los Votos de Amida, la selección del nembutsu, shinjin y tariki, Eshinni y Kakushinni, las ramas Chinzei y Seizan, Kyōgyōshinshō y Tannishō, los siete patriarcas, Rennyo y la diferenciación de los Honganji en 1602. Se conserva 1175 como referencia de Jōdo-shū, sin confundir las dos escuelas ni sumar sus poblaciones declaradas. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Tierra Pura, Tendai y Tiantai. E46: doce de doce entradas completas; fase cerrada. Siguiente: Budismo nichiren (E47).

Relitree 1.8.125. E47.1a completa Budismo nichiren con 11.241 palabras de cuerpo, 15 figuras (dos reproducciones nuevas acreditadas, dos reutilizadas y once esquemas originales) y 28 referencias. Se estudian Nichiren, Kamakura, Minobu, el Sutra del Loto, mappō, ichinen sanzen, daimoku, honzon, las tres grandes leyes, las transmisiones y movimientos modernos. Se conserva 1253 como fecha de proclamación, no como fecha jurídica común de las escuelas. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Tiantai, Tendai y Tierra Pura japonesa. E47: una de doce entradas; quedan once. Siguiente: Reiyūkai (E47.1b).

Relitree 1.8.126. E47.1b completa Reiyūkai con 10.842 palabras de cuerpo, 14 figuras (dos fotografías nuevas acreditadas, una reutilizada y once esquemas originales) y 21 referencias. Se estudian Kubo Kakutarō, Kubo Yasukichi y Kotani Kimi, los círculos precursores, el volumen azul, el sōkaimyō, los antepasados de ambas ramas, la práctica laica y las divisiones, Mirokusan y Shakaden, la presencia internacional y la cautela demográfica. Se conserva 1925 como hito inicial y se distingue la constitución formal de 1930. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Nichiren y Tendai. E47: dos de doce entradas; quedan diez. Siguiente: Risshō Kōsei Kai (E47.2a).

Relitree 1.8.127. E47.2a completa Risshō Kōsei Kai con 10.660 palabras de cuerpo, 13 figuras (dos fotografías nuevas acreditadas, una reutilizada y diez esquemas originales) y 24 referencias. Se estudian Niwano y Naganuma, separación de Reiyūkai en 1938, crisis Yomiuri, reforma de 1958, la triple escritura del Loto, Śākyamuni eterno, hōza, memoria bilateral, Daiseidō y cooperación interreligiosa. Se distinguen los hogares declarados de individuos. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Nichiren y Reiyūkai. E47: tres de doce entradas; quedan nueve. Siguiente: Soka Gakkai (E47.2b).

Relitree 1.8.128. E47.2b completa Soka Gakkai con 10.608 palabras de cuerpo, 13 figuras (dos fotografías nuevas acreditadas, una reutilizada y diez esquemas originales) y 28 referencias. Se estudian Makiguchi, Toda e Ikeda, creación de valor, encarcelamiento de 1943, expansión de posguerra, Kōmeitō y reorganizaciones de 2025–2026, ruptura de 1991, daimoku, Gohonzon, revolución humana, SGI y paz. No se agregan hogares e individuos. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Nichiren, Reiyūkai y Risshō Kōsei Kai. E47: cuatro de doce entradas; quedan ocho. Siguiente: Huayan (E47.3a).

Relitree 1.8.129. E47.3a completa Huayan con 11.725 palabras de cuerpo, 13 figuras (dos fotografías documentales nuevas acreditadas y once esquemas originales) y 26 referencias. Se estudian Dushun, Zhiyan, Fazang, Chengguan, Zongmi, Li Tongxuan, las tres versiones chinas del Avataṃsaka, los cuatro ámbitos, la red de Indra, el león de oro, las seis características, las cinco enseñanzas, Sudhana, los votos de Samantabhadra, Hwaeom, Kegon y la recuperación Song. Fecha 600 aproximada; sin censo independiente ni símbolo institucional inventado. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Budismo chino y Tiantai. E47: cinco de doce entradas; quedan siete. Siguiente: Kegon (E47.3b).

Relitree 1.8.130. E47.3b completa Kegon con 11.738 palabras de cuerpo, 16 figuras (una reproducción documental acreditada reutilizada y quince esquemas originales) y 26 referencias. Se estudian Shinjō, Rōben, Shōmu, Vairocana y Tōdai-ji, el Avataṃsaka, el ámbito del Dharma, las seis características, Myōe, Gyōnen, Chōgen, Kōkei y Shuni-e. Se conserva 740 como referencia aproximada y no se asigna un censo ni un emblema exclusivo sin evidencia. Revisión acumulativa de E01 (05–10), Budismo, Mahayana, Huayan y Tendai. E47: seis de doce entradas; quedan seis. Siguiente: Falun Gong (E47.4a).

Relitree 1.8.131. E47.4a completa Falun Gong con 11.947 palabras de cuerpo, 19 figuras originales y 35 referencias. Se estudian Li Hongzhi, qigong, Zhuan Falun, Zhen-Shan-Ren, ejercicios, distinción entre doctrina y evidencia clínica, prohibición de 1999, represión, denuncias de extracción forzada de órganos con contraste de fuentes, diáspora, Shen Yun, The Epoch Times y el estado de los datos demográficos. Sin censo contemporáneo independiente ni emblema sin licencia. Revisión acumulativa de E01 (05–10), Budismo, Budismo chino y enlace desde el borrador de Taoísmo. E47: siete de doce entradas; quedan cinco. Siguiente: Madhyamaka (E47.4b).

- **Relitree 1.8.132:** E47.4b completa Madhyamaka con 11.190 palabras de cuerpo, 16 figuras (una fotografía acreditada reutilizada y quince esquemas originales) y 22 referencias. Análisis de Nāgārjuna, las MMK, naturaleza propia, origen dependiente, dos verdades, Āryadeva, Buddhapālita, Bhāviveka, Candrakīrti, Śāntarakṣita, Śāntideva, Sanlun, Sanron y recepción tibetana. Actualización acumulativa de E01 (05–10), Budismo, Mahayana, Budismo chino y Huayan. E47: ocho de doce entradas; quedan cuatro. Siguiente: Yogachara (E47.5a).

- **Relitree 1.8.133:** E47.5a completa Yogachara con 12.043 palabras de cuerpo, 22 figuras (una fotografía acreditada reutilizada y veintiún esquemas originales) y 25 referencias. Estudio de Asaṅga y Vasubandhu, corpus, ocho conciencias, semillas, tres naturalezas, sólo representación, transformación del soporte, epistemología, Paramārtha, Xuanzang, Faxiang y Hossō, debate con Madhyamaka y recepción tibetana. Actualización acumulativa de E01 (05–10), Budismo, Mahayana, Budismo chino, Madhyamaka y Kegon. E47: nueve de doce entradas; quedan tres. Siguiente: Vajrayana (E47.5b).

- **Relitree 1.8.134:** E47.5b completa Budismo vajrayana con 10.539 palabras de cuerpo, 22 figuras (3 reproducciones acreditadas reutilizadas y 19 esquemas originales) y 24 referencias. Historia india, corpus y taxonomías, iniciación y linaje, mantra, mandala, yoga de la deidad, Tíbet, Nepal, Mongolia y Asia oriental; distinción entre creencias, documentación y fisiología. Actualización acumulativa de E01 (05–10) y budismo, mahayana, budismo-chino. E47: diez de doce entradas; quedan dos. Siguiente: Budismo esotérico chino (E47.6a).

- **Relitree 1.8.135:** E47.6a completa Budismo esotérico chino con 10.279 palabras de cuerpo, 23 figuras (1 reproducciones acreditadas reutilizadas y 22 esquemas originales) y 20 referencias. Estudio de los maestros Tang, textos T.848, T.865 y T.893, patronazgo imperial, dos ámbitos, Dunhuang, Huiguo, Japón, restricciones de 845 y continuidades posteriores; 900 es convención del episodio Tang, no extinción del esoterismo. Actualización acumulativa de E01 (05–10) y budismo, mahayana, budismo-chino, vajrayana, huayan. E47: once de doce entradas; queda una. Siguiente: Shingon (E47.6b).

- **Relitree 1.8.136:** E47.6b completa Shingon con 10.415 palabras de cuerpo, 23 figuras (1 reproducciones acreditadas reutilizadas y 22 esquemas originales) y 27 referencias. Biografía y escritos de Kūkai, transmisión Tang, Kōyasan, Tō-ji, seis elementos, cuatro maṇḍalas, tres misterios, despertar en este cuerpo, diez moradas, rituales, Kakuban, ramas y Shikoku; sin censo agregado. Actualización acumulativa de E01 (05–10) y budismo, mahayana, vajrayana, zhenyan, tendai, kegon. E47 cerrada: doce de doce entradas. Siguiente fase E48: Budismo tibetano (`tibetano`).
