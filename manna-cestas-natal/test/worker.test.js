import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest, cleanupExpired } from '../worker/index.js';

function makeEnv() {
  const rows = new Map();
  const calls = [];
  const env = {
    ADMIN_TOKEN: 'admin-test',
    YOUTUBE_CLIENT_ID: 'cid',
    YOUTUBE_CLIENT_SECRET: 'secret',
    YOUTUBE_REFRESH_TOKEN: 'refresh',
    YOUTUBE_CHANNEL_ID: 'brand',
    FETCH: async (url, options = {}) => {
      calls.push({ url: String(url), options });
      if (String(url).includes('oauth2.googleapis.com/token')) return Response.json({ access_token: 'access' });
      if (String(url).includes('videos?part=')) return Response.json({ items: [{ id: 'abcdefghijk', snippet: { channelId: 'brand' }, status: { privacyStatus: 'unlisted' } }] });
      if (String(url).includes('videos?id=')) return new Response(null, { status: 204 });
      throw new Error('Unexpected URL: ' + url);
    },
    DB: {
      prepare(sql) {
        return {
          bind(...values) {
            return {
              async first() {
                if (sql.startsWith('SELECT id, youtube_video_id, display_name')) {
                  const [hash, now] = values;
                  return [...rows.values()].find(x => x.token_hash === hash && !x.revoked_at && x.expires_at > now) || null;
                }
                if (sql.startsWith('SELECT id,youtube_video_id')) return rows.get(values[0]) || null;
                return null;
              },
              async run() {
                if (sql.startsWith('INSERT')) {
                  const [id, token_hash, youtube_video_id, display_name, note, created_at, expires_at] = values;
                  rows.set(id, { id, token_hash, youtube_video_id, display_name, note, created_at, expires_at, revoked_at: null });
                } else if (sql.startsWith('UPDATE')) {
                  const row = rows.get(values[1]);
                  if (row) row.revoked_at = values[0];
                } else if (sql.startsWith('DELETE')) {
                  rows.delete(values[0]);
                }
                return { success: true };
              },
              async all() {
                return { results: [...rows.values()].filter(x => x.expires_at <= values[0] || x.revoked_at !== null) };
              },
            };
          },
        };
      },
    },
    ASSETS: {
      async fetch() {
        return new Response('<title>page</title>', { headers: { 'Content-Type': 'text/html' } });
      },
    },
  };
  return { env, rows, calls };
}

test('requires administrative authentication', async () => {
  const { env } = makeEnv();
  const response = await handleRequest(new Request('https://m.test/api/admin/messages', { method: 'POST' }), env);
  assert.equal(response.status, 401);
});

test('creates a private QR record only for an unlisted video on the brand channel with 90-day retention', async () => {
  const { env, rows, calls } = makeEnv();
  const response = await handleRequest(new Request('https://m.test/api/admin/messages', {
    method: 'POST',
    headers: { Authorization: 'Bearer admin-test', 'Content-Type': 'application/json' },
    body: JSON.stringify({ displayName: 'Ana', note: 'Com carinho', youtubeUrl: 'https://youtu.be/abcdefghijk', consent: true }),
  }), env);
  assert.equal(response.status, 200);
  const data = await response.json();
  const row = [...rows.values()][0];
  assert.match(data.url, /^https:\/\/m\.test\/mensagem\/[a-f0-9]{64}$/);
  assert.equal(row.expires_at - row.created_at, 90 * 86400000);
  assert.equal(row.youtube_video_id, 'abcdefghijk');
  assert.notEqual(data.url.split('/').at(-1), row.token_hash);
  assert.ok(calls.some(x => x.url.includes('videos?part=')));
  const token = data.url.split('/').at(-1);
  const metadata = await handleRequest(new Request('https://m.test/api/messages/' + token), env);
  assert.equal((await metadata.json()).embedUrl, 'https://www.youtube-nocookie.com/embed/abcdefghijk?rel=0');
});

test('rejects videos that are private or from another channel', async () => {
  const { env, rows } = makeEnv();
  env.FETCH = async url => String(url).includes('oauth2.googleapis.com')
    ? Response.json({ access_token: 'access' })
    : Response.json({ items: [{ id: 'abcdefghijk', snippet: { channelId: 'other' }, status: { privacyStatus: 'private' } }] });
  const response = await handleRequest(new Request('https://m.test/api/admin/messages', {
    method: 'POST',
    headers: { Authorization: 'Bearer admin-test', 'Content-Type': 'application/json' },
    body: JSON.stringify({ displayName: 'Ana', youtubeUrl: 'https://youtu.be/abcdefghijk', consent: true }),
  }), env);
  assert.equal(response.status, 400);
  assert.equal(rows.size, 0);
});

test('revokes the QR immediately and deletes the YouTube video', async () => {
  const { env, rows } = makeEnv();
  const id = '12345678-1234-1234-1234-123456789012';
  rows.set(id, { id, youtube_video_id: 'abcdefghijk', expires_at: Date.now() + 10000, revoked_at: null });
  const response = await handleRequest(new Request('https://m.test/api/admin/messages/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer admin-test' },
  }), env);
  assert.deepEqual(await response.json(), { removed: true, youtubeDeleted: true });
  assert.equal(rows.size, 0);
});

test('deletes expired YouTube videos before removing their D1 records', async () => {
  const { env, rows, calls } = makeEnv();
  rows.set('expired', { id: 'expired', youtube_video_id: 'abcdefghijk', expires_at: Date.now() - 1, revoked_at: null });
  assert.deepEqual(await cleanupExpired(env), { removed: 1, pending: 0 });
  assert.equal(rows.size, 0);
  assert.ok(calls.some(x => x.options.method === 'DELETE'));
});
