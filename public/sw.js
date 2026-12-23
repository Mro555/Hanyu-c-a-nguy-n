/**
 * 汉语 của Nguyên — Offline-First Pure Service Worker (No bundler plugin required)
 *
 * Caching strategies:
 * 1) HTML / Navigation requests -> Network-First with Cache fallback (hanyu-shell-cache-v1)
 * 2) Static assets (JS, CSS, SVG, PNG, Fonts) -> Stale-While-Revalidate (hanyu-static-cache-v1)
 * 3) Audio MP3 (/audio/hsk3/, /audio/sbt/, /audio/hsk4/, /audio/bgm/) -> Cache-on-first-play
 *    with Range-request support for offline seeking & replay (hanyu-audio-cache-v1)
 * 4) Bypass (never cache): non-GET, /api/*, Gemini API, YouTube, dev HMR endpoints
 */

const SHELL_CACHE = 'hanyu-shell-cache-v1';
const STATIC_CACHE = 'hanyu-static-cache-v1';
const AUDIO_CACHE = 'hanyu-audio-cache-v1';
const ACTIVE_CACHES = [SHELL_CACHE, STATIC_CACHE, AUDIO_CACHE];

const CORE_SHELL_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

const BYPASS_HOST_PATTERNS = [
  'generativelanguage.googleapis.com',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'googlevideo.com',
  'ytimg.com',
  'i.ytimg.com',
  'youtube-nocookie.com',
  'doubleclick.net',
];

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

function hostMatchesList(hostname, list) {
  const lower = (hostname || '').toLowerCase();
  return list.some((entry) => lower === entry || lower.endsWith('.' + entry));
}

function isAudioAssetPath(pathname) {
  const lower = (pathname || '').toLowerCase();
  if (
    lower.startsWith('/audio/hsk3/') ||
    lower.startsWith('/audio/sbt/') ||
    lower.startsWith('/audio/hsk4/') ||
    lower.startsWith('/audio/bgm/')
  ) {
    return (
      lower.endsWith('.mp3') ||
      lower.endsWith('.wav') ||
      lower.endsWith('.ogg') ||
      lower.endsWith('.m4a') ||
      lower.endsWith('.json')
    );
  }
  return false;
}

function isStaticAssetPath(pathname) {
  const lower = (pathname || '').toLowerCase();
  return (
    lower.startsWith('/assets/') ||
    /\.(js|mjs|css|svg|png|jpg|jpeg|webp|ico|woff|woff2|ttf|otf|webmanifest)$/.test(lower) ||
    lower === '/manifest.json'
  );
}

function classifyRequest(request) {
  if (!request || request.method !== 'GET') return 'bypass';

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return 'bypass';
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return 'bypass';
  }

  const sameOrigin = url.origin === self.location.origin;

  // Never cache external APIs, Gemini, or YouTube
  if (hostMatchesList(url.hostname, BYPASS_HOST_PATTERNS)) {
    return 'bypass';
  }

  // Never cache local backend API or Vite dev HMR internals
  if (
    sameOrigin &&
    (url.pathname.startsWith('/api/') ||
      url.pathname.startsWith('/@vite') ||
      url.pathname.startsWith('/@react-refresh') ||
      url.pathname.startsWith('/@fs/') ||
      url.pathname.startsWith('/__vite') ||
      url.pathname.startsWith('/node_modules/'))
  ) {
    return 'bypass';
  }

  // Google Fonts stylesheets and font binaries
  if (!sameOrigin) {
    return hostMatchesList(url.hostname, FONT_HOSTS) ? 'static' : 'bypass';
  }

  // Same-origin audio lessons & BGM MP3
  if (isAudioAssetPath(url.pathname)) {
    return 'audio';
  }

  // HTML navigations
  const accept = request.headers.get('accept') || '';
  if (request.mode === 'navigate' || accept.includes('text/html')) {
    return 'navigation';
  }

  // Static app assets
  if (isStaticAssetPath(url.pathname)) {
    return 'static';
  }

  return 'bypass';
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          CORE_SHELL_URLS.map((assetUrl) =>
            cache.add(new Request(assetUrl, { cache: 'reload' }))
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => !ACTIVE_CACHES.includes(name))
            .map((oldName) => caches.delete(oldName))
        )
      )
      .then(() => self.clients.claim())
  );
});

async function handleNavigationRequest(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
      cache.put(request, networkResponse.clone()).catch(() => {});
      cache.put('/index.html', networkResponse.clone()).catch(() => {});
    }
    return networkResponse;
  } catch {
    const cachedMatch =
      (await cache.match(request)) ||
      (await cache.match('/index.html')) ||
      (await cache.match('/'));
    if (cachedMatch) {
      return cachedMatch;
    }
    return new Response(
      '<!doctype html><html lang="vi"><meta charset="utf-8"><title>汉语 của Nguyên · Offline</title><body style="font-family:sans-serif;padding:2rem;background:#0f172a;color:#f8fafc"><h1>📡 Đang học Offline</h1><p>Không thể tải trang mới khi mất mạng. Hãy quay lại bài học đã mở trước đó.</p></body></html>',
      {
        status: 503,
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      }
    );
  }
}

async function handleStaticRequest(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    return cached;
  }

  const networkResponse = await networkPromise;
  if (networkResponse) {
    return networkResponse;
  }

  return new Response('', { status: 504, statusText: 'Offline' });
}

async function buildRangeResponse(fullResponse, rangeHeader) {
  const buffer = await fullResponse.arrayBuffer();
  const totalBytes = buffer.byteLength;
  const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader || '');
  if (!match) {
    return new Response(buffer, {
      status: 200,
      headers: fullResponse.headers,
    });
  }

  const start = Number.parseInt(match[1], 10);
  const end = match[2] ? Math.min(Number.parseInt(match[2], 10), totalBytes - 1) : totalBytes - 1;

  if (Number.isNaN(start) || start >= totalBytes || end < start) {
    return new Response(null, {
      status: 416,
      headers: {
        'Content-Range': `bytes */${totalBytes}`,
      },
    });
  }

  const sliced = buffer.slice(start, end + 1);
  const headers = new Headers(fullResponse.headers);
  headers.set('Content-Range', `bytes ${start}-${end}/${totalBytes}`);
  headers.set('Content-Length', String(sliced.byteLength));
  headers.set('Accept-Ranges', 'bytes');

  return new Response(sliced, {
    status: 206,
    statusText: 'Partial Content',
    headers,
  });
}

async function handleAudioRequest(request) {
  const cache = await caches.open(AUDIO_CACHE);
  const cacheKey = new Request(request.url, { method: 'GET' });
  const rangeHeader = request.headers.get('range');

  const cachedFull = await cache.match(cacheKey);
  if (cachedFull) {
    if (rangeHeader) {
      return buildRangeResponse(cachedFull.clone(), rangeHeader);
    }
    return cachedFull;
  }

  try {
    const networkResponse = await fetch(request);

    if (networkResponse && networkResponse.status === 200) {
      cache.put(cacheKey, networkResponse.clone()).catch(() => {});
    } else if (networkResponse && networkResponse.status === 206 && rangeHeader) {
      // Cache the complete MP3 file in the background on first playback for offline replay
      fetch(cacheKey)
        .then((fullRes) => {
          if (fullRes && fullRes.status === 200) {
            return cache.put(cacheKey, fullRes);
          }
          return undefined;
        })
        .catch(() => {});
    }

    return networkResponse;
  } catch {
    return new Response('', { status: 504, statusText: 'Audio Unavailable Offline' });
  }
}

self.addEventListener('fetch', (event) => {
  const strategy = classifyRequest(event.request);
  if (strategy === 'bypass') return;

  if (strategy === 'navigation') {
    event.respondWith(handleNavigationRequest(event.request));
    return;
  }

  if (strategy === 'audio') {
    event.respondWith(handleAudioRequest(event.request));
    return;
  }

  if (strategy === 'static') {
    event.respondWith(handleStaticRequest(event.request));
  }
});
