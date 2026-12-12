import test from 'node:test';
import assert from 'node:assert/strict';
import {createAccessToken,hashAccessToken,constantTimeEqual,parseYouTubeVideoId} from '../worker/security.js';
test('creates a 256-bit token and hashes it',async()=>{const t=createAccessToken();assert.match(t,/^[a-f0-9]{64}$/);assert.notEqual(await hashAccessToken(t),t);});
test('compares secrets safely',()=>{assert.equal(constantTimeEqual('secret','secret'),true);assert.equal(constantTimeEqual('secret','secrex'),false);assert.equal(constantTimeEqual('a','longer'),false);});
test('accepts supported YouTube link forms only',()=>{assert.equal(parseYouTubeVideoId('https://youtu.be/abcdefghijk'),'abcdefghijk');assert.equal(parseYouTubeVideoId('https://www.youtube.com/watch?v=abcdefghijk'),'abcdefghijk');assert.equal(parseYouTubeVideoId('https://youtube.com/shorts/abcdefghijk'),'abcdefghijk');assert.equal(parseYouTubeVideoId('https://evil.example/watch?v=abcdefghijk'),null);assert.equal(parseYouTubeVideoId('https://youtube.com/watch?v=bad'),null);});
