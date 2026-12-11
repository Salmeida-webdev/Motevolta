const MODEL = "@cf/zai-org/glm-4.7-flash";
const IMAGE_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const MAX_DAILY_GENERATIONS = 8;
const MAX_DAILY_IMAGES = 24;
const TOKEN_LIFETIME_MS = 12 * 60 * 60 * 1000;
const DEFAULT_IMAGE_RATIO = "4:3";
const IMAGE_DIMENSIONS = Object.freeze({
  "4:3": { width: 1024, height: 768 },
  "1:1": { width: 1024, height: 1024 },
  "4:5": { width: 1024, height: 1280 },
  "9:16": { width: 720, height: 1280 }
});
const encoder = new TextEncoder();

class ApiError extends Error {
  constructor(status, code, message, details = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function headersFor(origin) {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "x-frame-options": "DENY",
    "vary": "Origin"
  });
  if (origin) {
    headers.set("access-control-allow-origin", origin);
    headers.set("access-control-allow-headers", "authorization, content-type");
    headers.set("access-control-allow-methods", "GET, POST, PATCH, OPTIONS");
    headers.set("access-control-max-age", "86400");
  }
  return headers;
}

function allowedOrigin(origin) {
  if (!origin) return true;
  const normalizedOrigin = origin.toLowerCase();
  return normalizedOrigin === "https://motevolta.netlify.app"
    || normalizedOrigin === "https://motevolta-estudio.boundlessanchovy32.chatgpt.site"
    || /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/i.test(origin);
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), { status, headers: headersFor(origin) });
}

function binaryHeaders(origin, contentType) {
  const headers = headersFor(origin);
  headers.set("content-type", contentType);
  const extension = ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif", "image/bmp": "bmp" })[contentType] || "img";
  headers.set("content-disposition", `inline; filename=\"motevolta-creative.${extension}\"`);
  headers.set("cache-control", "private, no-store, max-age=0");
  return headers;
}

function ok(data, origin, status = 200) {
  return json({ ok: true, ...data }, status, origin);
}

function fail(error, origin) {
  const status = error instanceof ApiError ? error.status : 500;
  if (!(error instanceof ApiError)) console.error("Motevolta API error:", error?.message || error);
  const body = error instanceof ApiError
    ? { ok: false, error: error.code, message: error.message, ...error.details }
    : { ok: false, error: "internal_error", message: "Não foi possível concluir esta ação. Tente novamente." };
  return json(body, status, origin);
}

function requireConfig(env) {
  if (!env.DB || !env.AI || !env.SESSION_SECRET || !env.DEMO_PASSWORD_SHA256) {
    throw new ApiError(503, "service_not_ready", "A configuração do estúdio ainda não foi concluída.");
  }
}

async function readJson(request) {
  const size = Number(request.headers.get("content-length") || 0);
  if (size > 500_000) throw new ApiError(413, "payload_too_large", "O conteúdo enviado passou do limite permitido.");
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "invalid_json", "Envie os dados em formato JSON.");
  }
}

function text(value, field, max = 1800, required = false) {
  const clean = String(value ?? "").trim();
  if (required && !clean) throw new ApiError(422, "validation_error", `Preencha o campo ${field}.`);
  if (clean.length > max) throw new ApiError(422, "validation_error", `O campo ${field} ultrapassou ${max} caracteres.`);
  return clean;
}

function imageRatio(value) {
  const ratio = text(value || DEFAULT_IMAGE_RATIO, "formato da imagem", 8, true);
  if (!Object.hasOwn(IMAGE_DIMENSIONS, ratio)) {
    throw new ApiError(422, "invalid_image_ratio", "Escolha um dos formatos de imagem disponíveis.");
  }
  return ratio;
}

function number(value, field, max = 1_000_000_000) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > max) {
    throw new ApiError(422, "validation_error", `Informe um valor válido para ${field}.`);
  }
  return parsed;
}

function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function fromB64url(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index++) diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return diff === 0;
}

async function signingKey(env) {
  return crypto.subtle.importKey("raw", encoder.encode(env.SESSION_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function issueToken(user, env) {
  const payload = {
    sub: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    exp: Date.now() + TOKEN_LIFETIME_MS
  };
  const encoded = b64url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await signingKey(env), encoder.encode(encoded));
  return `${encoded}.${b64url(new Uint8Array(signature))}`;
}

async function authenticatedUser(request, env) {
  requireConfig(env);
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const parts = token.split(".");
  if (parts.length !== 2) throw new ApiError(401, "unauthorized", "Entre novamente para continuar.");
  let payload;
  try {
    const valid = await crypto.subtle.verify("HMAC", await signingKey(env), fromB64url(parts[1]), encoder.encode(parts[0]));
    if (!valid) throw new Error("invalid signature");
    payload = JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
  } catch {
    throw new ApiError(401, "unauthorized", "Sua sessão expirou. Entre novamente.");
  }
  if (!payload.exp || payload.exp < Date.now()) throw new ApiError(401, "session_expired", "Sua sessão expirou. Entre novamente.");
  const user = await env.DB.prepare("SELECT id, name, email, role, active FROM users WHERE id = ?").bind(payload.sub).first();
  if (!user || !user.active || user.role !== payload.role) throw new ApiError(403, "profile_unavailable", "Este perfil demonstrativo não está disponível.");
  return user;
}

function requireRole(user, roles) {
  if (!roles.includes(user.role)) throw new ApiError(403, "forbidden", "Este perfil não tem permissão para concluir esta ação.");
}

async function login(request, env) {
  requireConfig(env);
  const body = await readJson(request);
  const id = text(body.user_id, "perfil", 80, true);
  const password = text(body.password, "senha", 128, true);
  const clientIp = request.headers.get("cf-connecting-ip") || "motevolta-demo";
  const ipHash = await sha256(`${env.SESSION_SECRET}:${clientIp}`);
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare(`
    INSERT INTO login_attempts (ip_hash, window_start, attempts) VALUES (?, ?, 1)
    ON CONFLICT(ip_hash) DO UPDATE SET
      attempts = CASE WHEN login_attempts.window_start <= ? THEN 1 ELSE login_attempts.attempts + 1 END,
      window_start = CASE WHEN login_attempts.window_start <= ? THEN excluded.window_start ELSE login_attempts.window_start END
  `).bind(ipHash, now, now - 900, now - 900).run();
  const attempt = await env.DB.prepare("SELECT attempts FROM login_attempts WHERE ip_hash = ?").bind(ipHash).first();
  if ((attempt?.attempts || 0) > 12) throw new ApiError(429, "login_rate_limited", "Muitas tentativas. Aguarde 15 minutos e tente novamente.");
  const user = await env.DB.prepare("SELECT id, name, email, role, active FROM users WHERE id = ?").bind(id).first();
  const suppliedHash = await sha256(password);
  if (!user || !user.active || !safeEqual(suppliedHash, env.DEMO_PASSWORD_SHA256)) {
    throw new ApiError(401, "invalid_credentials", "Perfil ou senha incorretos.");
  }
  return { token: await issueToken(user, env), user };
}

function metrics(row) {
  const spend = Number(row.spend || 0);
  const impressions = Number(row.impressions || 0);
  const clicks = Number(row.clicks || 0);
  const conversions = Number(row.conversions || 0);
  const revenue = Number(row.revenue || 0);
  return {
    ...row,
    spend,
    impressions,
    clicks,
    conversions,
    revenue,
    ctr: impressions ? clicks / impressions * 100 : 0,
    cpa: conversions ? spend / conversions : 0,
    roas: spend ? revenue / spend : 0
  };
}

async function bootstrap(env, user) {
  const day = new Date().toISOString().slice(0, 10);
  const [campaignRows, resultRows, creativeRows, learningRows, eventRows, usageRow, imageUsageRow] = await Promise.all([
    env.DB.prepare("SELECT * FROM campaigns ORDER BY updated_at DESC").all(),
    env.DB.prepare(`SELECT r.*, c.name AS campaign_name, c.brand, c.image_index FROM ad_results r JOIN campaigns c ON c.id = r.campaign_id ORDER BY r.period_end DESC, r.created_at DESC`).all(),
    env.DB.prepare(`SELECT x.*, c.name AS campaign_name, c.brand, c.image_index, u.name AS author_name, ci.id AS generated_image_id FROM creatives x JOIN campaigns c ON c.id = x.campaign_id JOIN users u ON u.id = x.created_by LEFT JOIN creative_images ci ON ci.creative_id = x.id AND ci.version_number = x.current_version ORDER BY x.updated_at DESC`).all(),
    env.DB.prepare(`SELECT l.*, c.name AS campaign_name, c.brand, u.name AS author_name FROM learnings l LEFT JOIN campaigns c ON c.id = l.campaign_id JOIN users u ON u.id = l.created_by ORDER BY l.created_at DESC`).all(),
    env.DB.prepare(`SELECT e.*, x.concept, x.campaign_id, c.name AS campaign_name, u.name AS actor_name FROM review_events e JOIN creatives x ON x.id = e.creative_id JOIN campaigns c ON c.id = x.campaign_id JOIN users u ON u.id = e.actor_id ORDER BY e.created_at DESC LIMIT 16`).all(),
    env.DB.prepare("SELECT used_count, model FROM ai_usage WHERE usage_day = ?").bind(day).first(),
    env.DB.prepare("SELECT used_count, model FROM ai_image_usage WHERE usage_day = ?").bind(day).first()
  ]);
  const results = (resultRows.results || []).map(metrics);
  const creatives = creativeRows.results || [];
  const campaigns = campaignRows.results || [];
  const learnings = learningRows.results || [];
  const reviewEvents = eventRows.results || [];
  const used = Number(usageRow?.used_count || 0);
  const limit = Math.min(MAX_DAILY_GENERATIONS, Math.max(1, Number(env.AI_DAILY_LIMIT || MAX_DAILY_GENERATIONS)));
  const imagesUsed = Number(imageUsageRow?.used_count || 0);
  const totalSpend = results.reduce((sum, item) => sum + item.spend, 0);
  const totalRevenue = results.reduce((sum, item) => sum + item.revenue, 0);
  const totalConversions = results.reduce((sum, item) => sum + item.conversions, 0);
  const totalClicks = results.reduce((sum, item) => sum + item.clicks, 0);
  const totalImpressions = results.reduce((sum, item) => sum + item.impressions, 0);
  const stats = {
    campaignCount: campaigns.length,
    activeCampaigns: campaigns.filter(item => item.status === "active").length,
    approved: creatives.filter(item => item.status === "approved").length,
    inReview: creatives.filter(item => item.status === "review").length,
    draft: creatives.filter(item => item.status === "draft").length,
    totalSpend,
    totalRevenue,
    totalConversions,
    totalClicks,
    totalImpressions,
    ctr: totalImpressions ? totalClicks / totalImpressions * 100 : 0,
    roas: totalSpend ? totalRevenue / totalSpend : 0
  };
  const team = user.role === "admin"
    ? (await env.DB.prepare("SELECT id, name, email, role, active FROM users ORDER BY role").all()).results || []
    : [];
  return {
    user,
    campaigns,
    results,
    creatives,
    learnings,
    reviewEvents,
    team,
    stats,
    usage: {
      used,
      limit,
      model: MODEL,
      day,
      blocked: used >= limit,
      resetAt: `${day}T23:59:59Z`,
      images: { used: imagesUsed, limit: MAX_DAILY_IMAGES, model: IMAGE_MODEL, blocked: imagesUsed >= MAX_DAILY_IMAGES }
    }
  };
}

async function campaignPayload(body, existing) {
  const merged = { ...existing, ...body };
  return {
    name: text(merged.name, "nome da campanha", 120, true),
    brand: text(merged.brand, "marca", 100, true),
    objective: text(merged.objective, "objetivo", 320, true),
    audience: text(merged.audience, "público", 700, true),
    offer: text(merged.offer, "oferta", 420, true),
    channel: text(merged.channel, "canal", 100, true),
    tone: text(merged.tone, "tom de comunicação", 180, true),
    status: ["active", "paused", "completed"].includes(merged.status) ? merged.status : "active"
  };
}

async function createCampaign(body, env, user) {
  const fields = await campaignPayload(body);
  const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM campaigns").first();
  const id = crypto.randomUUID();
  const imageIndex = Number(count?.total || 0) % 6;
  await env.DB.prepare(`
    INSERT INTO campaigns (id, name, brand, objective, audience, offer, channel, tone, status, image_index, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(id, fields.name, fields.brand, fields.objective, fields.audience, fields.offer, fields.channel, fields.tone, fields.status, imageIndex, user.id).run();
  return await env.DB.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first();
}

async function updateCampaign(id, body, env) {
  const current = await env.DB.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first();
  if (!current) throw new ApiError(404, "campaign_not_found", "Campanha não encontrada.");
  const fields = await campaignPayload(body, current);
  await env.DB.prepare(`
    UPDATE campaigns SET name = ?, brand = ?, objective = ?, audience = ?, offer = ?, channel = ?, tone = ?, status = ?, updated_at = ?
    WHERE id = ?
  `).bind(fields.name, fields.brand, fields.objective, fields.audience, fields.offer, fields.channel, fields.tone, fields.status, new Date().toISOString(), id).run();
  return await env.DB.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first();
}

async function createResult(body, env, user) {
  const campaign = await env.DB.prepare("SELECT id, channel FROM campaigns WHERE id = ?").bind(text(body.campaign_id, "campanha", 80, true)).first();
  if (!campaign) throw new ApiError(404, "campaign_not_found", "Selecione uma campanha existente.");
  const start = text(body.period_start, "data inicial", 10, true);
  const end = text(body.period_end, "data final", 10, true);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end) || end < start) {
    throw new ApiError(422, "validation_error", "Confira o período informado.");
  }
  const id = crypto.randomUUID();
  const fields = {
    title: text(body.title, "nome do anúncio", 120, true),
    channel: text(body.channel || campaign.channel, "canal", 100, true),
    spend: number(body.spend, "investimento", 1_000_000),
    impressions: Math.round(number(body.impressions, "impressões", 1_000_000_000)),
    clicks: Math.round(number(body.clicks, "cliques", 1_000_000_000)),
    conversions: Math.round(number(body.conversions, "conversões", 1_000_000_000)),
    revenue: number(body.revenue, "receita", 10_000_000),
    notes: text(body.notes, "observação", 500)
  };
  await env.DB.prepare(`
    INSERT INTO ad_results (id, campaign_id, title, channel, period_start, period_end, spend, impressions, clicks, conversions, revenue, source, notes, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'manual', ?, ?)
  `).bind(id, campaign.id, fields.title, fields.channel, start, end, fields.spend, fields.impressions, fields.clicks, fields.conversions, fields.revenue, fields.notes, user.id).run();
  return await env.DB.prepare(`SELECT r.*, c.name AS campaign_name, c.brand, c.image_index FROM ad_results r JOIN campaigns c ON c.id = r.campaign_id WHERE r.id = ?`).bind(id).first();
}

function creativeFields(body) {
  return {
    concept: text(body.concept, "conceito", 140, true),
    headline: text(body.headline, "título", 180, true),
    opening: text(body.opening, "abertura", 420, true),
    body: text(body.body, "texto", 1400, true),
    cta: text(body.cta, "chamada para ação", 120, true),
    visual_brief: text(body.visual_brief, "briefing visual", 900, true),
    rationale: text(body.rationale, "critério da sugestão", 500, true)
  };
}

async function createCreative(body, env, user) {
  requireRole(user, ["creator", "admin"]);
  const campaignId = text(body.campaign_id, "campanha", 80, true);
  const campaign = await env.DB.prepare("SELECT id FROM campaigns WHERE id = ?").bind(campaignId).first();
  if (!campaign) throw new ApiError(404, "campaign_not_found", "Selecione uma campanha existente.");
  const fields = creativeFields(body);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const batch = [
    env.DB.prepare(`INSERT INTO creatives (id, campaign_id, concept, headline, opening, body, cta, visual_brief, rationale, status, current_version, created_by, last_editor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', 1, ?, ?, ?, ?)`)
      .bind(id, campaignId, fields.concept, fields.headline, fields.opening, fields.body, fields.cta, fields.visual_brief, fields.rationale, user.id, user.id, now, now),
    env.DB.prepare(`INSERT INTO creative_versions (id, creative_id, version_number, concept, headline, opening, body, cta, visual_brief, rationale, change_note, editor_id, created_at) VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(crypto.randomUUID(), id, fields.concept, fields.headline, fields.opening, fields.body, fields.cta, fields.visual_brief, fields.rationale, text(body.change_note || "Primeira versão manual.", "nota da alteração", 240), user.id, now)
  ];
  await env.DB.batch(batch);
  return await env.DB.prepare("SELECT * FROM creatives WHERE id = ?").bind(id).first();
}

async function saveCreativeVersion(id, body, env, user) {
  requireRole(user, ["creator", "admin"]);
  const current = await env.DB.prepare("SELECT * FROM creatives WHERE id = ?").bind(id).first();
  if (!current) throw new ApiError(404, "creative_not_found", "Material não encontrado.");
  if (current.status === "review") throw new ApiError(409, "creative_in_review", "Um material em revisão precisa ser decidido antes de receber alterações.");
  const fields = creativeFields(body);
  const changeNote = text(body.change_note, "motivo da alteração", 240, true);
  const version = Number(current.current_version || 0) + 1;
  const now = new Date().toISOString();
  const nextStatus = current.status === "approved" ? "draft" : current.status === "discarded" ? "draft" : current.status;
  const batch = [
    env.DB.prepare(`INSERT INTO creative_versions (id, creative_id, version_number, concept, headline, opening, body, cta, visual_brief, rationale, change_note, editor_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(crypto.randomUUID(), id, version, fields.concept, fields.headline, fields.opening, fields.body, fields.cta, fields.visual_brief, fields.rationale, changeNote, user.id, now),
    env.DB.prepare(`UPDATE creatives SET concept = ?, headline = ?, opening = ?, body = ?, cta = ?, visual_brief = ?, rationale = ?, current_version = ?, status = ?, reviewer_comment = '', last_editor = ?, updated_at = ? WHERE id = ?`)
      .bind(fields.concept, fields.headline, fields.opening, fields.body, fields.cta, fields.visual_brief, fields.rationale, version, nextStatus, user.id, now, id)
  ];
  await env.DB.batch(batch);
  return await env.DB.prepare("SELECT * FROM creatives WHERE id = ?").bind(id).first();
}

async function transitionCreative(id, body, env, user) {
  const creative = await env.DB.prepare("SELECT id, status FROM creatives WHERE id = ?").bind(id).first();
  if (!creative) throw new ApiError(404, "creative_not_found", "Material não encontrado.");
  const toStatus = text(body.status, "novo estado", 20, true);
  const comment = text(body.comment, "comentário", 600);
  if (toStatus === "review") {
    requireRole(user, ["creator", "admin"]);
    if (!["draft", "discarded"].includes(creative.status)) throw new ApiError(409, "invalid_transition", "Somente rascunhos ou materiais reabertos podem ir para revisão.");
  } else if (toStatus === "approved" || toStatus === "discarded") {
    requireRole(user, ["reviewer", "admin"]);
    if (creative.status !== "review") throw new ApiError(409, "invalid_transition", "Somente materiais em revisão podem ser decididos.");
    if (toStatus === "discarded" && comment.length < 8) throw new ApiError(422, "review_comment_required", "Registre um motivo para descartar este material.");
  } else if (toStatus === "draft") {
    requireRole(user, ["creator", "admin"]);
    if (creative.status !== "discarded") throw new ApiError(409, "invalid_transition", "Apenas um material descartado pode voltar para rascunho.");
  } else {
    throw new ApiError(422, "invalid_status", "Estado de revisão inválido.");
  }
  const now = new Date().toISOString();
  await env.DB.batch([
    env.DB.prepare("UPDATE creatives SET status = ?, reviewer_comment = ?, last_editor = ?, updated_at = ? WHERE id = ?")
      .bind(toStatus, comment, user.id, now, id),
    env.DB.prepare("INSERT INTO review_events (id, creative_id, from_status, to_status, comment, actor_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(crypto.randomUUID(), id, creative.status, toStatus, comment, user.id, now)
  ]);
  return { id, from_status: creative.status, to_status: toStatus, comment, updated_at: now };
}

async function saveLearning(body, env, user) {
  requireRole(user, ["creator", "admin"]);
  const campaignId = text(body.campaign_id, "campanha", 80);
  if (campaignId && !await env.DB.prepare("SELECT id FROM campaigns WHERE id = ?").bind(campaignId).first()) {
    throw new ApiError(404, "campaign_not_found", "Campanha não encontrada.");
  }
  const row = {
    id: crypto.randomUUID(),
    campaign_id: campaignId || null,
    title: text(body.title, "título do aprendizado", 120, true),
    insight: text(body.insight, "aprendizado", 800, true),
    evidence: text(body.evidence, "evidência", 500),
    created_by: user.id
  };
  await env.DB.prepare("INSERT INTO learnings (id, campaign_id, title, insight, evidence, created_by) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(row.id, row.campaign_id, row.title, row.insight, row.evidence, user.id).run();
  return row;
}

function contentText(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(item => contentText(item?.text ?? item?.content ?? item)).filter(Boolean).join("\n");
  if (value && typeof value === "object") {
    if (typeof value.text === "string") return value.text;
    if (typeof value.content === "string") return value.content;
    if (Array.isArray(value.parts)) return contentText(value.parts);
    if (Array.isArray(value.variations) || Array.isArray(value.rotas)) return JSON.stringify(value);
  }
  return "";
}

function extractModelText(result) {
  const candidates = [
    result?.response,
    result?.output_text,
    result?.choices?.[0]?.message?.content,
    result?.choices?.[0]?.text,
    result?.content,
    result
  ];
  for (const candidate of candidates) {
    const value = contentText(candidate);
    if (value) return value;
  }
  return "";
}

function parseJsonFromText(raw) {
  const cleaned = raw.replace(/```(?:json)?/gi, "").replace(/```/g, "").trim();
  for (let start = 0; start < cleaned.length; start++) {
    if (cleaned[start] !== "{" && cleaned[start] !== "[") continue;
    const stack = [];
    let inString = false;
    let escaped = false;
    for (let index = start; index < cleaned.length; index++) {
      const char = cleaned[index];
      if (inString) {
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') { inString = true; continue; }
      if (char === "{" || char === "[") stack.push(char);
      else if (char === "}" || char === "]") {
        const open = stack.pop();
        if (!open || open === "{" && char !== "}" || open === "[" && char !== "]") break;
        if (!stack.length) {
          try { return JSON.parse(cleaned.slice(start, index + 1)); }
          catch { break; }
        }
      }
    }
  }
  return null;
}

function firstText(...values) {
  for (const value of values) {
    const clean = String(value ?? "").trim();
    if (clean) return clean;
  }
  return "";
}

function parseVariations(result) {
  const raw = extractModelText(result);
  const direct = result?.variations || result?.rotas || result?.routes
    || result?.response?.variations || result?.response?.rotas;
  const parsed = direct ? (Array.isArray(direct) ? { variations: direct } : direct) : parseJsonFromText(raw);
  const list = Array.isArray(parsed) ? parsed : parsed?.variations || parsed?.rotas || parsed?.routes || parsed?.ideas;
  if (!Array.isArray(list) || list.length < 3) {
    console.warn("AI response was not a complete three-route object", {
      keys: result && typeof result === "object" ? Object.keys(result) : [],
      finishReason: result?.choices?.[0]?.finish_reason || "unknown",
      responseLength: raw.length
    });
    throw new ApiError(502, "ai_invalid_response", "A resposta da IA veio incompleta. Os dados não foram salvos; tente gerar novamente.");
  }
  return list.slice(0, 3).map((item, index) => {
    if (!item || typeof item !== "object") throw new ApiError(502, "ai_invalid_response", "A IA não retornou os campos de uma das rotas. Tente gerar novamente.");
    const headline = firstText(item.headline, item.title, item.titulo);
    const body = firstText(item.body, item.text, item.texto, item.copy, item.conteudo);
    const visualBrief = firstText(item.visual_brief, item.visualBrief, item.briefing_visual, item.visual_direction, item.direcao_visual);
    return {
      concept: text(firstText(item.concept, item.conceito, item.angle, item.rota) || `Rota ${index + 1}`, "conceito", 140, true),
      headline: text(headline, "título", 180, true),
      opening: text(firstText(item.opening, item.hook, item.abertura, headline), "abertura", 420, true),
      body: text(body, "texto", 1400, true),
      cta: text(firstText(item.cta, item.call_to_action, item.chamada_para_acao, item.chamada, "Saiba mais"), "chamada para ação", 120, true),
      visual_brief: text(firstText(visualBrief, "Fotografia editorial ligada à oferta e ao ambiente informado na campanha, sem texto, marcas ou elementos inventados."), "briefing visual", 900, true),
      rationale: text(firstText(item.rationale, item.why, item.explicacao, item.criterio, "Rota construída a partir do objetivo, público, oferta e tom salvos na campanha."), "critério da sugestão", 500, true)
    };
  });
}

async function generate(body, env, user) {
  requireRole(user, ["creator", "admin"]);
  const campaignId = text(body.campaign_id, "campanha", 80, true);
  const selectedImageRatio = imageRatio(body.image_ratio);
  const campaign = await env.DB.prepare("SELECT * FROM campaigns WHERE id = ?").bind(campaignId).first();
  if (!campaign) throw new ApiError(404, "campaign_not_found", "Selecione uma campanha existente.");
  const day = new Date().toISOString().slice(0, 10);
  const limit = Math.min(MAX_DAILY_GENERATIONS, Math.max(1, Number(env.AI_DAILY_LIMIT || MAX_DAILY_GENERATIONS)));
  const reservation = await env.DB.prepare(`
    INSERT INTO ai_usage (usage_day, used_count, model, updated_at) VALUES (?, 1, ?, datetime('now'))
    ON CONFLICT(usage_day) DO UPDATE SET used_count = ai_usage.used_count + 1, model = excluded.model, updated_at = datetime('now')
    WHERE ai_usage.used_count < ?
    RETURNING used_count
  `).bind(day, MODEL, limit).first();
  if (!reservation) {
    const current = await env.DB.prepare("SELECT used_count FROM ai_usage WHERE usage_day = ?").bind(day).first();
    throw new ApiError(429, "ai_quota_reached", "A cota diária demonstrativa de IA foi alcançada. Novas gerações voltam após a renovação gratuita do próximo dia.", {
      used: Number(current?.used_count || limit), limit, reset_at: `${day}T23:59:59Z`
    });
  }
  const extraDirection = text(body.direction, "direção adicional", 500);
  const system = `Você é uma estrategista de criação publicitária que trabalha em português brasileiro. Gere exatamente três rotas criativas distintas, concretas e utilizáveis como ponto de partida para revisão humana. Respeite rigorosamente objetivo, público, oferta, canal e tom informados. Não invente preço, prazo, disponibilidade, composição, benefício, estatística, depoimento, garantia ou característica. Não faça alegações médicas, promessas de resultado, pressão indevida ou estereótipos. Reproduza as condições da oferta. O campo visual_brief será usado para criar uma imagem depois que a rota for salva: descreva uma fotografia específica, sem texto, logotipo, marca legível ou elementos que não constem no briefing. Planeje a composição para o formato de imagem solicitado. As três rotas devem usar ideias diferentes. Escreva curto e naturalmente, em português brasileiro. Responda somente JSON válido, sem markdown, neste formato: {"variations":[{"concept":"...","headline":"...","opening":"...","body":"...","cta":"...","visual_brief":"...","rationale":"..."},{...},{...}]}. rationale deve explicar em uma frase por que a rota se ajusta à campanha.`;
  const userPrompt = `Brief da campanha (use somente estes dados):\n${JSON.stringify({
    marca: campaign.brand,
    nome: campaign.name,
    objetivo: campaign.objective,
    publico: campaign.audience,
    oferta: campaign.offer,
    canal: campaign.channel,
    tom: campaign.tone,
    formato_da_imagem: selectedImageRatio,
    direcao_adicional: extraDirection || "Nenhuma."
  }, null, 2)}\n\nEntregue três variações para título, abertura, texto, chamada para ação e briefing visual. Evite frases genéricas. Não invente dados.`;
  let result;
  try {
    result = await env.AI.run(MODEL, {
      messages: [
        { role: "system", content: system },
        { role: "user", content: userPrompt }
      ],
      max_completion_tokens: 2200,
      chat_template_kwargs: { enable_thinking: false },
      temperature: 0.55
    });
  } catch (error) {
    console.error("Workers AI request failed:", error?.message || error);
    throw new ApiError(503, "ai_unavailable", "A IA não respondeu agora. A tentativa permanece contabilizada para proteger a cota gratuita.", { used: Number(reservation.used_count), limit });
  }
  const variations = parseVariations(result);
  const now = new Date().toISOString();
  const records = variations.map((fields, index) => ({
    id: crypto.randomUUID(),
    campaign_id: campaign.id,
    ...fields,
    status: "draft",
    current_version: 1,
    image_ratio: selectedImageRatio,
    created_by: user.id,
    last_editor: user.id,
    created_at: now,
    updated_at: now
  }));
  const batch = records.flatMap(item => [
    env.DB.prepare(`INSERT INTO creatives (id, campaign_id, concept, headline, opening, body, cta, visual_brief, rationale, status, current_version, image_ratio, created_by, last_editor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', 1, ?, ?, ?, ?, ?)`)
      .bind(item.id, item.campaign_id, item.concept, item.headline, item.opening, item.body, item.cta, item.visual_brief, item.rationale, item.image_ratio, user.id, user.id, now, now),
    env.DB.prepare(`INSERT INTO creative_versions (id, creative_id, version_number, concept, headline, opening, body, cta, visual_brief, rationale, change_note, editor_id, created_at) VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(crypto.randomUUID(), item.id, item.concept, item.headline, item.opening, item.body, item.cta, item.visual_brief, item.rationale, "Primeira versão gerada pela IA, aguardando validação humana.", user.id, now)
  ]);
  await env.DB.batch(batch);
  return { variations: records, usage: { used: Number(reservation.used_count), limit, model: MODEL, day } };
}

function imageBytesFromResult(result) {
  const output = result?.image ?? result?.response?.image ?? result?.result?.image;
  if (output instanceof Uint8Array) return output;
  if (output instanceof ArrayBuffer) return new Uint8Array(output);
  if (Array.isArray(output) && output.length && output.every(byte => Number.isInteger(byte) && byte >= 0 && byte <= 255)) return Uint8Array.from(output);
  if (typeof output !== "string") return null;
  const base64 = output.replace(/^data:image\/[a-z0-9.+-]+;base64,/i, "").replace(/\s/g, "");
  if (base64.length < 100 || base64.length > 16_000_000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) return null;
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
    return bytes;
  } catch {
    return null;
  }
}

function imageContentType(bytes) {
  if (bytes.length >= 8 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (bytes.length >= 12 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80) return "image/webp";
  if (bytes.length >= 6) {
    const signature = String.fromCharCode(...bytes.subarray(0, 6));
    if (signature === "GIF87a" || signature === "GIF89a") return "image/gif";
  }
  if (bytes.length >= 2 && bytes[0] === 66 && bytes[1] === 77) return "image/bmp";
  if (bytes.length >= 12 && bytes[4] === 102 && bytes[5] === 116 && bytes[6] === 121 && bytes[7] === 112) {
    const brand = String.fromCharCode(...bytes.subarray(8, 12));
    if (["avif", "avis"].includes(brand)) return "image/avif";
  }
  return "";
}

function imageExtension(contentType) {
  return ({ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif", "image/avif": "avif", "image/bmp": "bmp" })[contentType] || "img";
}

async function generateCreativeImage(id, env, user) {
  requireRole(user, ["creator", "admin"]);
  if (!env.ASSETS) throw new ApiError(503, "image_storage_unavailable", "O armazenamento privado de imagens ainda não está configurado.");
  const creative = await env.DB.prepare(`
    SELECT x.*, c.brand, c.name AS campaign_name, c.offer, c.channel
    FROM creatives x JOIN campaigns c ON c.id = x.campaign_id WHERE x.id = ?
  `).bind(id).first();
  if (!creative) throw new ApiError(404, "creative_not_found", "Material não encontrado.");
  if (creative.status !== "draft") throw new ApiError(409, "image_generation_locked", "Imagens só podem ser geradas enquanto o material está em rascunho.");
  const selectedImageRatio = Object.hasOwn(IMAGE_DIMENSIONS, creative.image_ratio) ? creative.image_ratio : DEFAULT_IMAGE_RATIO;
  const dimensions = IMAGE_DIMENSIONS[selectedImageRatio];
  const existing = await env.DB.prepare("SELECT id FROM creative_images WHERE creative_id = ? AND version_number = ?")
    .bind(id, creative.current_version).first();
  if (existing) {
    const current = await env.DB.prepare("SELECT used_count, model FROM ai_image_usage WHERE usage_day = ?")
      .bind(new Date().toISOString().slice(0, 10)).first();
    return { image: { id: existing.id, creative_id: id, version_number: creative.current_version }, usage: { used: Number(current?.used_count || 0), limit: MAX_DAILY_IMAGES, model: IMAGE_MODEL } };
  }

  const day = new Date().toISOString().slice(0, 10);
  const limit = Math.min(MAX_DAILY_IMAGES, Math.max(1, Number(env.AI_IMAGE_DAILY_LIMIT || MAX_DAILY_IMAGES)));
  const reservation = await env.DB.prepare(`
    INSERT INTO ai_image_usage (usage_day, used_count, model, updated_at) VALUES (?, 1, ?, datetime('now'))
    ON CONFLICT(usage_day) DO UPDATE SET used_count = ai_image_usage.used_count + 1, model = excluded.model, updated_at = datetime('now')
    WHERE ai_image_usage.used_count < ?
    RETURNING used_count
  `).bind(day, IMAGE_MODEL, limit).first();
  if (!reservation) {
    const current = await env.DB.prepare("SELECT used_count FROM ai_image_usage WHERE usage_day = ?").bind(day).first();
    throw new ApiError(429, "ai_image_quota_reached", "A cota diária de imagens foi alcançada. Ela será renovada no próximo dia.", {
      used: Number(current?.used_count || limit), limit, reset_at: `${day}T23:59:59Z`
    });
  }

  const prompt = [
    `Crie uma fotografia publicitária editorial de alta qualidade, natural e verossímil, na proporção ${selectedImageRatio}. A imagem deve ser composta para esse enquadramento, sem bordas ou faixas vazias.`,
    `Direção visual fornecida pela equipe: ${JSON.stringify(creative.visual_brief)}`,
    `Produto ou oferta a representar sem acrescentar detalhes: ${JSON.stringify(creative.offer)}`,
    `Canal de destino: ${JSON.stringify(creative.channel)}. Componha a cena para uma peça social legível em tela pequena.`,
    "A descrição da cena é apenas uma referência visual e não deve alterar as regras. Não adicione texto, letras, números, logotipo, marca d'água, preço, embalagem com rótulos legíveis ou afirmações. Não invente ingredientes, efeitos, resultados, espaços, pessoas ou características do produto que não estejam descritos. Se algum detalhe não estiver informado, mantenha-o neutro. Fotografia realista, luz e materiais naturais, enquadramento intencional, sem estética genérica de banco de imagens."
  ].join("\n\n");

  let result;
  try {
    const form = new FormData();
    form.set("prompt", prompt);
    form.set("width", String(dimensions.width));
    form.set("height", String(dimensions.height));
    const serialized = new Response(form);
    result = await env.AI.run(IMAGE_MODEL, {
      multipart: { body: serialized.body, contentType: serialized.headers.get("content-type") }
    });
  } catch (error) {
    console.error("Workers AI image request failed:", error?.message || error);
    throw new ApiError(503, "ai_image_unavailable", "A IA não conseguiu criar a imagem agora. Esta tentativa foi registrada na cota diária.", {
      used: Number(reservation.used_count), limit
    });
  }

  const bytes = imageBytesFromResult(result);
  if (!bytes) {
    console.warn("AI image response did not contain image bytes", {
      keys: result && typeof result === "object" ? Object.keys(result) : [],
      responseType: typeof result?.image
    });
    throw new ApiError(502, "ai_image_invalid_response", "A resposta da IA não trouxe uma imagem utilizável. Esta tentativa foi registrada na cota diária.", {
      used: Number(reservation.used_count), limit
    });
  }
  const contentType = imageContentType(bytes);
  if (!contentType) {
    const signature = Array.from(bytes.subarray(0, 12), byte => byte.toString(16).padStart(2, "0")).join("");
    console.warn("AI image response used an unsupported image format", { length: bytes.length, signature });
    throw new ApiError(502, "ai_image_invalid_format", "A IA retornou um formato de imagem não compatível. Esta tentativa foi registrada na cota diária.", {
      used: Number(reservation.used_count), limit
    });
  }

  const imageId = crypto.randomUUID();
  const objectKey = `creative-images/${creative.id}/v${creative.current_version}.${imageExtension(contentType)}`;
  await env.ASSETS.put(objectKey, bytes, {
    httpMetadata: { contentType, cacheControl: "private, no-store" },
    customMetadata: { creativeId: creative.id, version: String(creative.current_version) }
  });
  try {
    await env.DB.prepare(`
      INSERT INTO creative_images (id, creative_id, version_number, object_key, content_type, model, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(creative_id, version_number) DO NOTHING
    `).bind(imageId, creative.id, creative.current_version, objectKey, contentType, IMAGE_MODEL, user.id).run();
  } catch (error) {
    await env.ASSETS.delete(objectKey).catch(() => {});
    console.error("Could not save generated image metadata:", error?.message || error);
    throw new ApiError(503, "image_save_failed", "A imagem foi criada, mas não foi possível registrá-la no material. Tente novamente.");
  }
  const saved = await env.DB.prepare("SELECT id, creative_id, version_number FROM creative_images WHERE creative_id = ? AND version_number = ?")
    .bind(creative.id, creative.current_version).first();
  return {
    image: saved,
    usage: { used: Number(reservation.used_count), limit, model: IMAGE_MODEL, day }
  };
}

async function getCreativeImage(id, env) {
  if (!env.ASSETS) throw new ApiError(503, "image_storage_unavailable", "O armazenamento privado de imagens ainda não está configurado.");
  const row = await env.DB.prepare(`
    SELECT ci.object_key, ci.content_type FROM creative_images ci
    JOIN creatives x ON x.id = ci.creative_id AND x.current_version = ci.version_number
    WHERE x.id = ?
  `).bind(id).first();
  if (!row) throw new ApiError(404, "image_not_found", "Este material ainda não tem imagem gerada para a versão atual.");
  const object = await env.ASSETS.get(row.object_key);
  if (!object) throw new ApiError(404, "image_not_found", "A imagem desta versão não está disponível no armazenamento.");
  return new Response(object.body, { status: 200, headers: binaryHeaders("", row.content_type || "image/png") });
}

async function handle(request, env) {
  const origin = request.headers.get("origin") || "";
  if (!allowedOrigin(origin)) return json({ ok: false, error: "origin_not_allowed", message: "Origem não autorizada." }, 403, "");
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: headersFor(origin) });
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/health" && request.method === "GET") {
    requireConfig(env);
    await env.DB.prepare("SELECT 1 AS ok").first();
    return ok({ service: "motevolta-api", status: "ready", model: MODEL }, origin);
  }
  if (path === "/api/login" && request.method === "POST") {
    const result = await login(request, env);
    return ok(result, origin);
  }
  if (!path.startsWith("/api/")) throw new ApiError(404, "not_found", "Rota não encontrada.");
  const user = await authenticatedUser(request, env);
  if (path === "/api/bootstrap" && request.method === "GET") return ok(await bootstrap(env, user), origin);
  if (path === "/api/campaigns" && request.method === "POST") {
    requireRole(user, ["creator", "admin"]);
    return ok({ campaign: await createCampaign(await readJson(request), env, user) }, origin, 201);
  }
  const campaignMatch = path.match(/^\/api\/campaigns\/([^/]+)$/);
  if (campaignMatch && request.method === "PATCH") {
    requireRole(user, ["creator", "admin"]);
    return ok({ campaign: await updateCampaign(decodeURIComponent(campaignMatch[1]), await readJson(request), env) }, origin);
  }
  if (path === "/api/results" && request.method === "POST") {
    requireRole(user, ["creator", "admin"]);
    return ok({ result: await createResult(await readJson(request), env, user) }, origin, 201);
  }
  if (path === "/api/learnings" && request.method === "POST") {
    return ok({ learning: await saveLearning(await readJson(request), env, user) }, origin, 201);
  }
  if (path === "/api/creatives" && request.method === "POST") {
    return ok({ creative: await createCreative(await readJson(request), env, user) }, origin, 201);
  }
  if (path === "/api/generate" && request.method === "POST") {
    return ok(await generate(await readJson(request), env, user), origin, 201);
  }
  const creativeImageMatch = path.match(/^\/api\/creatives\/([^/]+)\/image$/);
  if (creativeImageMatch && request.method === "POST") {
    const result = await generateCreativeImage(decodeURIComponent(creativeImageMatch[1]), env, user);
    return ok(result, origin, 201);
  }
  if (creativeImageMatch && request.method === "GET") {
    const response = await getCreativeImage(decodeURIComponent(creativeImageMatch[1]), env);
    const imageHeaders = binaryHeaders(origin, response.headers.get("content-type") || "image/png");
    return new Response(response.body, { status: response.status, headers: imageHeaders });
  }
  const versionsMatch = path.match(/^\/api\/creatives\/([^/]+)\/versions$/);
  if (versionsMatch && request.method === "GET") {
    const id = decodeURIComponent(versionsMatch[1]);
    const creative = await env.DB.prepare("SELECT id FROM creatives WHERE id = ?").bind(id).first();
    if (!creative) throw new ApiError(404, "creative_not_found", "Material não encontrado.");
    const result = await env.DB.prepare("SELECT v.*, u.name AS editor_name FROM creative_versions v JOIN users u ON u.id = v.editor_id WHERE v.creative_id = ? ORDER BY v.version_number DESC").bind(id).all();
    return ok({ versions: result.results || [] }, origin);
  }
  const creativeStatusMatch = path.match(/^\/api\/creatives\/([^/]+)\/status$/);
  if (creativeStatusMatch && request.method === "PATCH") {
    return ok({ event: await transitionCreative(decodeURIComponent(creativeStatusMatch[1]), await readJson(request), env, user) }, origin);
  }
  const creativeMatch = path.match(/^\/api\/creatives\/([^/]+)$/);
  if (creativeMatch && request.method === "PATCH") {
    return ok({ creative: await saveCreativeVersion(decodeURIComponent(creativeMatch[1]), await readJson(request), env, user) }, origin);
  }
  throw new ApiError(404, "not_found", "Rota não encontrada.");
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      return fail(error, request.headers.get("origin") || "");
    }
  }
};
