import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySwRequest,
  getStaleCacheNames,
  resolveOfflineIndicator,
  SW_ACTIVE_CACHE_NAMES,
} from './pwaCaching';

const ORIGIN = 'https://hanyu-nguyen.app';

test('classifySwRequest uses network-first navigation strategy for HTML pages', () => {
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/`,
      origin: ORIGIN,
      mode: 'navigate',
    }),
    'navigation'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/index.html`,
      origin: ORIGIN,
      acceptHeader: 'text/html,application/xhtml+xml',
    }),
    'navigation'
  );
});

test('classifySwRequest caches static JS, CSS, SVG, PNG, manifest, and Google Fonts', () => {
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/assets/index-abc123.js`, origin: ORIGIN }),
    'static'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/assets/style-xyz.css`, origin: ORIGIN }),
    'static'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/icon.svg`, origin: ORIGIN }),
    'static'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/manifest.json`, origin: ORIGIN }),
    'static'
  );
  assert.equal(
    classifySwRequest({
      url: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro',
      origin: ORIGIN,
    }),
    'static'
  );
  assert.equal(
    classifySwRequest({
      url: 'https://fonts.gstatic.com/s/notosanssc/v1/font.woff2',
      origin: ORIGIN,
    }),
    'static'
  );
});

test('classifySwRequest routes textbook, SBT, HSK4, and BGM audio to dedicated audio cache', () => {
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/audio/hsk3/lesson1_text1.mp3`, origin: ORIGIN }),
    'audio'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/audio/sbt/sbt_l1_q1.mp3`, origin: ORIGIN }),
    'audio'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/audio/hsk4/lesson1_text1.mp3`, origin: ORIGIN }),
    'audio'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/audio/bgm/track1.mp3`, origin: ORIGIN }),
    'audio'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/audio/bgm/playlist.json`, origin: ORIGIN }),
    'audio'
  );
});

test('classifySwRequest bypasses /api/*, Gemini API, YouTube, non-GET, and Vite dev endpoints', () => {
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/api/ai-tutor`, origin: ORIGIN, method: 'POST' }),
    'bypass'
  );
  assert.equal(
    classifySwRequest({ url: `${ORIGIN}/api/health`, origin: ORIGIN, method: 'GET' }),
    'bypass'
  );
  assert.equal(
    classifySwRequest({
      url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini:generateContent',
      origin: ORIGIN,
    }),
    'bypass'
  );
  assert.equal(
    classifySwRequest({
      url: 'https://www.youtube.com/iframe_api',
      origin: ORIGIN,
    }),
    'bypass'
  );
  assert.equal(
    classifySwRequest({
      url: 'https://rr1---sn-abc.googlevideo.com/videoplayback',
      origin: ORIGIN,
    }),
    'bypass'
  );
  assert.equal(
    classifySwRequest({
      url: `${ORIGIN}/@vite/client`,
      origin: ORIGIN,
    }),
    'bypass'
  );
});

test('getStaleCacheNames returns only obsolete cache versions for cleanup', () => {
  const existing = [
    ...SW_ACTIVE_CACHE_NAMES,
    'hanyu-shell-cache-v0',
    'legacy-audio-v0',
  ];
  assert.deepEqual(getStaleCacheNames(existing), [
    'hanyu-shell-cache-v0',
    'legacy-audio-v0',
  ]);
});

test('resolveOfflineIndicator shows badge only when offline', () => {
  assert.deepEqual(resolveOfflineIndicator(true), {
    visible: false,
    label: '',
  });
  assert.deepEqual(resolveOfflineIndicator(false), {
    visible: true,
    label: 'Đang học Offline',
  });
});
