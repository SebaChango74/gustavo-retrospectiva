import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { analizarBloques, analizarLinea } from "../../src/markdown.ts";

/** Versión compacta para comparar: <b>, <i> y <a href>. */
const ver = (tramos) =>
  tramos
    .map((t) =>
      t.tipo === "texto"
        ? t.texto
        : t.tipo === "enlace"
          ? `<a ${t.href}>${ver(t.hijos)}</a>`
          : `<${t.tipo[0]}>${ver(t.hijos)}</${t.tipo[0]}>`,
    )
    .join("");
const linea = (texto) => ver(analizarLinea(texto));

test("markdown: negritas, cursivas y enlaces, también combinados", () => {
  assert.equal(linea("**a** y *b* y __c__ y _d_"), "<n>a</n> y <c>b</c> y <n>c</n> y <c>d</c>");
  assert.equal(linea("***x***"), "<n><c>x</c></n>");
  assert.equal(linea("**a *b* c**"), "<n>a <c>b</c> c</n>");
  assert.equal(linea("**a *b***"), "<n>a <c>b</c></n>");
  assert.equal(linea("*a **b***"), "<c>a <n>b</n></c>");
  assert.equal(linea("**ver [esto](https://a.com/x_y_z)**"), "<n>ver <a https://a.com/x_y_z>esto</a></n>");
  assert.equal(linea("[**fuerte**](https://a.com)"), "<a https://a.com><n>fuerte</n></a>");
  assert.equal(linea("[w](https://es.wikipedia.org/wiki/A_(b)), fin"), "<a https://es.wikipedia.org/wiki/A_(b)>w</a>, fin");
  assert.equal(linea('[t](https://a.com "título")'), "<a https://a.com>t</a>");
  assert.equal(linea("**https://a.com**"), "<n><a https://a.com>https://a.com</a></n>");
  assert.equal(linea("\\*literal\\*"), "*literal*");
});

test("markdown: el texto de notas anteriores queda igual", () => {
  for (const t of [
    "Entrada: $500 * 2 personas * 3 días",
    "5*3*2 y archivo_con_guiones_bajos",
    "Bono contribución (*) consultar",
    "**sin cerrar",
    "#VillaGesell es de todos",
    "<b>hola</b> & <script>alert(1)</script>",
  ]) {
    assert.equal(linea(t), t);
    assert.deepEqual(analizarBloques(t), [{ tipo: "parrafo", lineas: [t] }]);
  }
  // Cada renglón sigue siendo un párrafo; las URL peladas siguen andando.
  assert.equal(analizarBloques("uno\ndos\n\ntres").length, 3);
  assert.equal(linea("Mirá www.a.com."), "Mirá <a https://www.a.com>www.a.com</a>.");
});

test("markdown: ningún esquema peligroso se vuelve enlace", () => {
  for (const t of ["[x](javascript:alert(1))", "[x](data:text/html,hola)", "[x](/relativo)"]) {
    assert.equal(linea(t), t);
  }
});

test("markdown: bloques", () => {
  const tipos = analizarBloques("## T\n\n> a\n> b\n\n- x\n- y\n\n3. z\n\n---\n\nfin").map((b) => b.tipo);
  assert.deepEqual(tipos, ["titulo", "cita", "lista", "numerada", "separador", "parrafo"]);
});

test("markdown: un texto patológico no cuelga el navegador", () => {
  const inicio = Date.now();
  linea("*a ".repeat(6000));
  linea("**a *b ".repeat(2800));
  linea("[".repeat(20000));
  assert.ok(Date.now() - inicio < 2000);
});

test("nota de opinión: cuatro enlaces, sin marcas a la vista y firma en un solo párrafo", () => {
  const md = fs.readFileSync(
    new URL("../notas/milei-esta-poniendo-en-peligro-la-seguridad-de-nuestro-pais.md", import.meta.url),
    "utf8",
  );
  const bloques = analizarBloques(md);
  assert.ok(bloques.every((b) => b.tipo === "parrafo"));
  const html = bloques.map((b) => b.lineas.map(linea).join("<br>")).join("\n");
  assert.equal(html.match(/<a /g).length, 4);
  assert.equal(html.match(/<n>/g).length, 5);
  assert.ok(html.endsWith("<c>Gustavo Barrera</c><br><c>Intendente de Villa Gesell</c>"));
  assert.doesNotMatch(html.replace(/<[^>]*>/g, ""), /[*_[\]]|https?:/);
});
