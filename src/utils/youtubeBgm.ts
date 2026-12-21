/**
 * YouTube IFrame Player API background-music controller & pure URL/playlist helpers.
 * Supports all YouTube URL formats, 2-layer infinite looping (playerVars + ENDED handler),
 * persistent hidden 1x1 host (never display:none), volume sync, auto-ducking, and friendly errors.
 */

import { BGM_DUCK_FACTOR, BgmLoopMode, clampBgmVolume } from './bgmPlayer';

export const YOUTUBE_FAVORITES_STORAGE_KEY = 'bgm_youtube_favorites';
export const YOUTUBE_ACTIVE_ID_STORAGE_KEY = 'bgm_youtube_active_id';
export const YOUTUBE_HOST_ELEMENT_ID = 'yt-bgm-host';

const VIDEO_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

export interface YoutubeBgmTrack {
  id: string;
  videoId: string;
  title: string;
  url: string;
}

/**
 * Extracts a strict 11-character YouTube videoId from any standard YouTube link:
 * - https://www.youtube.com/watch?v=...
 * - https://music.youtube.com/watch?v=...
 * - https://m.youtube.com/watch?v=...
 * - https://youtu.be/...
 * - https://www.youtube.com/shorts/...
 * - https://www.youtube.com/embed/...
 * - https://www.youtube.com/live/...
 * - Or a raw 11-character video ID
 */
export function extractYoutubeVideoId(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Raw 11-char videoId
  if (VIDEO_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  let candidateUrl = trimmed;
  if (!/^https?:\/\//i.test(candidateUrl)) {
    if (
      /^(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(
        candidateUrl
      )
    ) {
      candidateUrl = `https://${candidateUrl}`;
    } else {
      return null;
    }
  }

  let parsed: URL;
  try {
    parsed = new URL(candidateUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  // Short link: youtu.be/<id>
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    const firstSeg = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
    return VIDEO_ID_REGEX.test(firstSeg) ? firstSeg : null;
  }

  // Standard watch URL: ?v=<id>
  const vParam = parsed.searchParams.get('v')?.trim() ?? '';
  if (VIDEO_ID_REGEX.test(vParam)) {
    return vParam;
  }

  // Path-based formats: /shorts/<id>, /embed/<id>, /live/<id>, /v/<id>
  const segments = parsed.pathname.split('/').filter(Boolean);
  if (
    segments.length >= 2 &&
    ['shorts', 'embed', 'live', 'v'].includes(segments[0].toLowerCase())
  ) {
    const id = segments[1].trim();
    return VIDEO_ID_REGEX.test(id) ? id : null;
  }

  return null;
}

export function buildYoutubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function formatYoutubeDefaultTitle(existingCount: number): string {
  const safeCount = Number.isFinite(existingCount) && existingCount >= 0
    ? Math.floor(existingCount)
    : 0;
  return `Nhạc YouTube #${safeCount + 1}`;
}

export function parseYoutubeFavoritesJson(raw: string | null): YoutubeBgmTrack[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const result: YoutubeBgmTrack[] = [];
    const seenVideoIds = new Set<string>();

    for (let i = 0; i < data.length; i++) {
      const item = data[i];
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      const videoId =
        typeof rec.videoId === 'string'
          ? extractYoutubeVideoId(rec.videoId)
          : typeof rec.url === 'string'
            ? extractYoutubeVideoId(rec.url)
            : null;
      if (!videoId || seenVideoIds.has(videoId)) continue;
      seenVideoIds.add(videoId);

      const id =
        typeof rec.id === 'string' && rec.id.trim().length > 0
          ? rec.id.trim()
          : `yt-${videoId}`;
      const title =
        typeof rec.title === 'string' && rec.title.trim().length > 0
          ? rec.title.trim()
          : formatYoutubeDefaultTitle(result.length);
      const url = buildYoutubeWatchUrl(videoId);

      result.push({ id, videoId, title, url });
    }
    return result;
  } catch {
    return [];
  }
}

export function formatYoutubePlayerError(errorCode: number): string {
  if (errorCode === 101 || errorCode === 150) {
    return 'Video này bị chủ kênh chặn phát nhúng, hãy thử link YouTube khác nhé!';
  }
  if (errorCode === 100) {
    return 'Không tìm thấy video YouTube này (đã xóa hoặc đặt riêng tư).';
  }
  if (errorCode === 2) {
    return 'Link YouTube không hợp lệ, hãy kiểm tra lại nhé!';
  }
  return 'Không thể phát video YouTube này, hãy thử link YouTube khác nhé!';
}

export function computeYoutubeVolumeInt(
  userVolume: number,
  isDucked: boolean
): number {
  const base = clampBgmVolume(userVolume);
  const eff = isDucked ? base * BGM_DUCK_FACTOR : base;
  return Math.max(0, Math.min(100, Math.round(eff * 100)));
}

// Minimal TypeScript surface for YouTube IFrame Player API
export interface YtPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo?: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (volume: number) => void;
  setLoop?: (loopPlaylists: boolean) => void;
  loadVideoById: (
    videoIdOrOptions:
      | string
      | { videoId: string; startSeconds?: number }
  ) => void;
  getPlayerState?: () => number;
  destroy?: () => void;
}

interface YtNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      height?: string | number;
      width?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YtPlayerInstance }) => void;
        onStateChange?: (event: {
          data: number;
          target: YtPlayerInstance;
        }) => void;
        onError?: (event: { data: number; target: YtPlayerInstance }) => void;
      };
    }
  ) => YtPlayerInstance;
  PlayerState?: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

type YoutubeWindow = Window & {
  YT?: YtNamespace;
  onYouTubeIframeAPIReady?: () => void;
};

let ytApiLoadPromise: Promise<YtNamespace> | null = null;

export function loadYoutubeIframeApi(): Promise<YtNamespace> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('YouTube API requires browser environment'));
  }
  const win = window as YoutubeWindow;
  if (win.YT && typeof win.YT.Player === 'function') {
    return Promise.resolve(win.YT);
  }
  if (ytApiLoadPromise) {
    return ytApiLoadPromise;
  }

  ytApiLoadPromise = new Promise<YtNamespace>((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      ytApiLoadPromise = null;
      reject(new Error('Timed out loading YouTube IFrame API'));
    }, 15000);

    const finish = () => {
      window.clearTimeout(timeoutId);
      if (win.YT && typeof win.YT.Player === 'function') {
        resolve(win.YT);
      } else {
        ytApiLoadPromise = null;
        reject(new Error('YouTube IFrame API unavailable'));
      }
    };

    const prevReady = win.onYouTubeIframeAPIReady;
    win.onYouTubeIframeAPIReady = () => {
      try {
        prevReady?.();
      } catch {
        // ignore external callback errors
      }
      finish();
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src*="youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        window.clearTimeout(timeoutId);
        ytApiLoadPromise = null;
        reject(new Error('Failed to load YouTube IFrame API script'));
      };
      document.head.appendChild(script);
    }
  });

  return ytApiLoadPromise;
}

export interface YoutubeControllerCallbacks {
  onStateChange: (state: 'playing' | 'paused' | 'buffering') => void;
  onEnded: () => void;
  onError: (message: string) => void;
}

/**
 * Persistent off-screen YouTube IFrame player controller.
 * Mounts inside a valid 1x1 opacity:0 fixed element on document.body (never display:none)
 * so playback survives all React route/slide/curriculum transitions.
 */
export class YoutubeBgmController {
  private player: YtPlayerInstance | null = null;
  private isReady = false;
  private creating = false;
  private currentVideoId: string | null = null;
  private pendingVideoId: string | null = null;
  private pendingAutoPlay = false;
  private targetVolumeInt = 25;
  private loopMode: BgmLoopMode = 'single';
  private callbacks: YoutubeControllerCallbacks;

  constructor(callbacks: YoutubeControllerCallbacks) {
    this.callbacks = callbacks;
  }

  private ensureHostElement(): HTMLElement | null {
    if (typeof document === 'undefined') return null;
    let host = document.getElementById(YOUTUBE_HOST_ELEMENT_ID);
    if (!host) {
      host = document.createElement('div');
      host.id = YOUTUBE_HOST_ELEMENT_ID;
      host.setAttribute('aria-hidden', 'true');
      host.style.position = 'fixed';
      host.style.bottom = '0';
      host.style.right = '0';
      host.style.width = '1px';
      host.style.height = '1px';
      host.style.opacity = '0';
      host.style.pointerEvents = 'none';
      host.style.overflow = 'hidden';
      host.style.zIndex = '-1';
      document.body.appendChild(host);
    }
    return host;
  }

  public setLoopMode(mode: BgmLoopMode): void {
    this.loopMode = mode;
    if (this.player && this.isReady) {
      try {
        this.player.setLoop?.(mode === 'single');
      } catch {
        // ignore player method errors
      }
    }
  }

  public setVolume(volumeInt: number): void {
    const safe = Math.max(0, Math.min(100, Math.round(volumeInt)));
    this.targetVolumeInt = safe;
    if (this.player && this.isReady) {
      try {
        this.player.setVolume(safe);
      } catch {
        // ignore player volume errors
      }
    }
  }

  public async playVideo(videoId: string): Promise<void> {
    this.pendingVideoId = videoId;
    this.pendingAutoPlay = true;

    if (this.player && this.isReady) {
      this.applyLoadedVideo(videoId, true);
      return;
    }

    if (this.creating) return;
    await this.initPlayer(videoId);
  }

  public resume(): void {
    if (!this.currentVideoId && this.pendingVideoId) {
      void this.playVideo(this.pendingVideoId);
      return;
    }
    if (this.player && this.isReady) {
      try {
        this.player.setVolume(this.targetVolumeInt);
        this.player.playVideo();
      } catch {
        // ignore play errors
      }
    } else if (this.currentVideoId) {
      void this.playVideo(this.currentVideoId);
    }
  }

  public pause(): void {
    this.pendingAutoPlay = false;
    if (this.player && this.isReady) {
      try {
        this.player.pauseVideo();
      } catch {
        // ignore pause errors
      }
    }
  }

  public stop(): void {
    this.pendingAutoPlay = false;
    if (this.player && this.isReady) {
      try {
        this.player.pauseVideo();
      } catch {
        // ignore stop errors
      }
    }
  }

  private applyLoadedVideo(videoId: string, autoPlay: boolean): void {
    if (!this.player) return;
    try {
      this.player.setVolume(this.targetVolumeInt);
      if (this.currentVideoId === videoId) {
        if (autoPlay) {
          this.player.playVideo();
        }
      } else {
        this.currentVideoId = videoId;
        this.player.loadVideoById({ videoId, startSeconds: 0 });
        if (autoPlay) {
          this.player.playVideo();
        }
      }
    } catch {
      this.callbacks.onError(
        'Không thể phát video YouTube này, hãy thử link YouTube khác nhé!'
      );
    }
  }

  private async initPlayer(initialVideoId: string): Promise<void> {
    this.creating = true;
    this.callbacks.onStateChange('buffering');

    try {
      const YT = await loadYoutubeIframeApi();
      const host = this.ensureHostElement();
      if (!host) {
        this.creating = false;
        return;
      }

      // Create dedicated inner target element for YT.Player
      host.innerHTML = '';
      const targetEl = document.createElement('div');
      host.appendChild(targetEl);

      this.currentVideoId = initialVideoId;
      this.player = new YT.Player(targetEl, {
        width: '1',
        height: '1',
        videoId: initialVideoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          loop: 1,
          playlist: initialVideoId,
          origin:
            typeof window !== 'undefined' ? window.location.origin : undefined,
        } as Record<string, string | number>,
        events: {
          onReady: (event) => {
            this.isReady = true;
            this.creating = false;
            try {
              event.target.setVolume(this.targetVolumeInt);
              const desiredId = this.pendingVideoId ?? initialVideoId;
              if (this.pendingAutoPlay) {
                if (desiredId !== this.currentVideoId) {
                  this.currentVideoId = desiredId;
                  event.target.loadVideoById({
                    videoId: desiredId,
                    startSeconds: 0,
                  });
                }
                event.target.playVideo();
              }
            } catch {
              // ignore ready invocation errors
            }
          },
          onStateChange: (event) => {
            const ENDED = YT.PlayerState?.ENDED ?? 0;
            const PLAYING = YT.PlayerState?.PLAYING ?? 1;
            const PAUSED = YT.PlayerState?.PAUSED ?? 2;
            const BUFFERING = YT.PlayerState?.BUFFERING ?? 3;

            if (event.data === PLAYING) {
              try {
                event.target.setVolume(this.targetVolumeInt);
              } catch {
                // ignore
              }
              this.callbacks.onStateChange('playing');
            } else if (event.data === PAUSED) {
              this.callbacks.onStateChange('paused');
            } else if (event.data === BUFFERING) {
              this.callbacks.onStateChange('buffering');
            } else if (event.data === ENDED) {
              // Layer-2 infinite loop safety
              if (this.loopMode === 'single') {
                try {
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                } catch {
                  // ignore
                }
              } else {
                this.callbacks.onEnded();
              }
            }
          },
          onError: (event) => {
            this.creating = false;
            this.callbacks.onError(formatYoutubePlayerError(event.data));
          },
        },
      });
    } catch {
      this.creating = false;
      this.callbacks.onError(
        'Không thể tải trình phát YouTube. Hãy kiểm tra kết nối mạng hoặc thử nguồn MP3 GitHub!'
      );
    }
  }
}
