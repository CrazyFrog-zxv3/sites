import test from 'node:test';
import assert from 'node:assert/strict';
import {validateVideoUpload, createAccessToken, hashAccessToken, isValidRetentionDays, constantTimeEqual, parseByteRange, MAX_VIDEO_BYTES} from '../worker/security.js';

test('accepts supported video formats within the upload limit', () => {
  assert.equal(validateVideoUpload({type:'video/mp4', size:1024}).ok, true);
  assert.equal(validateVideoUpload({type:'video/webm', size:1024}).ok, true);
  assert.equal(validateVideoUpload({type:'video/quicktime', size:1024}).ok, true);
  assert.equal(validateVideoUpload({type:'video/mp4', size:MAX_VIDEO_BYTES}).ok, true);
});

test('rejects non-video files, empty files and oversized uploads', () => {
  assert.equal(validateVideoUpload({type:'image/jpeg', size:1024}).ok, false);
  assert.equal(validateVideoUpload({type:'video/mp4', size:MAX_VIDEO_BYTES + 1}).ok, false);
  assert.equal(validateVideoUpload({type:'video/mp4', size:0}).ok, false);
});

test('generates a high-entropy URL token and stores only its SHA-256 digest', async () => {
  const token = createAccessToken();
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal((await hashAccessToken(token)).length, 64);
  assert.notEqual(await hashAccessToken(token), token);
});

test('accepts only explicit retention periods between 7 and 365 days', () => {
  assert.equal(isValidRetentionDays('30'), true);
  assert.equal(isValidRetentionDays('7'), true);
  assert.equal(isValidRetentionDays('365'), true);
  assert.equal(isValidRetentionDays(''), false);
  assert.equal(isValidRetentionDays('6'), false);
  assert.equal(isValidRetentionDays('366'), false);
});

test('compares admin secrets without early character exit', () => {
  assert.equal(constantTimeEqual('secret-key', 'secret-key'), true);
  assert.equal(constantTimeEqual('secret-key', 'secret-kex'), false);
  assert.equal(constantTimeEqual('a', 'longer'), false);
});

test('parses normal and suffix HTTP byte ranges and rejects invalid ranges', () => {
  assert.deepEqual(parseByteRange('bytes=0-99', 1000), {start:0,end:99});
  assert.deepEqual(parseByteRange('bytes=900-', 1000), {start:900,end:999});
  assert.deepEqual(parseByteRange('bytes=-100', 1000), {start:900,end:999});
  assert.deepEqual(parseByteRange('bytes=1000-1200', 1000), {invalid:true});
  assert.equal(parseByteRange(null, 1000), null);
});
