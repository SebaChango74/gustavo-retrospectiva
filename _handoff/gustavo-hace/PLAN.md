# GUSTAVO HACE!!! ¿Vos qué harías ahora? — notas para construir

Construcción: lunes 4 y martes 5 de enero de 2027. Nada de esto está publicado.

- **Demo base:** está completa en el pedido original del chat del proyecto (bloque
  HTML, termina en FIN GESELL). Primer paso del lunes: guardarla acá como
  `demo-original.html` y partir de ella. Cambiar HIZO por HACE en todos lados.
- **Ruta:** `/gustavohace/` (carpeta en la raíz; la sirve `express.static`).
  `noindex`, sin enlaces desde la portada. No tocar `index.html` ni `apulso/`.
- **CSP:** `script-src 'self'`. El `<script>` y los `onclick` en línea de la demo
  NO corren en el sitio: pasar a `juego.js` y a eventos delegados con `data-`.
- **iPhone:** Safari 15 no tiene `ctx.roundRect`; agregar respaldo.
- **Tipografías:** ya están en `gustavohace/fuentes/` con sus licencias OFL.
- **Obras:** `obras.json` (51 lugares, 74 momentos, 2015 a 2026). `paseo`/`avenida` ubican el dibujo.
  Fases: inicio, avance, terminada, inauguracion. Los textos completos salen de
  `yearsData` en `index.html`; generar los datos con un script que rechace todo
  capítulo posterior al `renderAll(N)` vigente (hoy `renderAll(13)`, 2014 a 2026).
- **Geografía:** avenidas paralelas al mar (1 en la costa, Boulevard cerca de la
  14, Circunvalación más al oeste, Monte Rincón cerca de la 30). Paseos del 100
  hacia el sur. Muelle al sur del 126 (según la nota 7181, la rambla va del 124 al Muelle). Las obras en 139/140 quedan muy
  juntas: separar los pines y unirlos con una línea a su lugar.
- **Propuestas:** siempre en verde, con halo punteado y rótulo «Tu propuesta».
- **Relevo por WhatsApp:** partida en el `#` de la dirección, sin servidor.
  Apagado hasta que la persona apruebe difundir la dirección.
- **Pruebas:** en este entorno hay Chromium con tamaños de teléfono; un iPhone y
  un Android reales los tiene que probar una persona.
- **Sendero:** `sendero-2020/` tiene las 6 fotos de la nota municipal 38470, sin
  epígrafes. La 5 y la 6 muestran un sendero en el bosque, pero la nota no dice si
  es el de Las Gaviotas – Mar Azul o el circuito de 800 m de Mar de las Pampas.
  No usarlas como foto del lugar hasta que la persona lo confirme.
- **Publicar:** la persona aprobó el 29/12/2026 subir la prueba a la web en vivo,
  en `/gustavohace/` y sin enlace en portada, una vez probada.
- **Archivo municipal:** `notas-municipales.tsv` lista las notas de gesell.gob.ar
  (fecha, id, título sin acentos), del 10/12/2014 al 29/12/2026. Una nota se abre
  con `https://www.gesell.gob.ar/novedad/<id>/x.html`. Sirve para los próximos capítulos.
- **Fotos nuevas:** `fotos/`, bajadas de las notas que cita `obras.json`. Al construir,
  copiar las que se usen a `gustavohace/` (la carpeta `_handoff` no se sirve).
- **No ubicar en el mapa** la Casa Abierta ni la Casa de Abrigo (personas protegidas).

## Cambio de alcance (la persona, 31/12/2026)

«No puede ser una porquería», «que pueda construirse como un juego MuniSim», «no debe ser
tonto: cosas políticas, presupuesto bajo por no contar con aprobación del Concejo, cero
financiación en obras nacionales; divertirse pero entender que no es fácil manejar un
presupuesto chico». Plan completo: https://claude.ai/artifact/JYbrcdrWVNbj8xS2CgHf2j

- **La demo queda como base de recorrido y textos, no de imagen.** Nivel visual: el teaser
  (`/mnt/project-files/teaser/`, `fuente/scene.js`). Ese teaser se dibujó cuadro por cuadro;
  en el juego hace falta WebGL en tiempo real con instancias (pinos, casas) y calidad adaptable.
- **Mapa real:** `mapa.json` (metros, x al este, y al sur), hecho por `osm_bajar.py` y
  `osm_mapa.py`. Obliga a mostrar «© colaboradores de OpenStreetMap» en el juego. OSM trae
  pocos edificios (647): completar las manzanas con casas generadas. El Faro Querandí queda
  fuera del recorte (más al sur): agregarlo como lugar lejano.
- **Obras:** `xy` y `xy_origen` ya están puestos donde se pudo. Las que no lo tienen son redes
  o lugares sin dirección. Se suman con `sumar_2022_2026.py` y después `osm_mapa.py`.
  Fases nuevas: licitacion, convenio, paralizada.
- **Reglas:** 8 trimestres. Gastos fijos primero; costos que suben con presupuesto congelado
  hasta aprobar uno; Concejo sin mayoría propia; Nación siempre 0; Provincia con espera y
  convenio votado; temporada alta y baja; obras por etapas que pueden quedar paradas;
  mantenimiento. Motor de reglas separado del dibujo, con azar por semilla, para simular
  miles de partidas en Node y ajustar: azar pierde, ninguna receta fija domina.
- **Real / simulación:** todo dato real con año y fuente; montos, votos y bloques de la partida,
  ficticios y sin nombres propios. Fuentes del presupuesto: notas 52417, 52491, 51598, 51686.
- **No marcar** las viviendas de policías (2024-6), además de Casa Abierta y Casa de Abrigo.
- **Segunda etapa:** mandato largo, elecciones, varios teléfonos.
- **12 años (la persona, 31/12/2026):** la gestión de Gustavo va de 2014 a 2026 y tiene que
  verse. El juego abre con el mapa sumando obras año por año; la partida arranca en 2027 y sus
  ocho trimestres son imaginarios. Los «48 meses» son de MuniSim: no usarlos en el nuestro.
