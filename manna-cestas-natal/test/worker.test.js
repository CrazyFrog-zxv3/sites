import test from 'node:test';
import assert from 'node:assert/strict';
import {handleRequest, cleanupExpired} from '../worker/index.js';

function makeEnv() {
  const records = new Map();
  const objects = new Map();
  const env = {
    ADMIN_TOKEN: 'test-admin-secret',
    DB: {
      prepare(sql) {
        return { bind(...values) {
          return {
            async first() {
              if (sql.startsWith('SELECT id, object_key, display_name')) {
                const [hash, now] = values;
                return [...records.values()].find(row => row.token_hash === hash && row.revoked_at === null && row.expires_at > now) || null;
              }
              if (sql.startsWith('SELECT id, object_key FROM messages')) return records.get(values[0]) || null;
              return null;
            },
            async run() {
              if (sql.startsWith('INSERT INTO messages')) {
                const [id, token_hash, object_key, display_name, note, content_type, file_size, created_at, expires_at] = values;
                records.set(id, {id, token_hash, object_key, display_name, note, content_type, file_size, created_at, expires_at, revoked_at:null});
              }
              if (sql.startsWith('DELETE FROM messages')) records.delete(values[0]);
              return {success:true};
            },
            async all() { return {results:[...records.values()].filter(row => row.expires_at <= values[0])}; },
          };
        }};
      },
    },
    VIDEOS: {
      async put(key, stream) { objects.set(key, stream); },
      async get(key) { return objects.has(key) ? {body:new Blob([new Uint8Array([0,1,2])]).stream()} : null; },
      async delete(key) { objects.delete(key); },
    },
    ASSETS: { async fetch() { return new Response('<!doctype html><title>Message</title>', {headers:{'Content-Type':'text/html'}}); } },
  };
  return {env, records, objects};
}

test('blocks admin upload when the admin token is missing or incorrect', async () => {
  const {env} = makeEnv();
  const response = await handleRequest(new Request('https://mannas.example/api/admin/messages', {method:'POST'}), env);
  assert.equal(response.status, 401);
  const wrong = await handleRequest(new Request('https://mannas.example/api/admin/cleanup', {method:'POST',headers:{Authorization:'Bearer wrong'}}), env);
  assert.equal(wrong.status, 401);
});

test('does not reveal whether an arbitrary private message token exists', async () => {
  const {env} = makeEnv();
  const response = await handleRequest(new Request(`https://mannas.example/api/messages/${'a'.repeat(64)}`), env);
  assert.equal(response.status, 404);
  assert.match(response.headers.get('Cache-Control'), /no-store/);
  assert.match(response.headers.get('X-Robots-Tag'), /noindex/);
});

test('creates a private message, stores only the token hash and returns its QR destination', async () => {
  const {env, records, objects} = makeEnv();
  const form = new FormData();
  form.set('displayName', 'Ana');
  form.set('note', 'Com carinho');
  form.set('retentionDays', '30');
  form.set('consent', 'on');
  form.set('video', new File([new Uint8Array([0,1,2])], 'video.mp4', {type:'video/mp4'}));
  const response = await handleRequest(new Request('https://mannas.example/api/admin/messages', {method:'POST',headers:{Authorization:'Bearer test-admin-secret'},body:form}), env);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.match(data.url, /^https:\/\/mannas\.example\/mensagem\/[a-f0-9]{64}$/);
  assert.equal(records.size, 1);
  assert.equal(objects.size, 1);
  const saved = [...records.values()][0];
  assert.equal(saved.display_name, 'Ana');
  assert.equal(saved.note, 'Com carinho');
  assert.equal(saved.token_hash.length, 64);
  assert.equal(data.url.endsWith(saved.token_hash), false);

  const token = data.url.split('/').at(-1);
  const page = await handleRequest(new Request(data.url), env);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('X-Robots-Tag'), /noindex/);
  assert.match(page.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);

  const metadata = await handleRequest(new Request(`https://mannas.example/api/messages/${token}`), env);
  assert.deepEqual(await metadata.json(), {displayName:'Ana', note:'Com carinho', videoUrl:`/api/messages/${token}/video`});

  const video = await handleRequest(new Request(`https://mannas.example/api/messages/${token}/video`, {headers:{Range:'bytes=0-1'}}), env);
  assert.equal(video.status, 206);
  assert.equal(video.headers.get('Content-Range'), 'bytes 0-1/3');
  assert.match(video.headers.get('Cache-Control'), /no-store/);

  const deleted = await handleRequest(new Request(`https://mannas.example/api/admin/messages/${data.id}`, {method:'DELETE',headers:{Authorization:'Bearer test-admin-secret'}}), env);
  assert.deepEqual(await deleted.json(), {removed:true});
  assert.equal(records.size, 0);
  assert.equal(objects.size, 0);
  const afterDelete = await handleRequest(new Request(`https://mannas.example/api/messages/${token}`), env);
  assert.equal(afterDelete.status, 404);
});

test('rejects upload without explicit consent or retention', async () => {
  const {env, records} = makeEnv();
  const form = new FormData();
  form.set('displayName', 'Ana');
  form.set('video', new File([new Uint8Array([1])], 'video.mp4', {type:'video/mp4'}));
  const response = await handleRequest(new Request('https://mannas.example/api/admin/messages', {method:'POST',headers:{Authorization:'Bearer test-admin-secret'},body:form}), env);
  assert.equal(response.status, 400);
  assert.equal(records.size, 0);
});


test('automatically removes expired message records and their private video objects', async () => {
  const {env, records, objects} = makeEnv();
  records.set('expired-id', {id:'expired-id', object_key:'private-messages/expired-id', expires_at:Date.now()-1000, revoked_at:null});
  objects.set('private-messages/expired-id', new Blob(['expired']).stream());
  const removed = await cleanupExpired(env);
  assert.equal(removed, 1);
  assert.equal(records.has('expired-id'), false);
  assert.equal(objects.has('private-messages/expired-id'), false);
});
