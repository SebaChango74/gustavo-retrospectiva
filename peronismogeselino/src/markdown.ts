// Intérprete de Markdown del portal, sin dependencias.
//
// Convierte el texto en una estructura de datos, nunca en HTML: quien la dibuja
// (richtext.tsx) arma elementos de React, que escapan todo. Así, un <script> o
// un onclick pegado en una nota se ve como texto y no se ejecuta.
//
// Las marcas que no cierran o no son válidas quedan como texto literal, para
// que las notas cargadas antes de este cambio se sigan leyendo igual.

export type Tramo =
  | { tipo: "texto"; texto: string }
  | { tipo: "enlace"; href: string; hijos: Tramo[] }
  | { tipo: "negrita" | "cursiva"; hijos: Tramo[] };

export type Bloque =
  | { tipo: "parrafo"; lineas: string[] }
  | { tipo: "titulo"; nivel: 2 | 3; texto: string }
  | { tipo: "cita"; lineas: string[] }
  | { tipo: "lista"; items: string[] }
  | { tipo: "numerada"; desde: number; items: string[] }
  | { tipo: "separador" };

/** Solo http(s) y mailto. Cualquier otro esquema (javascript:, data:) es null. */
export function urlSegura(bruta: string): string | null {
  const u = bruta.trim();
  if (/^https?:\/\//i.test(u) || /^mailto:/i.test(u)) return u;
  if (/^www\./i.test(u)) return "https://" + u;
  return null;
}

// [texto](dirección) o [texto](dirección "título"). La dirección puede llevar
// paréntesis balanceados, como las de Wikipedia.
const ENLACE =
  /\[([^\]]+)\]\(((?:https?:\/\/|mailto:)(?:[^\s()]|\([^\s()]*\))+)(?:\s+"[^"]*")?\)/iy;
const URL_PELADA = /(?:https?:\/\/|www\.)[^\s]+/iy;
// Puntuación que suele quedar pegada al final de una URL pelada y no es parte.
const COLA = /[.,;:!?)\]}'"*]+$/;
const ESCAPE = /\\([\\*_[\]()#>\-.!`])/y;

const esLetra = (c: string | undefined) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
const esEspacio = (c: string | undefined) => c === undefined || /\s/.test(c);

function probar(re: RegExp, texto: string, i: number): RegExpExecArray | null {
  re.lastIndex = i;
  return re.exec(texto);
}

function urlPelada(texto: string, i: number): string | null {
  const m = probar(URL_PELADA, texto, i);
  return m ? m[0].replace(COLA, "") : null;
}

function largoDeRacha(texto: string, i: number): number {
  let n = 1;
  while (texto[i + n] === texto[i]) n++;
  return n;
}

/** Dónde cierra la marca abierta, salteando enlaces y escapes. -1 si no cierra. */
function buscarCierre(texto: string, desde: number, marca: string, n: number): number {
  let i = desde;
  while (i < texto.length) {
    const c = texto[i];
    if (c === "\\" && probar(ESCAPE, texto, i)) {
      i += 2;
      continue;
    }
    if (c === "[") {
      const m = probar(ENLACE, texto, i);
      if (m) {
        i += m[0].length;
        continue;
      }
    }
    if (/[hw]/i.test(c)) {
      const u = urlPelada(texto, i);
      if (u) {
        i += u.length;
        continue;
      }
    }
    if (c === marca) {
      const racha = largoDeRacha(texto, i);
      // Una racha de tres cierra también a la marca de afuera: **a *b***
      const sirve = racha === n || (racha === 3 && n < 3);
      const fin = i + racha;
      if (sirve && !esEspacio(texto[i - 1]) && !esLetra(texto[fin])) return fin - n;
      i = fin;
      continue;
    }
    i++;
  }
  return -1;
}

/** Negritas, cursivas y enlaces de un renglón. */
export function analizarLinea(texto: string, dentroDeEnlace = false): Tramo[] {
  const salida: Tramo[] = [];
  let suelto = "";
  const soltar = () => {
    if (suelto) salida.push({ tipo: "texto", texto: suelto });
    suelto = "";
  };
  // Marcas que ya se sabe que no cierran más adelante: evita recorrer el texto
  // entero una vez por cada asterisco suelto.
  const sinCierre = new Set<string>();

  let i = 0;
  while (i < texto.length) {
    const c = texto[i];

    if (c === "\\") {
      const m = probar(ESCAPE, texto, i);
      if (m) {
        suelto += m[1];
        i += 2;
        continue;
      }
    }

    if (!dentroDeEnlace && c === "[") {
      const m = probar(ENLACE, texto, i);
      const href = m && urlSegura(m[2]);
      if (m && href) {
        soltar();
        salida.push({ tipo: "enlace", href, hijos: analizarLinea(m[1], true) });
        i += m[0].length;
        continue;
      }
    }

    if (!dentroDeEnlace && /[hw]/i.test(c)) {
      const u = urlPelada(texto, i);
      const href = u && urlSegura(u);
      if (u && href) {
        soltar();
        salida.push({ tipo: "enlace", href, hijos: [{ tipo: "texto", texto: u }] });
        i += u.length;
        continue;
      }
    }

    if (c === "*" || c === "_") {
      const n = largoDeRacha(texto, i);
      const clave = c + n;
      const abre =
        n <= 3 && !esLetra(texto[i - 1]) && !esEspacio(texto[i + n]) && !sinCierre.has(clave);
      const cierre = abre ? buscarCierre(texto, i + n, c, n) : -1;
      if (cierre > 0) {
        soltar();
        const hijos = analizarLinea(texto.slice(i + n, cierre), dentroDeEnlace);
        if (n === 1) salida.push({ tipo: "cursiva", hijos });
        else if (n === 2) salida.push({ tipo: "negrita", hijos });
        else salida.push({ tipo: "negrita", hijos: [{ tipo: "cursiva", hijos }] });
        i = cierre + n;
        continue;
      }
      if (abre) sinCierre.add(clave);
      suelto += texto.slice(i, i + n);
      i += n;
      continue;
    }

    suelto += c;
    i++;
  }
  soltar();
  return salida;
}

const TITULO = /^(#{1,6})\s+(.+?)(?:\s+#+)?$/;
const SEPARADOR = /^(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;
const CITA = /^>\s?(.*)$/;
const VINETA = /^[-*]\s+(.+)$/;
const NUMERO = /^(\d{1,2})\.\s+(.+)$/;

/** ¿El renglón entero está en cursiva o negrita? Es el caso de las firmas. */
function esFirma(linea: string): boolean {
  const tramos = analizarLinea(linea);
  return tramos.length === 1 && (tramos[0].tipo === "cursiva" || tramos[0].tipo === "negrita");
}

/**
 * Separa el cuerpo en bloques. Cada renglón es un párrafo, como siempre fue en
 * el portal; la excepción son los renglones seguidos que están enteros en
 * cursiva o negrita (una firma), que van juntos con un salto simple.
 */
export function analizarBloques(cuerpo: string): Bloque[] {
  const bloques: Bloque[] = [];
  let huboBlanco = true;

  for (const bruta of (cuerpo ?? "").split("\n")) {
    const linea = bruta.trim();
    if (!linea) {
      huboBlanco = true;
      continue;
    }
    const pegada = !huboBlanco;
    huboBlanco = false;
    const previo = bloques[bloques.length - 1];
    let m: RegExpExecArray | null;

    if (SEPARADOR.test(linea)) {
      bloques.push({ tipo: "separador" });
    } else if ((m = TITULO.exec(linea))) {
      bloques.push({ tipo: "titulo", nivel: m[1].length <= 2 ? 2 : 3, texto: m[2] });
    } else if ((m = CITA.exec(linea))) {
      const texto = m[1].trim();
      if (previo?.tipo === "cita" && pegada) {
        if (texto) previo.lineas.push(texto);
      } else if (texto) {
        bloques.push({ tipo: "cita", lineas: [texto] });
      }
    } else if ((m = VINETA.exec(linea))) {
      if (previo?.tipo === "lista") previo.items.push(m[1]);
      else bloques.push({ tipo: "lista", items: [m[1]] });
    } else if ((m = NUMERO.exec(linea))) {
      if (previo?.tipo === "numerada") previo.items.push(m[2]);
      else bloques.push({ tipo: "numerada", desde: Number(m[1]), items: [m[2]] });
    } else if (
      pegada &&
      previo?.tipo === "parrafo" &&
      esFirma(previo.lineas[previo.lineas.length - 1]) &&
      esFirma(linea)
    ) {
      previo.lineas.push(linea);
    } else {
      bloques.push({ tipo: "parrafo", lineas: [linea] });
    }
  }
  return bloques;
}
