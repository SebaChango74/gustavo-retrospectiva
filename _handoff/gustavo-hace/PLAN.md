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
- **Obras:** `obras.json` (23 lugares, 33 momentos). `paseo`/`avenida` ubican el dibujo.
  Fases: inicio, avance, terminada, inauguracion. Los textos completos salen de
  `yearsData` en `index.html`; generar los datos con un script que rechace todo
  capítulo posterior al `renderAll(N)` vigente (hoy 2014 a 2021).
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
