/**
 * Global Study Background Music (BGM) Engine supporting BOTH:
 *  1) YouTube links via YouTube IFrame Player API (2-layer infinite loop + saved favorites)
 *  2) Local/GitHub MP3 files via HTML5 <audio> + /audio/bgm/playlist.json auto-loading
 *
 * Features unified playback controls, mutual exclusion (no overlapping audio),
 * localStorage persistence, graceful error handling, and smart auto-ducking whenever
 * textbook audio, homework audio, or Chinese TTS plays.
 */

import {
  buildYoutubeWatchUrl,
  computeYoutubeVolumeInt,
  extractYoutubeVideoId,
  formatYoutubeDefaultTitle,
  parseYoutubeFavoritesJson,
  YOUTUBE_ACTIVE_ID_STORAGE_KEY,
  YOUTUBE_FAVORITES_STORAGE_KEY,
  YoutubeBgmController,
  YoutubeBgmTrack,
} from './youtubeBgm';

export type BgmLoopMode = 'single' | 'all';
export type BgmSourceMode = 'youtube' | 'mp3';

export interface BgmTrack {
  id: string;
  title: string;
  file: string;
  url: string;
}

export interface BgmPlayerSnapshot {
  sourceMode: BgmSourceMode;
  playingSource: BgmSourceMode | null;
  tracks: BgmTrack[];
  currentTrackId: string;
  youtubeTracks: YoutubeBgmTrack[];
  currentYoutubeTrack: YoutubeBgmTrack | null;
  isPlaying: boolean;
  isLoading: boolean;
  loopMode: BgmLoopMode;
  volume: number; // 0..1 user-selected target volume
  isDucked: boolean;
  errorMessage: string | null;
  youtubeErrorMessage: string | null;
  playlistSource: 'json' | 'default';
}

export const BGM_PLAYLIST_URL = '/audio/bgm/playlist.json';
export const BGM_BASE_PATH = '/audio/bgm/';
export const BGM_VOLUME_STORAGE_KEY = 'bgm_volume';
export const BGM_LOOP_MODE_STORAGE_KEY = 'bgm_loop_mode';
export const BGM_TRACK_ID_STORAGE_KEY = 'bgm_track_id';
export const BGM_SOURCE_MODE_STORAGE_KEY = 'bgm_source_mode';

export const DEFAULT_BGM_VOLUME = 0.25;
export const BGM_DUCK_FACTOR = 0.25;

export const DEFAULT_BGM_PLAYLIST: readonly BgmTrack[] = [
  { id: '1', title: 'Nhạc nền 1', file: 'track1.mp3', url: '/audio/bgm/track1.mp3' },
  { id: '2', title: 'Nhạc nền 2', file: 'track2.mp3', url: '/audio/bgm/track2.mp3' },
  { id: '3', title: 'Nhạc nền 3', file: 'track3.mp3', url: '/audio/bgm/track3.mp3' },
  { id: '4', title: 'Nhạc nền 4', file: 'track4.mp3', url: '/audio/bgm/track4.mp3' },
  { id: '5', title: 'Nhạc nền 5', file: 'track5.mp3', url: '/audio/bgm/track5.mp3' },
] as const;

export function normalizeBgmFileUrl(file: string): string {
  const trimmed = file.trim();
  if (!trimmed) return `${BGM_BASE_PATH}track1.mp3`;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  const cleanRel = trimmed.replace(/^\.?\//, '');
  return `${BGM_BASE_PATH}${cleanRel}`;
}

export function parseBgmPlaylistJson(raw: unknown): BgmTrack[] | null {
  if (!Array.isArray(raw)) return null;
  const parsed: BgmTrack[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    const file = typeof record.file === 'string' ? record.file.trim() : '';
    if (!file) continue;

    const rawId =
      typeof record.id === 'string' || typeof record.id === 'number'
        ? String(record.id).trim()
        : '';
    const id = rawId && !seenIds.has(rawId) ? rawId : `bgm-${i + 1}`;
    seenIds.add(id);

    const title =
      typeof record.title === 'string' && record.title.trim().length > 0
        ? record.title.trim()
        : `Nhạc nền ${parsed.length + 1}`;

    parsed.push({
      id,
      title,
      file,
      url: normalizeBgmFileUrl(file),
    });
  }

  return parsed.length > 0 ? parsed : null;
}

export function clampBgmVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_BGM_VOLUME;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

export function resolveBgmVolume(saved: string | null): number {
  if (saved === null || saved.trim() === '') return DEFAULT_BGM_VOLUME;
  const num = Number(saved);
  if (!Number.isFinite(num)) return DEFAULT_BGM_VOLUME;
  return clampBgmVolume(num);
}

export function resolveBgmLoopMode(saved: string | null): BgmLoopMode {
  if (saved === 'all') return 'all';
  return 'single';
}

export function resolveBgmSourceMode(saved: string | null): BgmSourceMode {
  if (saved === 'mp3') return 'mp3';
  return 'youtube';
}

export function getNextTrackIndex(
  currentIndex: number,
  total: number,
  delta: 1 | -1
): number {
  if (total <= 0) return 0;
  const safeIdx = Number.isFinite(currentIndex) ? Math.floor(currentIndex) : 0;
  return ((safeIdx + delta) % total + total) % total;
}

export function computeEffectiveBgmVolume(
  userVolume: number,
  isDucked: boolean
): number {
  const base = clampBgmVolume(userVolume);
  const raw = isDucked ? base * BGM_DUCK_FACTOR : base;
  return Math.max(0, Math.min(1, Number(raw.toFixed(4))));
}

export function formatMissingTrackMessage(track: Pick<BgmTrack, 'url'>): string {
  return `Chưa tìm thấy file ${track.url}`;
}

export interface YoutubeActionResult {
  ok: boolean;
  track?: YoutubeBgmTrack;
  error?: string;
}

type SnapshotListener = (snapshot: BgmPlayerSnapshot) => void;

class GlobalBgmPlayer {
  private audio: HTMLAudioElement | null = null;
  private ytController: YoutubeBgmController | null = null;

  private sourceMode: BgmSourceMode = 'youtube';
  private playingSource: BgmSourceMode | null = null;

  private tracks: BgmTrack[] = [...DEFAULT_BGM_PLAYLIST];
  private currentTrackId: string = DEFAULT_BGM_PLAYLIST[0].id;

  private youtubeTracks: YoutubeBgmTrack[] = [];
  private currentYoutubeTrack: YoutubeBgmTrack | null = null;

  private isPlaying = false;
  private isLoading = false;
  private loopMode: BgmLoopMode = 'single';
  private volume: number = DEFAULT_BGM_VOLUME;
  private errorMessage: string | null = null;
  private youtubeErrorMessage: string | null = null;
  private playlistSource: 'json' | 'default' = 'default';

  private duckSources = new Set<string>();
  private externalAudios = new Set<HTMLAudioElement>();
  private duckCheckTimer: ReturnType<typeof setInterval> | null = null;
  private volumeRampTimer: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<SnapshotListener>();
  private initialized = false;
  private playlistRequested = false;

  private ensureYoutubeController(): YoutubeBgmController {
    if (!this.ytController) {
      this.ytController = new YoutubeBgmController({
        onStateChange: (state) => {
          if (state === 'playing') {
            // Ensure MP3 stays paused whenever YouTube starts playing
            this.pauseMp3Silently();
            this.playingSource = 'youtube';
            this.isPlaying = true;
            this.isLoading = false;
            this.youtubeErrorMessage = null;
            this.applyTargetVolume(false);
            this.emit();
          } else if (state === 'buffering') {
            if (this.playingSource === 'youtube' || this.sourceMode === 'youtube') {
              this.isLoading = true;
              this.emit();
            }
          } else if (state === 'paused') {
            if (this.playingSource === 'youtube') {
              this.isPlaying = false;
              this.isLoading = false;
              this.emit();
            }
          }
        },
        onEnded: () => {
          if (this.playingSource !== 'youtube') return;
          if (this.loopMode === 'all' && this.youtubeTracks.length > 1) {
            this.stepYoutubeTrack(1, true);
          } else if (this.currentYoutubeTrack) {
            void this.ytController?.playVideo(this.currentYoutubeTrack.videoId);
          }
        },
        onError: (msg) => {
          if (this.playingSource === 'youtube') {
            this.isPlaying = false;
            this.playingSource = null;
          }
          this.isLoading = false;
          this.youtubeErrorMessage = msg;
          this.emit();
        },
      });
      this.ytController.setLoopMode(this.loopMode);
      this.ytController.setVolume(
        computeYoutubeVolumeInt(this.volume, this.isDucked())
      );
    }
    return this.ytController;
  }

  private ensureInitialized(): void {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    // Load persisted preferences
    try {
      this.volume = resolveBgmVolume(
        window.localStorage.getItem(BGM_VOLUME_STORAGE_KEY)
      );
      this.loopMode = resolveBgmLoopMode(
        window.localStorage.getItem(BGM_LOOP_MODE_STORAGE_KEY)
      );
      this.sourceMode = resolveBgmSourceMode(
        window.localStorage.getItem(BGM_SOURCE_MODE_STORAGE_KEY)
      );
      const savedTrackId = window.localStorage.getItem(BGM_TRACK_ID_STORAGE_KEY);
      if (savedTrackId && this.tracks.some((t) => t.id === savedTrackId)) {
        this.currentTrackId = savedTrackId;
      }

      // Load saved YouTube favorites
      this.youtubeTracks = parseYoutubeFavoritesJson(
        window.localStorage.getItem(YOUTUBE_FAVORITES_STORAGE_KEY)
      );
      const savedYtId = window.localStorage.getItem(YOUTUBE_ACTIVE_ID_STORAGE_KEY);
      if (savedYtId) {
        this.currentYoutubeTrack =
          this.youtubeTracks.find((t) => t.id === savedYtId) ??
          this.youtubeTracks[0] ??
          null;
      } else {
        this.currentYoutubeTrack = this.youtubeTracks[0] ?? null;
      }
    } catch {
      // ignore storage read errors
    }

    // Create singleton persistent HTML5 audio element for MP3 GitHub tracks
    const el = new Audio();
    el.setAttribute('data-bgm-player', 'true');
    el.preload = 'none';
    el.loop = this.loopMode === 'single';
    el.volume = computeEffectiveBgmVolume(this.volume, this.isDucked());

    el.addEventListener('playing', () => {
      this.pauseYoutubeSilently();
      this.playingSource = 'mp3';
      this.isPlaying = true;
      this.isLoading = false;
      this.errorMessage = null;
      this.applyTargetVolume(false);
      this.emit();
    });

    el.addEventListener('pause', () => {
      if (!el.ended && this.playingSource === 'mp3') {
        this.isPlaying = false;
        this.isLoading = false;
        this.emit();
      }
    });

    el.addEventListener('ended', () => {
      if (this.playingSource !== 'mp3') return;
      if (this.loopMode === 'all' && this.tracks.length > 0) {
        this.stepMp3Track(1, true);
      } else if (this.loopMode === 'single') {
        el.currentTime = 0;
        void el.play().catch(() => {
          this.isPlaying = false;
          this.emit();
        });
      }
    });

    el.addEventListener('error', () => {
      const active = this.getCurrentTrack();
      if (this.playingSource === 'mp3') {
        this.isPlaying = false;
        this.playingSource = null;
      }
      this.isLoading = false;
      this.errorMessage = formatMissingTrackMessage(active);
      this.emit();
    });

    this.audio = el;
    this.bindExternalMediaDuckingListeners();
    void this.loadPlaylistFromServer();
  }

  private pauseMp3Silently(): void {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
  }

  private pauseYoutubeSilently(): void {
    if (this.ytController) {
      this.ytController.pause();
    }
  }

  private persistYoutubeFavorites(): void {
    try {
      window.localStorage.setItem(
        YOUTUBE_FAVORITES_STORAGE_KEY,
        JSON.stringify(this.youtubeTracks)
      );
      if (this.currentYoutubeTrack) {
        window.localStorage.setItem(
          YOUTUBE_ACTIVE_ID_STORAGE_KEY,
          this.currentYoutubeTrack.id
        );
      } else {
        window.localStorage.removeItem(YOUTUBE_ACTIVE_ID_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  private bindExternalMediaDuckingListeners(): void {
    if (typeof document === 'undefined') return;

    const handleMediaPlay = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLAudioElement)) return;
      if (target.getAttribute('data-bgm-player') === 'true') return;
      this.externalAudios.add(target);
      this.ensureDuckCheckTimer();
      this.applyTargetVolume(true);
      this.emit();
    };

    const handleMediaStop = (e: Event) => {
      const target = e.target;
      if (!(target instanceof HTMLAudioElement)) return;
      if (target.getAttribute('data-bgm-player') === 'true') return;
      this.externalAudios.delete(target);
      this.pruneExternalAudios();
      this.applyTargetVolume(true);
      this.emit();
    };

    document.addEventListener('play', handleMediaPlay, true);
    document.addEventListener('pause', handleMediaStop, true);
    document.addEventListener('ended', handleMediaStop, true);
    document.addEventListener('error', handleMediaStop, true);
  }

  private ensureDuckCheckTimer(): void {
    if (this.duckCheckTimer !== null) return;
    this.duckCheckTimer = setInterval(() => {
      const prevDucked = this.isDucked();
      this.pruneExternalAudios();
      if (this.externalAudios.size === 0 && this.duckCheckTimer !== null) {
        clearInterval(this.duckCheckTimer);
        this.duckCheckTimer = null;
      }
      if (prevDucked !== this.isDucked()) {
        this.applyTargetVolume(true);
        this.emit();
      }
    }, 350);
  }

  private pruneExternalAudios(): void {
    for (const el of Array.from(this.externalAudios)) {
      if (!el.isConnected || el.paused || el.ended) {
        this.externalAudios.delete(el);
      }
    }
  }

  private isDucked(): boolean {
    return this.duckSources.size > 0 || this.externalAudios.size > 0;
  }

  private applyTargetVolume(smooth: boolean): void {
    const ducked = this.isDucked();
    const targetMp3 = computeEffectiveBgmVolume(this.volume, ducked);
    const targetYt = computeYoutubeVolumeInt(this.volume, ducked);

    // Sync YouTube player volume immediately
    if (this.ytController) {
      this.ytController.setVolume(targetYt);
    }

    if (!this.audio) return;

    if (this.volumeRampTimer !== null) {
      clearInterval(this.volumeRampTimer);
      this.volumeRampTimer = null;
    }

    if (!smooth || Math.abs(this.audio.volume - targetMp3) < 0.015) {
      this.audio.volume = targetMp3;
      return;
    }

    const startVol = this.audio.volume;
    const steps = 6;
    let step = 0;
    this.volumeRampTimer = setInterval(() => {
      step += 1;
      if (!this.audio) {
        if (this.volumeRampTimer !== null) {
          clearInterval(this.volumeRampTimer);
          this.volumeRampTimer = null;
        }
        return;
      }
      const progress = Math.min(1, step / steps);
      const nextVol = startVol + (targetMp3 - startVol) * progress;
      this.audio.volume = Math.max(0, Math.min(1, nextVol));
      if (progress >= 1 && this.volumeRampTimer !== null) {
        clearInterval(this.volumeRampTimer);
        this.volumeRampTimer = null;
      }
    }, 30);
  }

  public async loadPlaylistFromServer(): Promise<void> {
    if (this.playlistRequested || typeof fetch === 'undefined') return;
    this.playlistRequested = true;

    try {
      const res = await fetch(BGM_PLAYLIST_URL, { cache: 'no-cache' });
      if (!res.ok) return;
      const json: unknown = await res.json();
      const parsed = parseBgmPlaylistJson(json);
      if (!parsed) return;

      this.tracks = parsed;
      this.playlistSource = 'json';

      let savedTrackId: string | null = null;
      try {
        savedTrackId = window.localStorage.getItem(BGM_TRACK_ID_STORAGE_KEY);
      } catch {
        // ignore storage read errors
      }
      if (savedTrackId && parsed.some((t) => t.id === savedTrackId)) {
        this.currentTrackId = savedTrackId;
      } else if (!parsed.some((t) => t.id === this.currentTrackId)) {
        this.currentTrackId = parsed[0].id;
      }
      this.emit();
    } catch {
      // Fall back silently to DEFAULT_BGM_PLAYLIST
    }
  }

  public getCurrentTrack(): BgmTrack {
    return (
      this.tracks.find((t) => t.id === this.currentTrackId) ??
      this.tracks[0] ??
      DEFAULT_BGM_PLAYLIST[0]
    );
  }

  public getSnapshot(): BgmPlayerSnapshot {
    this.ensureInitialized();
    return {
      sourceMode: this.sourceMode,
      playingSource: this.playingSource,
      tracks: this.tracks,
      currentTrackId: this.currentTrackId,
      youtubeTracks: this.youtubeTracks,
      currentYoutubeTrack: this.currentYoutubeTrack,
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      loopMode: this.loopMode,
      volume: this.volume,
      isDucked: this.isDucked(),
      errorMessage: this.errorMessage,
      youtubeErrorMessage: this.youtubeErrorMessage,
      playlistSource: this.playlistSource,
    };
  }

  public subscribe(listener: SnapshotListener): () => void {
    this.ensureInitialized();
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }

  public setSourceMode(mode: BgmSourceMode): void {
    this.ensureInitialized();
    this.sourceMode = mode;
    try {
      window.localStorage.setItem(BGM_SOURCE_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
    this.emit();
  }

  // ===================== MP3 GITHUB CONTROLS =====================

  public async play(): Promise<void> {
    this.ensureInitialized();
    if (!this.audio) return;

    // Mutual exclusion: pause YouTube before playing MP3
    this.pauseYoutubeSilently();

    const track = this.getCurrentTrack();
    this.errorMessage = null;
    this.isLoading = true;
    this.playingSource = 'mp3';
    this.emit();

    const targetHref = new URL(track.url, window.location.origin).href;
    if (this.audio.src !== targetHref) {
      this.audio.src = track.url;
      this.audio.load();
    }
    this.audio.loop = this.loopMode === 'single';
    this.applyTargetVolume(false);

    try {
      await this.audio.play();
      this.playingSource = 'mp3';
      this.isPlaying = true;
      this.isLoading = false;
      this.errorMessage = null;
      this.emit();
    } catch {
      this.isPlaying = false;
      this.isLoading = false;
      this.playingSource = null;
      this.errorMessage = formatMissingTrackMessage(track);
      this.emit();
    }
  }

  public pause(): void {
    this.ensureInitialized();
    this.pauseMp3Silently();
    this.pauseYoutubeSilently();
    this.isPlaying = false;
    this.isLoading = false;
    this.emit();
  }

  public togglePlay(): void {
    this.ensureInitialized();
    if (this.sourceMode === 'youtube') {
      this.toggleYoutubePlay();
      return;
    }
    if (this.isPlaying && this.playingSource === 'mp3') {
      this.pause();
    } else {
      void this.play();
    }
  }

  public selectTrack(trackId: string, autoPlay = true): void {
    this.ensureInitialized();
    const target = this.tracks.find((t) => t.id === trackId);
    if (!target) return;

    const isSame = this.currentTrackId === target.id;
    this.currentTrackId = target.id;
    this.errorMessage = null;
    try {
      window.localStorage.setItem(BGM_TRACK_ID_STORAGE_KEY, target.id);
    } catch {
      // ignore storage errors
    }

    if (this.audio && !isSame) {
      this.audio.pause();
      this.audio.src = target.url;
      this.audio.currentTime = 0;
    }

    this.emit();

    if (autoPlay) {
      void this.play();
    }
  }

  public stepMp3Track(delta: 1 | -1, forcePlay?: boolean): void {
    this.ensureInitialized();
    if (this.tracks.length === 0) return;
    const currentIdx = this.tracks.findIndex(
      (t) => t.id === this.currentTrackId
    );
    const nextIdx = getNextTrackIndex(
      currentIdx < 0 ? 0 : currentIdx,
      this.tracks.length,
      delta
    );
    const shouldPlay =
      forcePlay ?? (this.isPlaying && this.playingSource === 'mp3');
    this.selectTrack(this.tracks[nextIdx].id, shouldPlay);
  }

  public stepTrack(delta: 1 | -1, forcePlay?: boolean): void {
    this.ensureInitialized();
    if (this.sourceMode === 'youtube') {
      this.stepYoutubeTrack(delta, forcePlay);
    } else {
      this.stepMp3Track(delta, forcePlay);
    }
  }

  // ===================== YOUTUBE CONTROLS =====================

  public playYoutubeFromInput(
    rawUrl: string,
    customTitle?: string
  ): YoutubeActionResult {
    this.ensureInitialized();
    const videoId = extractYoutubeVideoId(rawUrl);
    if (!videoId) {
      return {
        ok: false,
        error:
          'Link YouTube chưa đúng định dạng (hỗ trợ youtube.com/watch, youtu.be, shorts, music.youtube.com).',
      };
    }

    const existing = this.youtubeTracks.find((t) => t.videoId === videoId);
    const trimmedTitle = customTitle?.trim() ?? '';
    const track: YoutubeBgmTrack = existing
      ? {
          ...existing,
          title: trimmedTitle || existing.title,
        }
      : {
          id: `yt-${videoId}`,
          videoId,
          title: trimmedTitle || formatYoutubeDefaultTitle(this.youtubeTracks.length),
          url: buildYoutubeWatchUrl(videoId),
        };

    if (existing && trimmedTitle && trimmedTitle !== existing.title) {
      this.youtubeTracks = this.youtubeTracks.map((t) =>
        t.id === existing.id ? track : t
      );
      this.persistYoutubeFavorites();
    }

    this.playYoutubeTrackObject(track);
    return { ok: true, track };
  }

  public saveYoutubeFromInput(
    rawUrl: string,
    customTitle?: string
  ): YoutubeActionResult {
    this.ensureInitialized();
    const videoId = extractYoutubeVideoId(rawUrl);
    if (!videoId) {
      return {
        ok: false,
        error:
          'Link YouTube chưa đúng định dạng (hỗ trợ youtube.com/watch, youtu.be, shorts, music.youtube.com).',
      };
    }

    const trimmedTitle = customTitle?.trim() ?? '';
    const existing = this.youtubeTracks.find((t) => t.videoId === videoId);

    let savedTrack: YoutubeBgmTrack;
    if (existing) {
      savedTrack = {
        ...existing,
        title: trimmedTitle || existing.title,
      };
      this.youtubeTracks = this.youtubeTracks.map((t) =>
        t.id === existing.id ? savedTrack : t
      );
    } else {
      savedTrack = {
        id: `yt-${videoId}`,
        videoId,
        title:
          trimmedTitle || formatYoutubeDefaultTitle(this.youtubeTracks.length),
        url: buildYoutubeWatchUrl(videoId),
      };
      this.youtubeTracks = [...this.youtubeTracks, savedTrack];
    }

    if (!this.currentYoutubeTrack) {
      this.currentYoutubeTrack = savedTrack;
    } else if (this.currentYoutubeTrack.videoId === savedTrack.videoId) {
      this.currentYoutubeTrack = savedTrack;
    }

    this.persistYoutubeFavorites();
    this.emit();
    return { ok: true, track: savedTrack };
  }

  public selectYoutubeTrack(trackId: string, autoPlay = true): void {
    this.ensureInitialized();
    const target = this.youtubeTracks.find((t) => t.id === trackId);
    if (!target) return;

    this.currentYoutubeTrack = target;
    this.youtubeErrorMessage = null;
    this.persistYoutubeFavorites();
    this.emit();

    if (autoPlay) {
      this.playYoutubeTrackObject(target);
    }
  }

  public removeYoutubeTrack(trackId: string): void {
    this.ensureInitialized();
    const wasCurrent = this.currentYoutubeTrack?.id === trackId;
    this.youtubeTracks = this.youtubeTracks.filter((t) => t.id !== trackId);

    if (wasCurrent) {
      if (this.playingSource === 'youtube') {
        this.pauseYoutubeSilently();
        this.isPlaying = false;
        this.playingSource = null;
      }
      this.currentYoutubeTrack = this.youtubeTracks[0] ?? null;
      this.youtubeErrorMessage = null;
    }

    this.persistYoutubeFavorites();
    this.emit();
  }

  public toggleYoutubePlay(): void {
    this.ensureInitialized();
    if (this.isPlaying && this.playingSource === 'youtube') {
      this.pause();
      return;
    }
    const target = this.currentYoutubeTrack ?? this.youtubeTracks[0] ?? null;
    if (!target) return;
    this.playYoutubeTrackObject(target);
  }

  public stepYoutubeTrack(delta: 1 | -1, forcePlay?: boolean): void {
    this.ensureInitialized();
    if (this.youtubeTracks.length === 0) return;
    const currentIdx = this.currentYoutubeTrack
      ? this.youtubeTracks.findIndex(
          (t) => t.id === this.currentYoutubeTrack?.id
        )
      : -1;
    const nextIdx = getNextTrackIndex(
      currentIdx < 0 ? 0 : currentIdx,
      this.youtubeTracks.length,
      delta
    );
    const shouldPlay =
      forcePlay ?? (this.isPlaying && this.playingSource === 'youtube');
    this.selectYoutubeTrack(this.youtubeTracks[nextIdx].id, shouldPlay);
  }

  private playYoutubeTrackObject(track: YoutubeBgmTrack): void {
    // Mutual exclusion: pause MP3 before playing YouTube
    this.pauseMp3Silently();

    this.currentYoutubeTrack = track;
    this.youtubeErrorMessage = null;
    this.playingSource = 'youtube';
    this.isLoading = true;
    this.persistYoutubeFavorites();
    this.emit();

    const ctrl = this.ensureYoutubeController();
    ctrl.setLoopMode(this.loopMode);
    ctrl.setVolume(computeYoutubeVolumeInt(this.volume, this.isDucked()));
    void ctrl.playVideo(track.videoId);
  }

  // ===================== SHARED LOOP, VOLUME & DUCKING =====================

  public setLoopMode(mode: BgmLoopMode): void {
    this.ensureInitialized();
    this.loopMode = mode;
    if (this.audio) {
      this.audio.loop = mode === 'single';
    }
    if (this.ytController) {
      this.ytController.setLoopMode(mode);
    }
    try {
      window.localStorage.setItem(BGM_LOOP_MODE_STORAGE_KEY, mode);
    } catch {
      // ignore storage errors
    }
    this.emit();
  }

  public setVolume(nextVolume: number): void {
    this.ensureInitialized();
    this.volume = clampBgmVolume(nextVolume);
    try {
      window.localStorage.setItem(BGM_VOLUME_STORAGE_KEY, String(this.volume));
    } catch {
      // ignore storage errors
    }
    this.applyTargetVolume(false);
    this.emit();
  }

  public acquireDuck(sourceId: string): void {
    const wasDucked = this.isDucked();
    this.duckSources.add(sourceId);
    if (!wasDucked) {
      this.applyTargetVolume(true);
      this.emit();
    }
  }

  public releaseDuck(sourceId: string): void {
    if (!this.duckSources.has(sourceId)) return;
    this.duckSources.delete(sourceId);
    if (!this.isDucked()) {
      this.applyTargetVolume(true);
      this.emit();
    }
  }

  /**
   * Re-reads all persisted BGM settings & YouTube favorites from localStorage
   * after switching user profiles or restoring a JSON backup.
   */
  public reloadFromStorage(): void {
    this.ensureInitialized();
    this.pauseMp3Silently();
    this.pauseYoutubeSilently();
    this.isPlaying = false;
    this.isLoading = false;
    this.playingSource = null;
    this.errorMessage = null;
    this.youtubeErrorMessage = null;

    try {
      this.volume = resolveBgmVolume(
        window.localStorage.getItem(BGM_VOLUME_STORAGE_KEY)
      );
      this.loopMode = resolveBgmLoopMode(
        window.localStorage.getItem(BGM_LOOP_MODE_STORAGE_KEY)
      );
      this.sourceMode = resolveBgmSourceMode(
        window.localStorage.getItem(BGM_SOURCE_MODE_STORAGE_KEY)
      );
      const savedTrackId = window.localStorage.getItem(BGM_TRACK_ID_STORAGE_KEY);
      if (savedTrackId && this.tracks.some((t) => t.id === savedTrackId)) {
        this.currentTrackId = savedTrackId;
      } else {
        this.currentTrackId = this.tracks[0]?.id ?? DEFAULT_BGM_PLAYLIST[0].id;
      }

      this.youtubeTracks = parseYoutubeFavoritesJson(
        window.localStorage.getItem(YOUTUBE_FAVORITES_STORAGE_KEY)
      );
      const savedYtId = window.localStorage.getItem(YOUTUBE_ACTIVE_ID_STORAGE_KEY);
      if (savedYtId) {
        this.currentYoutubeTrack =
          this.youtubeTracks.find((t) => t.id === savedYtId) ??
          this.youtubeTracks[0] ??
          null;
      } else {
        this.currentYoutubeTrack = this.youtubeTracks[0] ?? null;
      }
    } catch {
      // ignore storage read errors
    }

    if (this.audio) {
      this.audio.loop = this.loopMode === 'single';
    }
    if (this.ytController) {
      this.ytController.setLoopMode(this.loopMode);
    }
    this.applyTargetVolume(false);
    this.emit();
  }
}

export const bgmPlayer = new GlobalBgmPlayer();

export function acquireBgmDuck(sourceId: string): void {
  bgmPlayer.acquireDuck(sourceId);
}

export function releaseBgmDuck(sourceId: string): void {
  bgmPlayer.releaseDuck(sourceId);
}
