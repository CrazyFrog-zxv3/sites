import {
  createAccessToken,
  hashAccessToken,
  validateVideoUpload,
  isValidRetentionDays,
  constantTimeEqual,
  parseByteRange,
} from './security.js';

const PRIVATE_HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...PRIVATE_HEADERS, ...extraHeaders },
  });
}

function htmlError(title, message, status = 404) {
  const safeTitle = String(title).replace(/[&<>"']/g, '');
  const safeMessage = String(message).replace(/[&<>"']/g, '');
  return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle} | Mannas Cestas</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#fffaf5;color:#4b2028;font:16px Arial,sans-serif;text-align:center"><main style="padding:32px;max-width:420px"><p style="font-size:12px;letter-spacing:.2em">MANNAS CESTAS</p><h1>${safeTitle}</h1><p>${safeMessage}</p></main></body></html>`, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', ...PRIVATE_HEADERS },
  });
}

function isAdmin(request, env) {
  const configured = env.ADMIN_TOKEN;
  const supplied = request.headers.get('Authorization') || '';
  if (!configured || !supplied.startsWith('Bearer ')) return false;
  return constantTimeEqual(supplied.slice(7), configured);
}

async function findMessageByToken(token, env) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const digest = await hashAccessToken(token);
  const now = Date.now();
  return env.DB.prepare(
    'SELECT id, object_key, display_name, note, content_type, file_size, created_at, expires_at FROM messages WHERE token_hash = ? AND revoked_at IS NULL AND expires_at > ? LIMIT 1'
  ).bind(digest, now).first();
}

async function createMessage(request, env) {
  if (!isAdmin(request, env)) return json({ error: 'Acesso administrativo não autorizado.' }, 401);
  const form = await request.formData();
  const file = form.get('video');
  const validation = validateVideoUpload(file);
  if (!validation.ok) return json({ error: validation.reason }, 400);

  const displayName = String(form.get('displayName') || '').trim().slice(0, 80);
  const note = String(form.get('note') || '').trim().slice(0, 500);
  const retentionDays = String(form.get('retentionDays') || '');
  const consent = form.get('consent') === 'on';
  if (!displayName) return json({ error: 'Informe o nome de quem receberá a mensagem.' }, 400);
  if (!isValidRetentionDays(retentionDays)) return json({ error: 'Escolha um prazo de retenção entre 7 e 365 dias.' }, 400);
  if (!consent) return json({ error: 'Confirme a autorização para compartilhar este vídeo.' }, 400);

  const token = createAccessToken();
  const digest = await hashAccessToken(token);
  const id = crypto.randomUUID();
  const objectKey = `private-messages/${id}`;
  const createdAt = Date.now();
  const expiresAt = createdAt + Number(retentionDays) * 24 * 60 * 60 * 1000;

  await env.VIDEOS.put(objectKey, file.stream(), {
    httpMetadata: { contentType: file.type },
    customMetadata: { messageId: id },
  });
  try {
    await env.DB.prepare(
      'INSERT INTO messages (id, token_hash, object_key, display_name, note, content_type, file_size, created_at, expires_at, revoked_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)'
    ).bind(id, digest, objectKey, displayName, note, file.type, file.size, createdAt, expiresAt).run();
  } catch (error) {
    await env.VIDEOS.delete(objectKey);
    throw error;
  }

  const url = new URL(`/mensagem/${token}`, request.url).toString();
  return json({ id, url, expiresAt, displayName });
}

async function serveVideo(request, message, env) {
  const range = parseByteRange(request.headers.get('Range'), message.file_size);
  if (range?.invalid) {
    return new Response(null, {
      status: 416,
      headers: { ...PRIVATE_HEADERS, 'Content-Range': `bytes */${message.file_size}`, 'Accept-Ranges': 'bytes' },
    });
  }
  const options = range ? { range: { offset: range.start, length: range.end - range.start + 1 } } : undefined;
  const object = await env.VIDEOS.get(message.object_key, options);
  if (!object) return json({ error: 'Vídeo indisponível.' }, 404);

  const headers = new Headers(PRIVATE_HEADERS);
  headers.set('Content-Type', message.content_type);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Content-Length', String(range ? range.end - range.start + 1 : message.file_size));
  headers.set('Content-Disposition', 'inline');
  if (range) headers.set('Content-Range', `bytes ${range.start}-${range.end}/${message.file_size}`);
  return new Response(object.body, { status: range ? 206 : 200, headers });
}

async function deleteMessage(id, env) {
  const record = await env.DB.prepare('SELECT id, object_key FROM messages WHERE id = ? LIMIT 1').bind(id).first();
  if (!record) return false;
  await env.VIDEOS.delete(record.object_key);
  await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(id).run();
  return true;
}

export async function cleanupExpired(env) {
  const expired = await env.DB.prepare('SELECT id FROM messages WHERE expires_at <= ?').bind(Date.now()).all();
  let removed = 0;
  for (const row of expired.results || []) if (await deleteMessage(row.id, env)) removed += 1;
  return removed;
}

async function adminApi(request, url, env) {
  if (!isAdmin(request, env)) return json({ error: 'Acesso administrativo não autorizado.' }, 401);
  if (request.method === 'POST' && url.pathname === '/api/admin/messages') return createMessage(request, env);
  if (request.method === 'POST' && url.pathname === '/api/admin/cleanup') {
    return json({ removed: await cleanupExpired(env) });
  }
  const deleteMatch = /^\/api\/admin\/messages\/([a-f0-9-]{36})$/.exec(url.pathname);
  if (request.method === 'DELETE' && deleteMatch) {
    const removed = await deleteMessage(deleteMatch[1], env);
    return json({ removed }, removed ? 200 : 404);
  }
  return json({ error: 'Rota administrativa não encontrada.' }, 404);
}

export async function handleRequest(request, env) {
  const url = new URL(request.url);
  if (url.pathname === '/robots.txt') {
    return new Response('User-agent: *\nDisallow: /mensagem/\nDisallow: /gestao\nDisallow: /api/\n', {
      headers: { 'Content-Type': 'text/plain; charset=utf-8', ...PRIVATE_HEADERS },
    });
  }
  if (url.pathname === '/gestao') return Response.redirect(new URL('/gestao/', request.url), 308);
  if (url.pathname === '/gestao/') {
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(PRIVATE_HEADERS)) headers.set(key, value);
    headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    return new Response(response.body, { status: response.status, headers });
  }
  if (url.pathname.startsWith('/api/admin/')) return adminApi(request, url, env);

  const videoMatch = /^\/api\/messages\/([a-f0-9]{64})\/video$/.exec(url.pathname);
  if (request.method === 'GET' && videoMatch) {
    const message = await findMessageByToken(videoMatch[1], env);
    if (!message) return json({ error: 'Esta mensagem não está disponível.' }, 404);
    return serveVideo(request, message, env);
  }

  const messageApiMatch = /^\/api\/messages\/([a-f0-9]{64})$/.exec(url.pathname);
  if (request.method === 'GET' && messageApiMatch) {
    const message = await findMessageByToken(messageApiMatch[1], env);
    if (!message) return json({ error: 'Esta mensagem não está disponível.' }, 404);
    return json({ displayName: message.display_name, note: message.note, videoUrl: `/api/messages/${messageApiMatch[1]}/video` });
  }

  const pageMatch = /^\/mensagem\/([a-f0-9]{64})\/?$/.exec(url.pathname);
  if (request.method === 'GET' && pageMatch) {
    const message = await findMessageByToken(pageMatch[1], env);
    if (!message) return htmlError('Mensagem não encontrada', 'Este link pode ter expirado ou sido desativado. Fale com quem enviou o presente.');
    const response = await env.ASSETS.fetch(new Request(new URL('/mensagem/index.html', request.url)));
    const headers = new Headers(response.headers);
    for (const [key, value] of Object.entries(PRIVATE_HEADERS)) headers.set(key, value);
    headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
    return new Response(response.body, { status: response.status, headers });
  }

  return env.ASSETS.fetch(request);
}

export default {
  fetch: handleRequest,
  scheduled(_controller, env, context) {
    context.waitUntil(cleanupExpired(env));
  },
};
