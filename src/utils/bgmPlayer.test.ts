import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BGM_DUCK_FACTOR,
  clampBgmVolume,
  computeEffectiveBgmVolume,
  DEFAULT_BGM_PLAYLIST,
  DEFAULT_BGM_VOLUME,
  formatMissingTrackMessage,
  getNextTrackIndex,
  normalizeBgmFileUrl,
  parseBgmPlaylistJson,
  resolveBgmLoopMode,
  resolveBgmVolume,
} from './bgmPlayer';

describe('bgmPlayer — playlist parsing, infinite wrap, volume & auto-ducking', () => {
  it('provides 5 ready default fallback slots pointing to /audio/bgm/track1..5.mp3', () => {
    assert.equal(DEFAULT_BGM_PLAYLIST.length, 5);
    assert.equal(DEFAULT_BGM_PLAYLIST[0].url, '/audio/bgm/track1.mp3');
    assert.equal(DEFAULT_BGM_PLAYLIST[4].url, '/audio/bgm/track5.mp3');
  });

  it('parses valid playlist.json arrays and normalizes relative file paths', () => {
    const parsed = parseBgmPlaylistJson([
      { id: '1', title: 'Cổ tranh', file: 'track1.mp3' },
      { id: '2', title: 'Mưa rơi', file: '/audio/bgm/rain.mp3' },
      { title: '   ', file: 'track3.mp3' },
      { id: 'bad', title: 'Missing file' },
    ]);
    assert.ok(parsed);
    assert.equal(parsed.length, 3);
    assert.equal(parsed[0].url, '/audio/bgm/track1.mp3');
    assert.equal(parsed[1].url, '/audio/bgm/rain.mp3');
    assert.equal(parsed[2].title, 'Nhạc nền 3');
    assert.equal(parsed[2].url, '/audio/bgm/track3.mp3');
  });

  it('returns null on invalid or empty playlist.json so default 5 slots are used', () => {
    assert.equal(parseBgmPlaylistJson(null), null);
    assert.equal(parseBgmPlaylistJson({}), null);
    assert.equal(parseBgmPlaylistJson([]), null);
    assert.equal(parseBgmPlaylistJson([{ id: '1' }]), null);
  });

  it('normalizes file URLs safely across relative, absolute, and blob paths', () => {
    assert.equal(normalizeBgmFileUrl('track2.mp3'), '/audio/bgm/track2.mp3');
    assert.equal(normalizeBgmFileUrl('./lofi.mp3'), '/audio/bgm/lofi.mp3');
    assert.equal(normalizeBgmFileUrl('/audio/bgm/a.mp3'), '/audio/bgm/a.mp3');
    assert.equal(normalizeBgmFileUrl('https://cdn.example.com/a.mp3'), 'https://cdn.example.com/a.mp3');
  });

  it('resolves volume default 25%, clamps bounds, and resolves loop mode default single', () => {
    assert.equal(resolveBgmVolume(null), DEFAULT_BGM_VOLUME);
    assert.equal(resolveBgmVolume('not-a-number'), DEFAULT_BGM_VOLUME);
    assert.equal(resolveBgmVolume('0.65'), 0.65);
    assert.equal(clampBgmVolume(1.5), 1);
    assert.equal(clampBgmVolume(-0.2), 0);

    assert.equal(resolveBgmLoopMode(null), 'single');
    assert.equal(resolveBgmLoopMode('unknown'), 'single');
    assert.equal(resolveBgmLoopMode('all'), 'all');
  });

  it('wraps track indices infinitely forward and backward', () => {
    assert.equal(getNextTrackIndex(0, 3, 1), 1);
    assert.equal(getNextTrackIndex(2, 3, 1), 0);
    assert.equal(getNextTrackIndex(0, 3, -1), 2);
    assert.equal(getNextTrackIndex(1, 3, -1), 0);
  });

  it('auto-ducks BGM volume to 25% when speech/lesson audio is active and restores cleanly', () => {
    assert.equal(computeEffectiveBgmVolume(0.4, false), 0.4);
    assert.equal(
      computeEffectiveBgmVolume(0.4, true),
      Number((0.4 * BGM_DUCK_FACTOR).toFixed(4))
    );
    assert.equal(computeEffectiveBgmVolume(0, true), 0);
  });

  it('formats a concise missing-file hint message', () => {
    assert.equal(
      formatMissingTrackMessage({ url: '/audio/bgm/track1.mp3' }),
      'Chưa tìm thấy file /audio/bgm/track1.mp3'
    );
  });
});
