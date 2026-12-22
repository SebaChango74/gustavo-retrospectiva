import { Fragment, type ReactNode } from "react";
import { esLineaEmbed, Publicacion } from "./embeds";
import { analizarBloques, analizarLinea, type Tramo } from "./markdown";

// Dibuja el texto de las notas, que se escribe en Markdown (ver markdown.ts).
// Todo sale como elementos de React: el texto se escapa solo y no hay forma de
// inyectar HTML. Los enlaces admiten únicamente http(s) y mailto, y abren en
// otra pestaña con rel de seguridad.

function dibujar(tramos: Tramo[]): ReactNode[] {
  return tramos.map((tramo, i) => {
    switch (tramo.tipo) {
      case "texto":
        return <Fragment key={i}>{tramo.texto}</Fragment>;
      case "negrita":
        return <strong key={i}>{dibujar(tramo.hijos)}</strong>;
      case "cursiva":
        return <em key={i}>{dibujar(tramo.hijos)}</em>;
      case "enlace":
        return (
          <a key={i} href={tramo.href} target="_blank" rel="noopener noreferrer">
            {dibujar(tramo.hijos)}
          </a>
        );
    }
  });
}

// Un solo párrafo (o línea) con sus enlaces, negritas y cursivas resueltos.
export function TextoConEnlaces({ children }: { children: string }): ReactNode {
  return <Fragment>{dibujar(analizarLinea(children ?? ""))}</Fragment>;
}

function Lineas({ lineas }: { lineas: string[] }) {
  return lineas.map((linea, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      <TextoConEnlaces>{linea}</TextoConEnlaces>
    </Fragment>
  ));
}

// Cuerpo completo. Un renglón que sea solo una URL de YouTube, Instagram o
// Twitter/X se muestra como publicación incrustada; el resto, como texto.
export function CuerpoRico({ texto, className }: { texto: string; className?: string }) {
  return (
    <div className={className}>
      {analizarBloques(texto).map((bloque, i) => {
        switch (bloque.tipo) {
          case "separador":
            return <hr key={i} />;
          case "titulo": {
            const Titulo = bloque.nivel === 2 ? "h2" : "h3";
            return (
              <Titulo key={i}>
                <TextoConEnlaces>{bloque.texto}</TextoConEnlaces>
              </Titulo>
            );
          }
          case "cita":
            return (
              <blockquote key={i}>
                <Lineas lineas={bloque.lineas} />
              </blockquote>
            );
          case "lista":
          case "numerada": {
            const items = bloque.items.map((item, j) => (
              <li key={j}>
                <TextoConEnlaces>{item}</TextoConEnlaces>
              </li>
            ));
            return bloque.tipo === "lista" ? (
              <ul key={i}>{items}</ul>
            ) : (
              <ol key={i} start={bloque.desde}>
                {items}
              </ol>
            );
          }
          case "parrafo":
            if (bloque.lineas.length === 1 && esLineaEmbed(bloque.lineas[0])) {
              return <Publicacion key={i} url={bloque.lineas[0]} />;
            }
            return (
              <p key={i}>
                <Lineas lineas={bloque.lineas} />
              </p>
            );
        }
      })}
    </div>
  );
}
