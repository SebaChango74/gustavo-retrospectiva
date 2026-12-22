import { Router } from "express";
import { ahoraLocal, parseJson, publicEvent, mapsEmbedUrl, str } from "../util.js";
import { SECCIONES, abrirGuia, cookieGuia, guiaAbierta } from "../guia.js";

/**
 * Qué actividades siguen vivas, en orden cronológico. La regla de la mesa:
 * con fecha de cierre, desaparece en el momento en que vence; sin fecha de
 * cierre, desaparece al día siguiente del inicio. Así nunca conviven
 * actividades vivas con vencidas. Todo en hora de Villa Gesell.
 * Recibe ahoraLocal() dos veces.
 */
const EVENTOS_VIVOS = `
  SELECT * FROM events
  WHERE status = 'published' AND pending = 0
    AND (
      (ends_at IS NOT NULL AND ends_at != '' AND datetime(ends_at) >= datetime(?))
      OR ((ends_at IS NULL OR ends_at = '') AND date(starts_at) >= date(?))
    )
  ORDER BY starts_at ASC
`;

export function publicRoutes(db) {
  const router = Router();

  router.get("/config", (_req, res) => {
    res.json({
      preview: Boolean(process.env.PG_PREVIEW_CODE),
    });
  });

  // ─── Guía de uso, bajo candado ────────────────────────────────────────────
  router.post("/guia/abrir", (req, res) => {
    const resultado = abrirGuia(db, {
      whatsapp: str(req.body?.whatsapp, 40),
      clave: str(req.body?.clave, 120),
    });
    if (!resultado.ok) return res.status(401).json({ error: resultado.error });
    res.setHeader("Set-Cookie", cookieGuia());
    res.json({ secciones: SECCIONES });
  });

  router.get("/guia", (req, res) => {
    if (!guiaAbierta(req)) return res.status(401).json({ error: "Guía cerrada." });
    res.json({ secciones: SECCIONES });
  });

  router.get("/home", (req, res) => {
    const isMember = Boolean(req.member);
    const news = db
      .prepare(`
        SELECT slug, tag, title, summary, image, video, featured, published_at
        FROM news WHERE status = 'published' AND pending = 0
        ORDER BY featured DESC, published_at DESC LIMIT 6
      `)
      .all();
    const cause = db
      .prepare(`
        SELECT slug, title, summary, status_label, progress, progress_from, progress_next
        FROM causes WHERE status = 'published' AND pending = 0
        ORDER BY updated_at DESC LIMIT 1
      `)
      .get();
    const events = db
      .prepare(`${EVENTOS_VIVOS} LIMIT 4`)
      .all(ahoraLocal(), ahoraLocal())
      .map((row) => withEmbed(publicEvent(row, isMember), row, isMember));
    const settings = getSettings(db);
    const causesCount = db
      .prepare("SELECT COUNT(*) AS n FROM causes WHERE status = 'published' AND pending = 0")
      .get().n;
    const newsTotal = db
      .prepare("SELECT COUNT(*) AS n FROM news WHERE status = 'published' AND pending = 0")
      .get().n;
    res.json({
      news,
      newsTotal,
      cause,
      events,
      stats: {
        territorios: settings.stats_territorios || "23",
        causasActivas: String(causesCount || settings.stats_causas_activas || "1"),
        municipios: settings.stats_municipios || "135",
      },
    });
  });

  // Archivo de noticias paginado: 6 por página, más recientes primero.
  router.get("/news", (req, res) => {
    const pageSize = 6;
    const total = db
      .prepare("SELECT COUNT(*) AS n FROM news WHERE status = 'published' AND pending = 0")
      .get().n;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(pages, Math.max(1, Number(req.query.page) || 1));
    const rows = db
      .prepare(`
        SELECT slug, tag, title, summary, image, video, published_at
        FROM news WHERE status = 'published' AND pending = 0
        ORDER BY published_at DESC
        LIMIT ? OFFSET ?
      `)
      .all(pageSize, (page - 1) * pageSize);
    res.json({ news: rows, page, pages, total });
  });

  router.get("/news/:slug", (req, res) => {
    const item = db
      .prepare(`
        SELECT slug, tag, title, summary, body, image, video, video_file, embed, gallery,
          attachment, attachment_name, author, featured, published_at
        FROM news WHERE slug = ? AND status = 'published' AND pending = 0
      `)
      .get(req.params.slug);
    if (!item) return res.status(404).json({ error: "Noticia no encontrada." });
    item.gallery = parseJson(item.gallery, []);
    res.json({ item });
  });

  router.get("/causes", (_req, res) => {
    const rows = db
      .prepare(`
        SELECT slug, title, summary, status_label, progress, progress_from, progress_next,
          lead_image, updated_at
        FROM causes WHERE status = 'published' AND pending = 0 ORDER BY updated_at DESC
      `)
      .all();
    res.json({ causes: rows });
  });

  router.get("/causes/:slug", (req, res) => {
    const cause = db
      .prepare("SELECT * FROM causes WHERE slug = ? AND status = 'published' AND pending = 0")
      .get(req.params.slug);
    if (!cause) return res.status(404).json({ error: "Causa no encontrada." });
    const timeline = db
      .prepare(
        "SELECT date_label, title, body, state FROM cause_timeline WHERE cause_id = ? ORDER BY position",
      )
      .all(cause.id);
    res.json({
      cause: {
        slug: cause.slug,
        title: cause.title,
        summary: cause.summary,
        statusLabel: cause.status_label,
        progress: cause.progress,
        progressFrom: cause.progress_from,
        progressNext: cause.progress_next,
        leadImage: cause.lead_image,
        video: cause.video ?? "",
        videoFile: cause.video_file ?? "",
        attachment: cause.attachment ?? "",
        attachmentName: cause.attachment_name ?? "",
        briefTitle: cause.brief_title,
        briefBody: cause.brief_body,
        bullets: parseJson(cause.bullets, []),
        keyFactValue: cause.key_fact_value,
        keyFactLabel: cause.key_fact_label,
        nextSteps: parseJson(cause.next_steps, []),
        updatedAt: cause.updated_at,
      },
      timeline,
    });
  });

  router.get("/events", (req, res) => {
    const isMember = Boolean(req.member);
    const rows = db.prepare(`${EVENTOS_VIVOS} LIMIT 30`).all(ahoraLocal(), ahoraLocal());
    res.json({
      events: rows.map((row) => withEmbed(publicEvent(row, isMember), row, isMember)),
      isMember,
    });
  });

  return router;
}

function withEmbed(event, row, isMember) {
  if (row.visibility === "public" || isMember) {
    return { ...event, mapsEmbedUrl: mapsEmbedUrl(row) };
  }
  return event;
}

export function getSettings(db) {
  const out = {};
  for (const row of db.prepare("SELECT key, value FROM settings").all()) {
    out[row.key] = row.value;
  }
  return out;
}
