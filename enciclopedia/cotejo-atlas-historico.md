# Cotejo detallado del atlas histórico

Esta revisión coteja los datos fuente, la base de datos servida por GitHub Pages en la 1.7.84 y el atlas anterior a Angular. La base 1.7.84 contenía 517 entidades y 700 relaciones. Las 517 fichas, las 700 relaciones y los artículos de religión en español coinciden con sus fuentes, sin duplicados de relación ni ciclos de filiación, incluidas las ramas secundarias. La comprobación distingue un identificador conservado, una relación reclasificada y una entrada que sólo subsiste en una categoría de alcance más amplio.

## Catálogo actual y revisión anterior

El historial moderno revisado abarca **105 commits con el catálogo Angular**, desde 1.0 hasta el estado previo a la 1.7.85. El catálogo pasó de 329 fichas a 516 y después a 517 con Dianética. No se eliminó ningún identificador de entidad desde la 1.0. Ese resultado no cubre los cambios de esquema entre el atlas antiguo y Angular. Las retiradas editoriales, sustituciones de vínculos y reorganizaciones del bloque cristiano se relacionan en la [auditoría de la 1.7.84](auditoria-inventario.md#relaciones-revisadas).

En la 1.7.84 había cinco entidades sin relación entrante, **Primeros comportamientos simbólicos**, **Nueva Iglesia**, **Adventismo**, **Religión de la Humanidad** y **Dianética**. De ellas, sólo **Religión de la Humanidad** carecía también de vínculos salientes. La antigua derivación desde el deísmo consta como retirada en la auditoría anterior. La clasificación por genealogía requiere documentación histórica para proponer cualquier vínculo nuevo.

Hay quince influencias cuyo nodo de origen comienza después del de destino. Esto es compatible con el significado de una influencia posterior, como el budismo tibetano sobre el Bön. Merecen lectura cronológica y no constituyen errores de filiación por sí solos. Las filiaciones del catálogo actual tienen una comprobación distinta y el modelo valida que el nodo de origen no empiece después de su descendiente.

## Atlas previo a Angular

Las **195 entidades** del último atlas antiguo tienen una fila de cotejo. Hay 152 equivalencias, 10 desgloses, 8 cambios de alcance, 24 coberturas parciales y 1 recuperación publicada. Las coberturas parciales incluyen casos como Ugarit, Arnhem, Samoa y Tonga. El inventario los deja localizados por nombre e identificador, pues su posible recuperación necesita verificar el ámbito, las fuentes y la relación concreta de cada uno. Las familias regionales amplias y los procesos históricos no siempre producen una correspondencia uno a uno. [Atlas anterior en JSON](https://github.com/AlejandroPico/Relitree/blob/e3c0a749/src/data/atlas.json) · [Migración a Angular](https://github.com/AlejandroPico/Relitree/commit/8b2d81ca)

Se repasaron también las **179 filiaciones** y los **12 vínculos adicionales** del atlas antiguo. Para las filiaciones se indica si existe conexión directa con los ámbitos actuales, si ambos extremos quedaron reunidos, si existe una rama intermedia, o si falta una conexión comparable. La comparación toma como base la 1.7.84 e incluye relaciones de cualquier clase en la columna de conexión directa. **Una coincidencia de extremos no certifica que el tipo de relación anterior fuera correcto**. Un camino a través de diferentes fichas tampoco demuestra una continuidad institucional. Para las doce relaciones explícitas se documenta el significado del vínculo original y su tratamiento.

| Cotejo de las 179 filiaciones anteriores | Número |
| --- | ---: |
| Conexión directa | 106 |
| Conexión por rama intermedia | 32 |
| Reunidas en una ficha | 26 |
| Sin conexión directa o por filiación | 15 |


### Doce vínculos explícitos del atlas anterior

| Relación anterior | Resultado del cotejo |
| --- | --- |
| Zoroastrismo → judaísmo | La influencia se conserva en Judaísmo del Segundo Templo. Su alcance histórico es discutido. |
| Cristianismo → maniqueísmo | Faltaba el enlace en el atlas moderno. Se recupera como influencia a partir de la documentación sobre la formación judeocristiana de Mani. |
| Bön → budismo tibetano | Se conservan influencias recíprocas que representan contactos a lo largo de sus historias. |
| Budismo chino → neoconfucianismo | El vínculo se conserva mediante la influencia del budismo chan, un ámbito más específico. |
| Religión popular china → taoísmo | El vínculo antiguo indicaba contexto compartido. El atlas moderno distingue las fichas. |
| Budismo japonés → sintoísmo | El vínculo de interacción no se conserva como tal. El budismo japonés se desglosó en escuelas. El testimonio sobre su relación se conoce como [shinbutsu shūgō](https://d-museum.kokugakuin.ac.jp/bts/detail/?id=3941). |
| Hinduismo del Sudeste Asiático → Theravada del Sudeste Asiático | El vínculo antiguo era contextual. Las dos entidades se conservan. |
| Religión yoruba → Candomblé | Se conserva como relación de derivación, junto con otras influencias. |
| Catolicismo popular mexicano → religión maya-cristiana | El vínculo antiguo era contextual. Los nombres y ámbitos cambiaron; la ficha de catolicismo indígena mesoamericano conserva el marco compartido. |
| Chavín → religión inca | Se conserva la sucesión de varios cultos y culturas andinas. La filiación publicada de la religión inca parte de Tiwanaku y Wari. El nexo directo antiguo necesita documentación propia. |
| Tengrismo → budismo de Siberia y Mongolia | El vínculo antiguo indicaba contexto histórico. La ficha actual de budismo mongol tiene otro alcance y está vinculada a Gelug. |
| Sant Mat → sijismo | El vínculo contextual antiguo aparece en el catálogo actual como derivación. Es un cambio de interpretación, no una pérdida, y su alcance genealógico requiere revisión documental separada. |

## Cambios incorporados en la 1.7.85

- **Religión romana antigua.** Se conserva el identificador `romana` y se incorporan alias para encontrarla por «paganismo romano» o «politeísmo romano». La ficha reúne los ritos domésticos, cívicos, imperiales y provinciales, la transición de la Antigüedad tardía y tres fotografías acreditadas. `culto-imperial` conserva su propio lugar. [Ficha romana](es/religiones/romana.md)
- **Abangan.** Recuperación del nodo diferenciado de Java y de su relación con el islam del archipiélago malayo. La fecha es aproximada y corresponde a la consolidación histórica de la categoría en el siglo XIX. [Ficha de Abangan](es/religiones/abangan.md) · [Estudio de M. C. Ricklefs](https://ari.nus.edu.sg/publications/polarising-javanese-society-islamic-and-other-visions-c-1830-1930/)
- **Maniqueísmo.** Recuperación de la influencia cristiana que ya figuraba en el atlas antiguo. [Ficha de maniqueísmo](es/religiones/maniqueismo.md) · [Encyclopaedia Iranica](https://www.iranicaonline.org/articles/iran-ix1-religions-in-iran/iran-ix12-manicheism/)

La compilación compara ahora sus filas SQLite con la totalidad de las fichas y relaciones declaradas, las entradas de búsqueda en español y el Markdown de las fichas y temas. Un desajuste detiene la generación de la base. Esta comprobación se suma a la comparación con el commit anterior que ya realiza el flujo de GitHub Actions.

## Correspondencia de las 195 entidades

| Identificador y nombre anteriores | Estado | Entidades actuales | Observación |
| --- | --- | --- | --- |
| `ritual-symbolism-africa` · Conducta ritual y simbolismo africano | Alcance modificado | [Simbolismo de la Edad de Piedra Media](es/religiones/afr-msa.md) | Se conservan evidencias y símbolo con un ámbito arqueológico más preciso. |
| `san-traditions` · Tradiciones san | Equivalencia | [Tradiciones san](es/religiones/san.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `khoisan-traditions` · Tradiciones khoisán | Cobertura parcial | [Tradiciones san](es/religiones/san.md) | El perfil san cubre parte del conjunto antiguo. La denominación agrupaba tradiciones de alcance desigual. |
| `nilotic-traditions` · Tradiciones nilóticas | Equivalencia | [Religiones nilóticas](es/religiones/nilo.md) | Equivalencia editorial por tradición y ámbito. |
| `bantu-traditions` · Tradiciones bantúes | Equivalencia | [Religiones bantúes](es/religiones/bantu.md) | Equivalencia editorial por tradición y ámbito. |
| `yoruba` · Religión yoruba | Equivalencia | [Religión yoruba](es/religiones/yoruba.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `akan` · Religión akan | Equivalencia | [Religión akan](es/religiones/akan.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `vodun-west-african` · Vodun de África occidental | Equivalencia | [Vodún de África occidental](es/religiones/vodun.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `serer` · Religión serer | Equivalencia | [Religión serer](es/religiones/serer.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `ancient-egyptian` · Religión del antiguo Egipto | Equivalencia | [Religión del antiguo Egipto](es/religiones/egipto.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `nubian-religion` · Religiones nubias y kushitas | Cobertura parcial | [Religiones cusitas](es/religiones/cusita.md) | La ficha cusita recoge parte del ámbito nubio y kushita. |
| `carthaginian` · Religión púnica y cartaginesa | Equivalencia | [Religión púnica](es/religiones/punica.md) | Equivalencia editorial por tradición y ámbito. |
| `coptic-orthodox` · Cristianismo copto | Equivalencia | [Iglesia copta](es/religiones/copta.md) | Equivalencia editorial por tradición y ámbito. |
| `ethiopian-orthodox` · Cristianismo ortodoxo etíope | Equivalencia | [Iglesia ortodoxa etíope Tewahedo](es/religiones/etiope.md) | Equivalencia editorial por tradición y ámbito. |
| `african-islam` · Islam africano | Cobertura parcial | [Islam](es/religiones/islam.md), [Muridiyya](es/religiones/muridiyya.md) | El catálogo tiene entidades regionales y órdenes, sin conservar el perfil continental como tal. |
| `mouraide` · Muridiyya | Equivalencia | [Muridiyya](es/religiones/muridiyya.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `african-diasporic` · Religiones de la diáspora africana | Desglose | [Candomblé](es/religiones/candomble.md), [Vudú haitiano](es/religiones/vudu.md), [Santería (Regla de Ocha)](es/religiones/santeria.md), [Umbanda](es/religiones/umbanda.md) | Secciones y tradiciones concretas de la diáspora. |
| `rastafari` · Rastafari | Equivalencia | [Rastafari](es/religiones/rastafari.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `zion-christian` · Zion Christian Church | Cobertura parcial | [Iglesias sionistas africanas](es/religiones/zion-cc.md) | La ficha moderna abarca el conjunto de iglesias sionistas africanas. La iglesia concreta del atlas antiguo queda comprendida en el bloque. |
| `kimbanguism` · Kimbanguismo | Equivalencia | [Kimbanguismo](es/religiones/kimbangu.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `ritual-symbolism-europe` · Ritual paleolítico europeo | Equivalencia | [Arte y rito del Paleolítico superior europeo](es/religiones/eur-paleo.md) | Equivalencia editorial por tradición y ámbito. |
| `neolithic-europe` · Complejos rituales neolíticos europeos | Equivalencia | [Megalitismo y Neolítico europeo](es/religiones/eur-neo.md) | Equivalencia editorial por tradición y ámbito. |
| `proto-indo-european` · Religión protoindoeuropea reconstruida | Equivalencia | [Religión protoindoeuropea](es/religiones/pie.md) | Equivalencia editorial por tradición y ámbito. |
| `minoan-religion` · Religión minoica | Equivalencia | [Religión minoica](es/religiones/minoica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `greek-religion` · Religión griega antigua | Equivalencia | [Religión griega antigua](es/religiones/griega.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `hellenistic-religion` · Religión helenística | Desglose | [Religión griega antigua](es/religiones/griega.md), [Misterios de Isis](es/religiones/isis.md) | El horizonte helenístico se reparte entre la religión griega y cultos concretos. |
| `roman-religion` · Religión romana | Equivalencia | [Religión romana antigua](es/religiones/romana.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `mystery-cults` · Cultos mistéricos grecorromanos | Desglose | [Misterios de Eleusis](es/religiones/eleusis.md), [Misterios dionisíacos](es/religiones/dionisismo.md), [Misterios de Mitra](es/religiones/mitraismo.md), [Misterios de Isis](es/religiones/isis.md) | El catálogo actual distingue cultos de iniciación concretos. |
| `celtic-religion` · Religiones celtas | Equivalencia | [Religión celta](es/religiones/celta.md) | Equivalencia editorial por tradición y ámbito. |
| `germanic-religion` · Religión germánica | Equivalencia | [Religión germánica](es/religiones/germanica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `norse-religion` · Religión nórdica | Equivalencia | [Religión nórdica](es/religiones/nordica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `slavic-religion` · Religión eslava | Equivalencia | [Religión eslava](es/religiones/eslava.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `baltic-religion` · Religión báltica | Equivalencia | [Religión báltica](es/religiones/baltica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `european-christianity` · Cristianización de Europa | Cobertura parcial | [Cristianismo](es/religiones/cristianismo.md), [Iglesia católica](es/religiones/catolica.md), [Iglesia ortodoxa](es/religiones/ortodoxa.md) | Proceso histórico recogido mediante distintas iglesias y estudios, con un alcance mayor que una filiación. |
| `catholicism` · Iglesia católica latina | Equivalencia | [Iglesia católica](es/religiones/catolica.md) | Equivalencia editorial por tradición y ámbito. |
| `eastern-orthodoxy` · Cristianismo ortodoxo oriental | Equivalencia | [Iglesia ortodoxa](es/religiones/ortodoxa.md) | Equivalencia editorial por tradición y ámbito. |
| `protestantism` · Protestantismo | Desglose | [Luteranismo](es/religiones/luteranismo.md), [Iglesias reformadas (calvinismo)](es/religiones/reformada.md), [Anabaptismo](es/religiones/anabaptismo.md), [Anglicanismo](es/religiones/anglicanismo.md) | El rótulo general dio paso a corrientes troncales. |
| `lutheranism` · Luteranismo | Equivalencia | [Luteranismo](es/religiones/luteranismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `reformed-christianity` · Cristianismo reformado | Equivalencia | [Iglesias reformadas (calvinismo)](es/religiones/reformada.md) | Equivalencia editorial por tradición y ámbito. |
| `anglicanism` · Anglicanismo | Equivalencia | [Anglicanismo](es/religiones/anglicanismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `anabaptism` · Anabaptismo | Equivalencia | [Anabaptismo](es/religiones/anabaptismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `methodism` · Metodismo | Equivalencia | [Metodismo](es/religiones/metodismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `wicca` · Wicca | Equivalencia | [Wicca](es/religiones/wicca.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `neopaganism` · Neopaganismos europeos | Desglose | [Wicca](es/religiones/wicca.md), [Ásatrú (paganismo germánico moderno)](es/religiones/asatru.md), [Reconstruccionismo celta](es/religiones/celta-reconstr.md), [Helenismo moderno](es/religiones/helenismo-neo.md), [Cultus deorum moderno](es/religiones/nova-roma.md) | Varias reconstrucciones y movimientos modernos tienen nodo propio. |
| `levantine-neolithic` · Complejos rituales del Levante neolítico | Equivalencia | [Natufiense y santuarios del Neolítico precerámico](es/religiones/natuf.md) | Equivalencia editorial por tradición y ámbito. |
| `anatolian-neolithic` · Complejos rituales de Anatolia | Equivalencia | [Neolítico de Anatolia](es/religiones/anat-neo.md) | Equivalencia editorial por tradición y ámbito. |
| `mesopotamian` · Religiones mesopotámicas | Desglose | [Religión sumeria](es/religiones/sumeria.md), [Religión acadia](es/religiones/acadia.md), [Religión babilónica](es/religiones/babilonica.md), [Religión asiria](es/religiones/asiria.md) | El perfil macroregional se desglosa en tradiciones. |
| `sumerian` · Religión sumeria | Equivalencia | [Religión sumeria](es/religiones/sumeria.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `akkadian` · Religión acadia | Equivalencia | [Religión acadia](es/religiones/acadia.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `babylonian` · Religión babilónica | Equivalencia | [Religión babilónica](es/religiones/babilonica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `assyrian` · Religión asiria | Equivalencia | [Religión asiria](es/religiones/asiria.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `canaanite` · Religiones cananeas | Equivalencia | [Religión cananea](es/religiones/cananea.md) | Equivalencia editorial por tradición y ámbito. |
| `ugaritic` · Religión ugarítica | Cobertura parcial | [Religión cananea](es/religiones/cananea.md) | La religión de Ugarit queda en el ámbito cananeo. Falta una entidad específica. |
| `phoenician` · Religión fenicia | Equivalencia | [Religión fenicia](es/religiones/fenicia.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `ancient-israelite` · Religión israelita antigua | Equivalencia | [Yahvismo israelita](es/religiones/yahvismo.md) | Equivalencia editorial por tradición y ámbito. |
| `judaism` · Judaísmo | Equivalencia | [Judaísmo del Segundo Templo](es/religiones/judaismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `second-temple-judaism` · Judaísmo del Segundo Templo | Equivalencia | [Judaísmo del Segundo Templo](es/religiones/judaismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `rabbinic-judaism` · Judaísmo rabínico | Equivalencia | [Judaísmo rabínico](es/religiones/rabinico.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `christianity` · Cristianismo | Equivalencia | [Cristianismo](es/religiones/cristianismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `gnostic-movements` · Movimientos gnósticos | Equivalencia | [Gnosticismo](es/religiones/gnosticismo.md) | Equivalencia editorial por tradición y ámbito. |
| `mandeaism` · Mandeísmo | Equivalencia | [Mandeísmo](es/religiones/mandeismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `islam` · Islam | Equivalencia | [Islam](es/religiones/islam.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `sunni-islam` · Islam suní | Equivalencia | [Islam suní](es/religiones/sunismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `shia-islam` · Islam chií | Equivalencia | [Islam chií](es/religiones/chiismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `ibadism` · Ibadismo | Equivalencia | [Ibadismo](es/religiones/ibadismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `sufism` · Sufismo | Equivalencia | [Sufismo](es/religiones/sufismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `druze` · Fe drusa | Equivalencia | [Fe drusa](es/religiones/drusos.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `babism` · Bábismo | Equivalencia | [Babismo](es/religiones/babismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `bahai` · Fe baháʼí | Equivalencia | [Fe bahá'í](es/religiones/bahai.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `zoroastrianism` · Zoroastrismo | Equivalencia | [Zoroastrismo](es/religiones/zoroastrismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `zurvanism` · Zurvanismo | Equivalencia | [Zurvanismo](es/religiones/zurvanismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `manichaeism` · Maniqueísmo | Equivalencia | [Maniqueísmo](es/religiones/maniqueismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `yazidism` · Yazidismo | Equivalencia | [Yazidismo](es/religiones/yazidismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `siberian-ritual` · Tradiciones paleosiberianas | Equivalencia | [Paleolítico superior de Eurasia septentrional](es/religiones/asn-paleo.md) | Equivalencia editorial por tradición y ámbito. |
| `uralic-religions` · Religiones urálicas | Equivalencia | [Religiones urálicas](es/religiones/uralica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `sami-religion` · Religión sami | Equivalencia | [Religión sami](es/religiones/sami.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `finnic-religion` · Religión finesa | Equivalencia | [Paganismo finés](es/religiones/finesa.md) | Equivalencia editorial por tradición y ámbito. |
| `mari-religion` · Religión tradicional mari | Equivalencia | [Religión tradicional mari](es/religiones/mari.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `mordvin-religion` · Religión tradicional mordvina | Cobertura parcial | [Religiones urálicas](es/religiones/uralica.md) | El tronco urálico es de ámbito más amplio. Falta una ficha mordvina propia. |
| `tengrism` · Tengrismo | Equivalencia | [Tengrismo](es/religiones/tengri.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `turkic-religion` · Religiones túrquicas antiguas | Cobertura parcial | [Tengrismo](es/religiones/tengri.md) | Las antiguas tradiciones túrquicas se solapan con el ámbito del tengrismo; son de alcance más amplio. |
| `mongolian-religion` · Religión tradicional mongola | Equivalencia | [Chamanismo mongol](es/religiones/mongol.md) | Equivalencia editorial por tradición y ámbito. |
| `burkhanism` · Burjanismo | Equivalencia | [Burjanismo](es/religiones/burjanismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `yellow-shamanism` · Chamanismo amarillo | Cobertura parcial | [Chamanismo mongol](es/religiones/mongol.md), [Budismo mongol](es/religiones/budismo-mongol.md) | Los ámbitos se conservan. La categoría del chamanismo amarillo carece de nodo propio. |
| `siberian-buddhism` · Budismo de Siberia y Mongolia | Cobertura parcial | [Budismo mongol](es/religiones/budismo-mongol.md) | La ficha moderna cubre parte del ámbito siberiano y mongol antiguo. |
| `south-asian-prehistory` · Complejos rituales del sur de Asia | Equivalencia | [Tradiciones prehistóricas del sur de Asia](es/religiones/sasia-pre.md) | Equivalencia editorial por tradición y ámbito. |
| `indus-religion` · Tradiciones del valle del Indo | Equivalencia | [Religión del valle del Indo](es/religiones/indo.md) | Equivalencia editorial por tradición y ámbito. |
| `vedic-religion` · Religión védica | Equivalencia | [Religión védica](es/religiones/vedica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `brahmanism` · Brahmanismo | Equivalencia | [Brahmanismo](es/religiones/brahmanismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `hinduism` · Hinduismo | Equivalencia | [Hinduismo clásico](es/religiones/hinduismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `vaishnavism` · Visnuismo | Equivalencia | [Vaishnavismo](es/religiones/visnuismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `shaivism` · Shivaísmo | Equivalencia | [Shaivismo](es/religiones/shivaismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `shaktism` · Shaktismo | Equivalencia | [Shaktismo](es/religiones/shaktismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `smartism` · Smartismo | Equivalencia | [Tradición smarta](es/religiones/smarta.md) | Equivalencia editorial por tradición y ámbito. |
| `vedanta` · Vedānta | Desglose | [Vedanta advaita](es/religiones/advaita.md), [Dvaita vedanta](es/religiones/dvaita.md), [Sri vaishnavismo](es/religiones/sri-vaishnavismo.md) | Se distinguen escuelas de filosofía y tradiciones relacionadas con su recepción. |
| `yoga-traditions` · Tradiciones del yoga | Alcance modificado | [Yoga clásico](es/religiones/yoga.md) | Existe el yoga clásico, de alcance más preciso. |
| `sramana` · Movimientos śramaṇa | Equivalencia | [Movimientos shramánicos](es/religiones/sramana.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `jainism` · Jainismo | Equivalencia | [Jainismo](es/religiones/jainismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `digambara` · Digambara | Equivalencia | [Jainismo digambara](es/religiones/digambara.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `svetambara` · Śvētāmbara | Equivalencia | [Jainismo shvetambara](es/religiones/svetambara.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `buddhism` · Budismo | Equivalencia | [Budismo](es/religiones/budismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `theravada` · Theravāda | Equivalencia | [Budismo theravada](es/religiones/theravada.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `mahayana` · Mahāyāna | Equivalencia | [Budismo mahayana](es/religiones/mahayana.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `vajrayana` · Vajrayāna | Equivalencia | [Budismo vajrayana](es/religiones/vajrayana.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `sikhism` · Sijismo | Equivalencia | [Sijismo](es/religiones/sijismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `sant-mat` · Sant Mat | Equivalencia | [Tradición sant](es/religiones/sant-mat.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `lingayatism` · Lingayatismo | Equivalencia | [Lingayatismo](es/religiones/lingayat.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `gaudiya-vaishnavism` · Visnuismo gauḍīya | Equivalencia | [Vaishnavismo gaudiya](es/religiones/gaudiya.md) | Equivalencia editorial por tradición y ámbito. |
| `east-asian-prehistory` · Rituales prehistóricos de Asia oriental | Equivalencia | [Ritos prehistóricos de Asia oriental](es/religiones/aso-paleo.md) | Equivalencia editorial por tradición y ámbito. |
| `shang-religion` · Religión de Shang | Equivalencia | [Religión Shang](es/religiones/shang.md) | Equivalencia editorial por tradición y ámbito. |
| `zhou-religion` · Religión ritual de Zhou | Equivalencia | [Religión Zhou](es/religiones/zhou.md) | Equivalencia editorial por tradición y ámbito. |
| `chinese-folk` · Religión tradicional china | Equivalencia | [Religión tradicional china](es/religiones/china-pop.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `confucianism` · Confucianismo | Equivalencia | [Confucianismo](es/religiones/confucianismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `neo-confucianism` · Neoconfucianismo | Equivalencia | [Neoconfucianismo](es/religiones/neoconfucianismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `taoism` · Taoísmo | Equivalencia | [Taoísmo](es/religiones/taoismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `celestial-masters` · Camino de los Maestros Celestiales | Equivalencia | [Camino de los Maestros Celestiales](es/religiones/maestros-cel.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `quanzhen` · Escuela Quanzhen | Equivalencia | [Escuela Quanzhen](es/religiones/quanzhen.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `chinese-buddhism` · Budismo chino | Equivalencia | [Budismo chino](es/religiones/budismo-chino.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `chan-buddhism` · Budismo Chan | Equivalencia | [Budismo chan](es/religiones/chan.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `pure-land` · Budismo de la Tierra Pura | Equivalencia | [Budismo de la Tierra Pura](es/religiones/tierra-pura.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `tibetan-buddhism` · Budismo tibetano | Equivalencia | [Budismo tibetano](es/religiones/tibetano.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `bon` · Bön | Equivalencia | [Bon](es/religiones/bon.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `korean-shamanism` · Muismo coreano | Equivalencia | [Muismo coreano](es/religiones/muismo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `korean-buddhism` · Budismo coreano | Alcance modificado | [Budismo coreano (seon)](es/religiones/seon.md) | El seon representa una parte principal del budismo coreano, que incluía otros linajes. |
| `shinto` · Sintoísmo | Equivalencia | [Sintoísmo](es/religiones/shinto.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `japanese-buddhism` · Budismo japonés | Desglose | [Zen](es/religiones/zen.md), [Jōdo-shū y Jōdo Shinshū](es/religiones/jodo.md), [Shingon](es/religiones/shingon.md), [Budismo nichiren](es/religiones/nichiren.md) | El budismo japonés está desglosado por escuelas. |
| `zen` · Zen | Equivalencia | [Zen](es/religiones/zen.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `nichiren` · Budismo Nichiren | Equivalencia | [Budismo nichiren](es/religiones/nichiren.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `se-asian-prehistory` · Tradiciones prehistóricas del Sudeste Asiático | Alcance modificado | [Arte rupestre de Sondalandia](es/religiones/sea-paleo.md) | El arte rupestre de Sondalandia tiene un alcance geográfico y documental más preciso. |
| `austroasiatic-religions` · Religiones austroasiáticas | Equivalencia | [Religiones austroasiáticas](es/religiones/austroasiatica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `austronesian-religions` · Religiones austronesias | Equivalencia | [Religiones austronesias](es/religiones/austronesia.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `vietnamese-folk` · Religión tradicional vietnamita | Cobertura parcial | [Religiones austroasiáticas](es/religiones/austroasiatica.md) | El catálogo recoge el marco austroasiático y cultos vietnamitas concretos. |
| `khmer-religion` · Religión jemer prebudista | Cobertura parcial | [Religiones austroasiáticas](es/religiones/austroasiatica.md), [Hinduismo del Sudeste Asiático](es/religiones/hindu-sea.md) | Se conserva el marco regional. Falta una ficha específica para el alcance prebudista del nodo antiguo. |
| `se-asian-hinduism` · Hinduismo del Sudeste Asiático | Equivalencia | [Hinduismo del Sudeste Asiático](es/religiones/hindu-sea.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `se-asian-theravada` · Theravāda del Sudeste Asiático | Equivalencia | [Theravada del Sudeste Asiático](es/religiones/theravada-sea.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `burmese-buddhism` · Budismo birmano | Cobertura parcial | [Theravada del Sudeste Asiático](es/religiones/theravada-sea.md) | Birmania figura dentro del ámbito regional del Theravada. |
| `thai-buddhism` · Budismo tailandés | Cobertura parcial | [Theravada del Sudeste Asiático](es/religiones/theravada-sea.md) | Tailandia figura dentro del ámbito regional del Theravada. |
| `indonesian-islam` · Islam de Indonesia | Alcance modificado | [Islam del archipiélago malayo](es/religiones/islam-nusantara.md) | Reaparece con un ámbito insular más amplio. |
| `abangan` · Abangan | Recuperada | [Abangan](es/religiones/abangan.md) | Recuperada en 1.7.85. La fecha y el alcance se ajustan a la investigación histórica. |
| `balinese-hinduism` · Hinduismo balinés | Equivalencia | [Hinduismo balinés](es/religiones/bali.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `cao-dai` · Caodaísmo | Equivalencia | [Caodaísmo](es/religiones/caodai.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `hoa-hao` · Hòa Hảo | Equivalencia | [Hòa Hảo](es/religiones/hoa-hao.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `sahul-ritual` · Tradiciones rituales de Sahul | Cobertura parcial | [El Sueño (religiones aborígenes australianas)](es/religiones/aborigen.md), [Religiones papúes](es/religiones/papua.md) | El ámbito arqueológico antiguo cruzaba regiones que hoy tienen fichas separadas. |
| `aboriginal-australian` · Religiones aborígenes australianas | Equivalencia | [El Sueño (religiones aborígenes australianas)](es/religiones/aborigen.md) | Equivalencia editorial por tradición y ámbito. |
| `papuan-religions` · Religiones papúes | Equivalencia | [Religiones papúes](es/religiones/papua.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `melanesian-religions` · Religiones melanesias | Equivalencia | [Religiones melanesias](es/religiones/melanesia.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `arnhem-land` · Tradiciones de la Tierra de Arnhem | Cobertura parcial | [El Sueño (religiones aborígenes australianas)](es/religiones/aborigen.md) | Hay cobertura general australiana. Falta una ficha independiente de Arnhem. |
| `rainbow-serpent` · Complejos de la Serpiente Arcoíris | Equivalencia | [Culto de la Serpiente Arcoíris](es/religiones/serpiente.md) | Equivalencia editorial por tradición y ámbito. |
| `cargo-cults` · Cultos cargo | Equivalencia | [Cultos cargo](es/religiones/cargo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `john-frum` · Movimiento John Frum | Equivalencia | [Movimiento John Frum](es/religiones/john-frum.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `lapita-religion` · Tradiciones Lapita | Equivalencia | [Tradición lapita](es/religiones/lapita.md) | Equivalencia editorial por tradición y ámbito. |
| `polynesian-religions` · Religiones polinesias | Equivalencia | [Religiones polinesias](es/religiones/polinesia.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `micronesian-religions` · Religiones micronesias | Equivalencia | [Religiones micronesias](es/religiones/micronesia.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `hawaiian-religion` · Religión hawaiana | Equivalencia | [Religión hawaiana](es/religiones/hawai.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `maori-religion` · Religión maorí | Equivalencia | [Religión maorí](es/religiones/maori.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `samoan-religion` · Religión tradicional samoana | Cobertura parcial | [Religiones polinesias](es/religiones/polinesia.md) | Samoa queda dentro del conjunto. Falta una ficha separada. |
| `tongan-religion` · Religión tradicional tongana | Cobertura parcial | [Religiones polinesias](es/religiones/polinesia.md) | Tonga queda dentro del conjunto. Falta una ficha separada. |
| `rapa-nui-religion` · Religión rapanui | Equivalencia | [Religión rapanui](es/religiones/rapanui.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `ringatu` · Ringatū | Equivalencia | [Ringatū](es/religiones/ringatu.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `beringian-ritual` · Tradiciones de los primeros poblamientos americanos | Cobertura parcial | [Tradiciones paleoindias](es/religiones/paleoindios.md), [Tradiciones arcaicas de Norteamérica](es/religiones/arcaico-nam.md) | La evidencia y cronología del nodo antiguo atraviesan categorías actuales, sin equivalencia única. |
| `native-north-american` · Tradiciones indígenas norteamericanas | Desglose | [Tradiciones de la costa noroeste](es/religiones/costa-nw.md), [Religiones pueblo](es/religiones/pueblo.md), [Religiones de las Grandes Llanuras](es/religiones/llanuras.md), [Religión haudenosaunee (iroquesa)](es/religiones/haudenosaunee.md) | El rótulo continental se desglosó por áreas y pueblos. |
| `inuit-religion` · Religión inuit | Equivalencia | [Religión inuit](es/religiones/inuit.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `dene-religions` · Tradiciones dené | Cobertura parcial | [Religión diné (navajo)](es/religiones/navajo.md) | El pueblo diné es una parte de un conjunto dené de alcance mayor. |
| `northwest-coast` · Tradiciones de la costa noroeste | Equivalencia | [Tradiciones de la costa noroeste](es/religiones/costa-nw.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `plains-religions` · Tradiciones de las Grandes Llanuras | Equivalencia | [Religiones de las Grandes Llanuras](es/religiones/llanuras.md) | Equivalencia editorial por tradición y ámbito. |
| `iroquois-religion` · Religión haudenosaunee | Equivalencia | [Religión haudenosaunee (iroquesa)](es/religiones/haudenosaunee.md) | Equivalencia editorial por tradición y ámbito. |
| `cherokee-religion` · Religión cherokee | Equivalencia | [Religión cherokee](es/religiones/cherokee.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `pueblo-religions` · Religiones pueblo | Equivalencia | [Religiones pueblo](es/religiones/pueblo.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `navajo-religion` · Religión diné | Equivalencia | [Religión diné (navajo)](es/religiones/navajo.md) | Equivalencia editorial por tradición y ámbito. |
| `midewiwin` · Midewiwin | Equivalencia | [Midewiwin](es/religiones/midewiwin.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `peyote-religion` · Religión del peyote | Cobertura parcial | [Iglesia Nativa Americana](es/religiones/peyote.md), [Religión wixárika (huichol)](es/religiones/wixarika.md) | La Iglesia Nativa Americana y otros usos rituales del peyote se describen con ámbitos distintos. |
| `native-american-church` · Native American Church | Equivalencia | [Iglesia Nativa Americana](es/religiones/peyote.md) | Equivalencia editorial por tradición y ámbito. |
| `ghost-dance` · Danza de los Espíritus | Equivalencia | [Danza de los Espíritus](es/religiones/danza-espiritus.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `mesoamerican-prehistory` · Complejos rituales mesoamericanos tempranos | Equivalencia | [Tradiciones arcaicas de Mesoamérica](es/religiones/arcaico-mes.md) | Equivalencia editorial por tradición y ámbito. |
| `olmec-religion` · Religión olmeca | Equivalencia | [Religión olmeca](es/religiones/olmeca.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `zapotec-religion` · Religión zapoteca | Equivalencia | [Religión zapoteca](es/religiones/zapoteca.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `teotihuacan-religion` · Religión de Teotihuacan | Equivalencia | [Religión de Teotihuacan](es/religiones/teotihuacan.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `maya` · Religión maya | Equivalencia | [Religión maya](es/religiones/maya.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `toltec-religion` · Religión tolteca | Equivalencia | [Religión tolteca](es/religiones/tolteca.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `mixtec-religion` · Religión mixteca | Equivalencia | [Religión mixteca](es/religiones/mixteca.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `aztec` · Religión mexica | Equivalencia | [Religión mexica](es/religiones/mexica.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `mayan-syncretism` · Religión maya-cristiana | Cobertura parcial | [Catolicismo indígena mesoamericano](es/religiones/maya-catolica.md), [Religión maya](es/religiones/maya.md) | El nodo de catolicismo indígena es mesoamericano; no distingue de forma independiente todos los procesos mayas. |
| `mexican-folk-catholicism` · Catolicismo popular mexicano | Alcance modificado | [Catolicismo indígena mesoamericano](es/religiones/maya-catolica.md) | El nodo actual representa un ámbito indígena mesoamericano, que se cruza con el mexicano. |
| `south-american-prehistory` · Tradiciones de los primeros poblamientos sudamericanos | Cobertura parcial | [Tradiciones arcaicas andinas](es/religiones/arcaico-and.md), [Chamanismo amazónico](es/religiones/amazonia.md) | No hay un nodo único con el mismo alcance continental y cronológico. |
| `andean-religions` · Religiones andinas | Desglose | [Tradiciones arcaicas andinas](es/religiones/arcaico-and.md), [Religión de Caral](es/religiones/caral.md), [Culto de Chavín](es/religiones/chavin.md), [Religión de Tiwanaku y Wari](es/religiones/tiwanaku.md), [Religión inca](es/religiones/inca.md), [Religión andina contemporánea](es/religiones/andina.md) | Las entradas se distinguen por cultura y periodo. |
| `caral-religion` · Complejo ritual de Caral | Equivalencia | [Religión de Caral](es/religiones/caral.md) | Equivalencia editorial por tradición y ámbito. |
| `chavin-religion` · Religión Chavín | Equivalencia | [Culto de Chavín](es/religiones/chavin.md) | Equivalencia editorial por tradición y ámbito. |
| `moche-religion` · Religión moche | Equivalencia | [Religión moche](es/religiones/moche.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `tiwanaku-religion` · Religión de Tiwanaku | Alcance modificado | [Religión de Tiwanaku y Wari](es/religiones/tiwanaku.md) | La ficha actual reúne Tiwanaku y Wari. |
| `inca` · Religión inca | Equivalencia | [Religión inca](es/religiones/inca.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `amazonian-religions` · Religiones amazónicas | Alcance modificado | [Chamanismo amazónico](es/religiones/amazonia.md) | El nombre actual enfatiza las tradiciones chamánicas. |
| `tupi-guarani` · Religiones tupí-guaraníes | Equivalencia | [Religión tupí-guaraní](es/religiones/tupi-guarani.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `mapuche-religion` · Religión mapuche | Equivalencia | [Religión mapuche](es/religiones/mapuche.md) | Coincidencia por nombre, alias o identificador normalizado. |
| `andean-catholicism` · Catolicismo andino | Cobertura parcial | [Religión andina contemporánea](es/religiones/andina.md), [Iglesia católica](es/religiones/catolica.md) | Los nodos recogen partes del ámbito. Falta un nodo específico de catolicismo andino. |
| `candomble` · Candomblé | Equivalencia | [Candomblé](es/religiones/candomble.md) | Coincidencia por nombre, alias o identificador normalizado. |


## Correspondencia de las 179 filiaciones anteriores

| Origen anterior | Destino anterior | Cotejo con la 1.7.84 |
| --- | --- | --- |
| `ritual-symbolism-africa` | `san-traditions` | Conexión directa |
| `ritual-symbolism-africa` | `khoisan-traditions` | Conexión directa |
| `ritual-symbolism-africa` | `nilotic-traditions` | Conexión directa |
| `ritual-symbolism-africa` | `bantu-traditions` | Conexión por rama intermedia |
| `bantu-traditions` | `yoruba` | Sin conexión directa o por filiación |
| `bantu-traditions` | `akan` | Sin conexión directa o por filiación |
| `bantu-traditions` | `vodun-west-african` | Sin conexión directa o por filiación |
| `nilotic-traditions` | `serer` | Sin conexión directa o por filiación |
| `nilotic-traditions` | `ancient-egyptian` | Sin conexión directa o por filiación |
| `nilotic-traditions` | `nubian-religion` | Sin conexión directa o por filiación |
| `christianity` | `coptic-orthodox` | Conexión por rama intermedia |
| `christianity` | `ethiopian-orthodox` | Conexión directa |
| `islam` | `african-islam` | Reunidas en una ficha |
| `sufism` | `mouraide` | Conexión directa |
| `vodun-west-african` | `african-diasporic` | Conexión directa |
| `african-diasporic` | `rastafari` | Sin conexión directa o por filiación |
| `christianity` | `zion-christian` | Conexión directa |
| `christianity` | `kimbanguism` | Conexión por rama intermedia |
| `ritual-symbolism-europe` | `neolithic-europe` | Conexión directa |
| `neolithic-europe` | `minoan-religion` | Conexión directa |
| `proto-indo-european` | `greek-religion` | Conexión por rama intermedia |
| `greek-religion` | `hellenistic-religion` | Conexión directa |
| `proto-indo-european` | `roman-religion` | Conexión directa |
| `greek-religion` | `mystery-cults` | Conexión directa |
| `proto-indo-european` | `celtic-religion` | Conexión directa |
| `proto-indo-european` | `germanic-religion` | Conexión directa |
| `germanic-religion` | `norse-religion` | Conexión directa |
| `proto-indo-european` | `slavic-religion` | Conexión directa |
| `proto-indo-european` | `baltic-religion` | Conexión directa |
| `christianity` | `european-christianity` | Conexión directa |
| `christianity` | `catholicism` | Conexión directa |
| `christianity` | `eastern-orthodoxy` | Conexión directa |
| `catholicism` | `protestantism` | Conexión directa |
| `protestantism` | `lutheranism` | Reunidas en una ficha |
| `protestantism` | `reformed-christianity` | Reunidas en una ficha |
| `protestantism` | `anglicanism` | Conexión directa |
| `protestantism` | `anabaptism` | Reunidas en una ficha |
| `anglicanism` | `methodism` | Conexión directa |
| `neopaganism` | `wicca` | Reunidas en una ficha |
| `proto-indo-european` | `neopaganism` | Conexión por rama intermedia |
| `levantine-neolithic` | `mesopotamian` | Conexión por rama intermedia |
| `mesopotamian` | `sumerian` | Reunidas en una ficha |
| `mesopotamian` | `akkadian` | Conexión directa |
| `akkadian` | `babylonian` | Conexión directa |
| `akkadian` | `assyrian` | Conexión directa |
| `levantine-neolithic` | `canaanite` | Conexión directa |
| `canaanite` | `ugaritic` | Reunidas en una ficha |
| `canaanite` | `phoenician` | Conexión directa |
| `canaanite` | `ancient-israelite` | Conexión directa |
| `ancient-israelite` | `judaism` | Conexión directa |
| `judaism` | `second-temple-judaism` | Reunidas en una ficha |
| `second-temple-judaism` | `rabbinic-judaism` | Conexión por rama intermedia |
| `second-temple-judaism` | `christianity` | Conexión directa |
| `second-temple-judaism` | `gnostic-movements` | Conexión directa |
| `gnostic-movements` | `mandeaism` | Conexión directa |
| `christianity` | `islam` | Conexión directa |
| `islam` | `sunni-islam` | Conexión directa |
| `islam` | `shia-islam` | Conexión directa |
| `islam` | `ibadism` | Conexión por rama intermedia |
| `islam` | `sufism` | Conexión por rama intermedia |
| `shia-islam` | `druze` | Conexión por rama intermedia |
| `shia-islam` | `babism` | Conexión por rama intermedia |
| `babism` | `bahai` | Conexión directa |
| `zoroastrianism` | `zurvanism` | Conexión directa |
| `zoroastrianism` | `manichaeism` | Conexión directa |
| `siberian-ritual` | `uralic-religions` | Conexión por rama intermedia |
| `uralic-religions` | `sami-religion` | Conexión directa |
| `uralic-religions` | `finnic-religion` | Conexión directa |
| `uralic-religions` | `mari-religion` | Conexión directa |
| `uralic-religions` | `mordvin-religion` | Reunidas en una ficha |
| `siberian-ritual` | `tengrism` | Conexión por rama intermedia |
| `tengrism` | `turkic-religion` | Reunidas en una ficha |
| `tengrism` | `mongolian-religion` | Conexión directa |
| `tengrism` | `burkhanism` | Conexión directa |
| `mongolian-religion` | `yellow-shamanism` | Reunidas en una ficha |
| `tibetan-buddhism` | `siberian-buddhism` | Conexión por rama intermedia |
| `south-asian-prehistory` | `indus-religion` | Conexión directa |
| `vedic-religion` | `brahmanism` | Conexión directa |
| `brahmanism` | `hinduism` | Conexión directa |
| `hinduism` | `vaishnavism` | Conexión directa |
| `hinduism` | `shaivism` | Conexión directa |
| `hinduism` | `shaktism` | Conexión directa |
| `hinduism` | `smartism` | Conexión por rama intermedia |
| `brahmanism` | `vedanta` | Conexión por rama intermedia |
| `brahmanism` | `yoga-traditions` | Conexión por rama intermedia |
| `vedic-religion` | `sramana` | Sin conexión directa o por filiación |
| `sramana` | `jainism` | Conexión directa |
| `jainism` | `digambara` | Conexión directa |
| `jainism` | `svetambara` | Conexión directa |
| `sramana` | `buddhism` | Conexión directa |
| `buddhism` | `theravada` | Conexión directa |
| `buddhism` | `mahayana` | Conexión directa |
| `mahayana` | `vajrayana` | Conexión directa |
| `hinduism` | `sikhism` | Conexión por rama intermedia |
| `hinduism` | `sant-mat` | Conexión por rama intermedia |
| `shaivism` | `lingayatism` | Conexión directa |
| `vaishnavism` | `gaudiya-vaishnavism` | Conexión por rama intermedia |
| `east-asian-prehistory` | `shang-religion` | Conexión por rama intermedia |
| `shang-religion` | `zhou-religion` | Conexión directa |
| `shang-religion` | `chinese-folk` | Conexión por rama intermedia |
| `zhou-religion` | `confucianism` | Conexión directa |
| `confucianism` | `neo-confucianism` | Conexión directa |
| `zhou-religion` | `taoism` | Conexión directa |
| `taoism` | `celestial-masters` | Conexión directa |
| `taoism` | `quanzhen` | Conexión directa |
| `mahayana` | `chinese-buddhism` | Conexión directa |
| `chinese-buddhism` | `chan-buddhism` | Conexión directa |
| `chinese-buddhism` | `pure-land` | Conexión directa |
| `vajrayana` | `tibetan-buddhism` | Conexión directa |
| `east-asian-prehistory` | `korean-shamanism` | Sin conexión directa o por filiación |
| `chinese-buddhism` | `korean-buddhism` | Conexión por rama intermedia |
| `east-asian-prehistory` | `shinto` | Conexión por rama intermedia |
| `chinese-buddhism` | `japanese-buddhism` | Conexión por rama intermedia |
| `chan-buddhism` | `zen` | Conexión directa |
| `japanese-buddhism` | `nichiren` | Reunidas en una ficha |
| `se-asian-prehistory` | `austroasiatic-religions` | Conexión directa |
| `se-asian-prehistory` | `austronesian-religions` | Conexión directa |
| `austroasiatic-religions` | `vietnamese-folk` | Reunidas en una ficha |
| `austroasiatic-religions` | `khmer-religion` | Reunidas en una ficha |
| `hinduism` | `se-asian-hinduism` | Conexión directa |
| `theravada` | `se-asian-theravada` | Conexión directa |
| `theravada` | `burmese-buddhism` | Conexión directa |
| `theravada` | `thai-buddhism` | Conexión directa |
| `islam` | `indonesian-islam` | Conexión por rama intermedia |
| `indonesian-islam` | `abangan` | Sin conexión directa o por filiación |
| `se-asian-hinduism` | `balinese-hinduism` | Conexión directa |
| `vietnamese-folk` | `cao-dai` | Conexión por rama intermedia |
| `vietnamese-folk` | `hoa-hao` | Sin conexión directa o por filiación |
| `sahul-ritual` | `aboriginal-australian` | Reunidas en una ficha |
| `sahul-ritual` | `papuan-religions` | Reunidas en una ficha |
| `austronesian-religions` | `melanesian-religions` | Conexión por rama intermedia |
| `aboriginal-australian` | `arnhem-land` | Reunidas en una ficha |
| `aboriginal-australian` | `rainbow-serpent` | Conexión directa |
| `melanesian-religions` | `cargo-cults` | Conexión directa |
| `cargo-cults` | `john-frum` | Conexión directa |
| `austronesian-religions` | `lapita-religion` | Conexión directa |
| `lapita-religion` | `polynesian-religions` | Conexión directa |
| `lapita-religion` | `micronesian-religions` | Sin conexión directa o por filiación |
| `polynesian-religions` | `hawaiian-religion` | Conexión directa |
| `polynesian-religions` | `maori-religion` | Conexión directa |
| `polynesian-religions` | `samoan-religion` | Reunidas en una ficha |
| `polynesian-religions` | `tongan-religion` | Reunidas en una ficha |
| `polynesian-religions` | `rapa-nui-religion` | Conexión directa |
| `maori-religion` | `ringatu` | Conexión directa |
| `beringian-ritual` | `native-north-american` | Conexión directa |
| `native-north-american` | `inuit-religion` | Sin conexión directa o por filiación |
| `native-north-american` | `dene-religions` | Conexión directa |
| `native-north-american` | `northwest-coast` | Reunidas en una ficha |
| `native-north-american` | `plains-religions` | Reunidas en una ficha |
| `native-north-american` | `iroquois-religion` | Reunidas en una ficha |
| `native-north-american` | `cherokee-religion` | Sin conexión directa o por filiación |
| `native-north-american` | `pueblo-religions` | Reunidas en una ficha |
| `dene-religions` | `navajo-religion` | Reunidas en una ficha |
| `native-north-american` | `midewiwin` | Sin conexión directa o por filiación |
| `native-north-american` | `peyote-religion` | Conexión directa |
| `peyote-religion` | `native-american-church` | Conexión directa |
| `native-north-american` | `ghost-dance` | Conexión directa |
| `beringian-ritual` | `mesoamerican-prehistory` | Conexión directa |
| `mesoamerican-prehistory` | `olmec-religion` | Conexión directa |
| `mesoamerican-prehistory` | `zapotec-religion` | Conexión por rama intermedia |
| `mesoamerican-prehistory` | `teotihuacan-religion` | Conexión por rama intermedia |
| `mesoamerican-prehistory` | `maya` | Conexión por rama intermedia |
| `teotihuacan-religion` | `toltec-religion` | Conexión directa |
| `mesoamerican-prehistory` | `mixtec-religion` | Conexión por rama intermedia |
| `toltec-religion` | `aztec` | Conexión directa |
| `maya` | `mayan-syncretism` | Conexión directa |
| `catholicism` | `mexican-folk-catholicism` | Conexión directa |
| `beringian-ritual` | `south-american-prehistory` | Conexión directa |
| `south-american-prehistory` | `andean-religions` | Conexión directa |
| `andean-religions` | `caral-religion` | Conexión directa |
| `andean-religions` | `chavin-religion` | Conexión directa |
| `andean-religions` | `moche-religion` | Conexión directa |
| `andean-religions` | `tiwanaku-religion` | Conexión directa |
| `andean-religions` | `inca` | Conexión directa |
| `south-american-prehistory` | `amazonian-religions` | Reunidas en una ficha |
| `amazonian-religions` | `tupi-guarani` | Conexión directa |
| `south-american-prehistory` | `mapuche-religion` | Conexión directa |
| `andean-religions` | `andean-catholicism` | Conexión directa |
| `african-diasporic` | `candomble` | Reunidas en una ficha |
