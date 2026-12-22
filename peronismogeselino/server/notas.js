import fs from "node:fs";

// Notas que llegan escritas con el código y entran al panel como borrador.
//
// Cada una se carga una sola vez y queda anotada en _migrations: si después se
// edita, se publica o se elimina desde el panel, un nuevo arranque no la pisa
// ni la vuelve a crear.

const NOTAS = [
  {
    slug: "milei-esta-poniendo-en-peligro-la-seguridad-de-nuestro-pais",
    tag: "Opinión",
    author: "Gustavo Barrera",
    title: "Milei está poniendo en peligro la seguridad de nuestro país",
    summary:
      "Mientras el Gobierno nacional celebra inversiones multimillonarias en inteligencia artificial, hay preguntas que los argentinos deberíamos hacernos antes de comprometer nuestros recursos, nuestro territorio y la seguridad de las próximas generaciones.",
    publishedAt: "2026-12-22T12:00:00.000Z", // 9:00 en Villa Gesell
  },
];

export function cargarNotas(db) {
  for (const nota of NOTAS) {
    const marca = `nota:${nota.slug}`;
    if (db.prepare("SELECT 1 FROM _migrations WHERE name = ?").get(marca)) continue;
    const archivo = new URL(`./notas/${nota.slug}.md`, import.meta.url);
    const cuerpo = fs.readFileSync(archivo, "utf8").trim();
    db.exec("BEGIN");
    try {
      db.prepare(`
        INSERT OR IGNORE INTO news (slug, tag, author, title, summary, body, status, published_at)
        VALUES (?, ?, ?, ?, ?, ?, 'draft', ?)
      `).run(nota.slug, nota.tag, nota.author, nota.title, nota.summary, cuerpo, nota.publishedAt);
      db.prepare("INSERT INTO _migrations (name) VALUES (?)").run(marca);
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
}
