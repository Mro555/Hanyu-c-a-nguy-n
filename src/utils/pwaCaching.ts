/**
 * Pure PWA caching & offline status classification helpers.
 * Mirrors the exact routing logic in /public/sw.js so it can be unit-tested cleanly.
 */

export type SwCacheStrategy = 'bypass' | 'navigation' | 'audio' | 'static';

export const SW_ACTIVE_CACHE_NAMES = [
  'hanyu-shell-cache-v1',
  'hanyu-static-cache-v1',
  'hanyu-audio-cache-v1',
] as const;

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
] as const;

const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'] as const;

function hostMatchesList(hostname: string, list: readonly string[]): boolean {
  const lower = hostname.toLowerCase();
  return list.some((entry) => lower === entry || lower.endsWith(`.${entry}`));
}

export function isCachedAudioPath(pathname: string): boolean {
  const lower = pathname.toLowerCase();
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

export function isStaticAssetPath(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  return (
    lower.startsWith('/assets/') ||
    /\.(js|mjs|css|svg|png|jpg|jpeg|webp|ico|woff|woff2|ttf|otf|webmanifest)$/.test(
      lower
    ) ||
    lower === '/manifest.json'
  );
}

export interface SwRequestDescriptor {
  url: string;
  origin: string;
  method?: string;
  mode?: string;
  acceptHeader?: string;
}

export function classifySwRequest(desc: SwRequestDescriptor): SwCacheStrategy {
  const method = (desc.method ?? 'GET').toUpperCase();
  if (method !== 'GET') return 'bypass';

  let parsed: URL;
  try {
    parsed = new URL(desc.url, desc.origin);
  } catch {
    return 'bypass';
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return 'bypass';
  }

  const sameOrigin = parsed.origin === desc.origin;

  if (hostMatchesList(parsed.hostname, BYPASS_HOST_PATTERNS)) {
    return 'bypass';
  }

  if (
    sameOrigin &&
    (parsed.pathname.startsWith('/api/') ||
      parsed.pathname.startsWith('/@vite') ||
      parsed.pathname.startsWith('/@react-refresh') ||
      parsed.pathname.startsWith('/@fs/') ||
      parsed.pathname.startsWith('/__vite') ||
      parsed.pathname.startsWith('/node_modules/'))
  ) {
    return 'bypass';
  }

  if (!sameOrigin) {
    return hostMatchesList(parsed.hostname, FONT_HOSTS) ? 'static' : 'bypass';
  }

  if (isCachedAudioPath(parsed.pathname)) {
    return 'audio';
  }

  const accept = (desc.acceptHeader ?? '').toLowerCase();
  if (desc.mode === 'navigate' || accept.includes('text/html')) {
    return 'navigation';
  }

  if (isStaticAssetPath(parsed.pathname)) {
    return 'static';
  }

  return 'bypass';
}

export function getStaleCacheNames(
  existingCacheNames: readonly string[],
  activeCacheNames: readonly string[] = SW_ACTIVE_CACHE_NAMES
): string[] {
  const activeSet = new Set(activeCacheNames);
  return existingCacheNames.filter((name) => !activeSet.has(name));
}

export interface OfflineStatusIndicator {
  visible: boolean;
  label: string;
}

export function resolveOfflineIndicator(isOnline: boolean): OfflineStatusIndicator {
  if (isOnline) {
    return { visible: false, label: '' };
  }
  return {
    visible: true,
    label: 'Đang học Offline',
  };
}
