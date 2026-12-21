import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildYoutubeWatchUrl,
  computeYoutubeVolumeInt,
  extractYoutubeVideoId,
  formatYoutubeDefaultTitle,
  formatYoutubePlayerError,
  parseYoutubeFavoritesJson,
} from './youtubeBgm';

describe('youtubeBgm — URL parser, favorites, error mapping & auto-duck volume', () => {
  it('extracts 11-char videoId from all supported YouTube URL formats', () => {
    assert.equal(
      extractYoutubeVideoId('https://www.youtube.com/watch?v=jfKfPfyJRdk'),
      'jfKfPfyJRdk'
    );
    assert.equal(
      extractYoutubeVideoId('https://youtu.be/jfKfPfyJRdk?si=abc123&t=42'),
      'jfKfPfyJRdk'
    );
    assert.equal(
      extractYoutubeVideoId('https://music.youtube.com/watch?v=DWcJFNfaw9c&list=RDAMVM'),
      'DWcJFNfaw9c'
    );
    assert.equal(
      extractYoutubeVideoId('https://www.youtube.com/shorts/5qap5aO4i9A?feature=share'),
      '5qap5aO4i9A'
    );
    assert.equal(
      extractYoutubeVideoId('https://m.youtube.com/watch?v=lTRiuFIWV54'),
      'lTRiuFIWV54'
    );
    assert.equal(
      extractYoutubeVideoId('youtube.com/embed/4xDzrJKXOOY'),
      '4xDzrJKXOOY'
    );
    assert.equal(
      extractYoutubeVideoId('https://www.youtube.com/live/jfKfPfyJRdk'),
      'jfKfPfyJRdk'
    );
    assert.equal(extractYoutubeVideoId('jfKfPfyJRdk'), 'jfKfPfyJRdk');
  });

  it('rejects invalid URLs, wrong hosts, and malformed videoIds', () => {
    assert.equal(extractYoutubeVideoId(''), null);
    assert.equal(extractYoutubeVideoId('https://vimeo.com/12345678901'), null);
    assert.equal(extractYoutubeVideoId('https://www.youtube.com/watch?v=short'), null);
    assert.equal(extractYoutubeVideoId('https://youtu.be/too_long_video_id_123'), null);
    assert.equal(extractYoutubeVideoId('not a url at all'), null);
  });

  it('builds canonical watch URLs and default titles cleanly', () => {
    assert.equal(
      buildYoutubeWatchUrl('jfKfPfyJRdk'),
      'https://www.youtube.com/watch?v=jfKfPfyJRdk'
    );
    assert.equal(formatYoutubeDefaultTitle(0), 'Nhạc YouTube #1');
    assert.equal(formatYoutubeDefaultTitle(4), 'Nhạc YouTube #5');
  });

  it('parses and deduplicates persisted YouTube favorites JSON safely', () => {
    const raw = JSON.stringify([
      { id: 'yt-1', videoId: 'jfKfPfyJRdk', title: 'Lofi Girl' },
      { id: 'yt-dup', videoId: 'jfKfPfyJRdk', title: 'Duplicate' },
      { id: 'yt-2', url: 'https://youtu.be/DWcJFNfaw9c', title: '  ' },
      { id: 'yt-bad', videoId: 'invalid' },
    ]);
    const parsed = parseYoutubeFavoritesJson(raw);
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].title, 'Lofi Girl');
    assert.equal(parsed[1].videoId, 'DWcJFNfaw9c');
    assert.equal(parsed[1].title, 'Nhạc YouTube #2');
    assert.deepEqual(parseYoutubeFavoritesJson('corrupt json'), []);
  });

  it('maps YouTube error codes 101 & 150 to the exact embed-blocked Vietnamese notice', () => {
    const expectedBlocked =
      'Video này bị chủ kênh chặn phát nhúng, hãy thử link YouTube khác nhé!';
    assert.equal(formatYoutubePlayerError(101), expectedBlocked);
    assert.equal(formatYoutubePlayerError(150), expectedBlocked);
    assert.ok(formatYoutubePlayerError(100).includes('Không tìm thấy'));
  });

  it('computes 0-100 YouTube volume integer with 25% auto-ducking', () => {
    assert.equal(computeYoutubeVolumeInt(0.6, false), 60);
    assert.equal(computeYoutubeVolumeInt(0.6, true), 15);
    assert.equal(computeYoutubeVolumeInt(0.25, false), 25);
    assert.equal(computeYoutubeVolumeInt(0.25, true), 6);
    assert.equal(computeYoutubeVolumeInt(0, true), 0);
  });
});
