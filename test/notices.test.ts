import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const plain = (file: string) => readFileSync(file, 'utf8').replace(/\s+/g, ' ').trim();

test('the notices carry the licence of every shipped package, word for word', () => {
  const notices = plain('public/THIRD-PARTY-NOTICES.txt');
  const files = [
    'emojilib/LICENSE', 'unicode-emoji-json/LICENSE', 'react/LICENSE', 'react-dom/LICENSE', 'next/license.md', '@swc/helpers/LICENSE',
    ...['react', 'react-dom', 'scheduler', 'react-server-dom-turbopack', 'process'].map((p) => `next/dist/compiled/${p}/LICENSE`),
    'peerjs/LICENSE', 'peerjs-js-binarypack/LICENSE', '@msgpack/msgpack/LICENSE', 'eventemitter3/LICENSE', 'webrtc-adapter/LICENSE.md', 'sdp/LICENSE',
  ];
  for (const f of files) assert.ok(notices.includes(plain(`node_modules/${f}`)), f);
});
