import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeHanziScrambleFrame,
  createMasteredParticles,
  estimateSpeechSafetyTimeoutMs,
  evaluateMasteredParticle,
  HANZI_SCRAMBLE_DURATION_MS,
  HANZI_SCRAMBLE_POOL,
  isHanziChar,
  MASTERED_PARTICLE_CLEANUP_MS,
  MASTERED_PARTICLE_FLIGHT_MS,
  MASTERED_PARTICLE_MAX_COUNT,
  MASTERED_PARTICLE_MIN_COUNT,
  matchesActiveSpeechText,
} from './uiBatch4Motion';
import {
  clearActiveSpeech,
  getActiveSpeechSnapshot,
  setActiveSpeechText,
  stopSpeaking,
  subscribeActiveSpeech,
} from './speech';

test('uiBatch4Motion — Hanzi Scramble Reveal (#9)', async (t) => {
  await t.test('identifies Hanzi vs punctuation/spaces accurately', () => {
    assert.equal(isHanziChar('汉'), true);
    assert.equal(isHanziChar('语'), true);
    assert.equal(isHanziChar(' '), false);
    assert.equal(isHanziChar('，'), false);
    assert.equal(isHanziChar('？'), false);
    assert.equal(isHanziChar('3'), false);
    assert.equal(isHanziChar('A'), false);
    assert.equal(HANZI_SCRAMBLE_DURATION_MS, 380);
    assert.equal(HANZI_SCRAMBLE_POOL.length, 15);
  });

  await t.test('preserves length & punctuation and locks left-to-right to exact target', () => {
    const title = '我们去机场接你们！';
    const startFrame = computeHanziScrambleFrame(title, 0, 1);
    assert.equal(Array.from(startFrame).length, Array.from(title).length);
    assert.equal(Array.from(startFrame)[8], '！');

    const midFrame = computeHanziScrambleFrame(title, 0.5, 4);
    assert.equal(Array.from(midFrame).length, Array.from(title).length);
    // First 4 Hanzi characters locked left-to-right
    assert.equal(Array.from(midFrame).slice(0, 4).join(''), '我们去机');
    assert.equal(Array.from(midFrame)[8], '！');

    const finalFrame = computeHanziScrambleFrame(title, 1, 10);
    assert.equal(finalFrame, title);
  });
});

test('uiBatch4Motion — Active Voice Aura (#10)', async (t) => {
  await t.test('matches normalized active speech text and clears immediately on cancel/clear', () => {
    assert.equal(matchesActiveSpeechText('  你好  ', '你好'), true);
    assert.equal(matchesActiveSpeechText('你好', '再见'), false);
    assert.equal(matchesActiveSpeechText(null, '你好'), false);

    const seen: Array<string | null> = [];
    const unsub = subscribeActiveSpeech((snap) => seen.push(snap.text));

    const id1 = setActiveSpeechText('机场');
    assert.equal(getActiveSpeechSnapshot().text, '机场');
    assert.equal(seen[seen.length - 1], '机场');

    // Old utterance id must NOT clear a newer utterance
    const id2 = setActiveSpeechText('行李箱');
    clearActiveSpeech(id1);
    assert.equal(getActiveSpeechSnapshot().text, '行李箱');

    // Matching id clears cleanly
    clearActiveSpeech(id2);
    assert.equal(getActiveSpeechSnapshot().text, null);

    // stopSpeaking clears instantaneously
    setActiveSpeechText('出发');
    stopSpeaking();
    assert.equal(getActiveSpeechSnapshot().text, null);

    unsub();
  });

  await t.test('computes bounded speech safety timeout', () => {
    const shortMs = estimateSpeechSafetyTimeoutMs('好', 1.0);
    const longMs = estimateSpeechSafetyTimeoutMs('今天天气真好，我们一起去机场接朋友吧。', 0.75);
    assert.ok(shortMs >= 2400 && shortMs <= 6000);
    assert.ok(longMs > shortMs && longMs <= 26000);
  });
});

test('uiBatch4Motion — Mastered Particle Dissolve (#11)', async (t) => {
  await t.test('spawns 25-30 golden/jade particles and curves smoothly to top target within 700ms', () => {
    let seed = 0.23;
    const rng = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    const particles = createMasteredParticles(
      { left: 200, top: 240, width: 520, height: 320 },
      { x: 960, y: 64 },
      28,
      rng
    );

    assert.ok(
      particles.length >= MASTERED_PARTICLE_MIN_COUNT &&
        particles.length <= MASTERED_PARTICLE_MAX_COUNT
    );
    assert.equal(MASTERED_PARTICLE_FLIGHT_MS, 700);
    assert.equal(MASTERED_PARTICLE_CLEANUP_MS, 750);

    for (const p of particles) {
      assert.ok(p.startX >= 200 && p.startX <= 720);
      assert.ok(p.startY >= 240 && p.startY <= 560);
      assert.ok(p.delayMs + p.durationMs <= MASTERED_PARTICLE_FLIGHT_MS);

      const mid = evaluateMasteredParticle(p, p.delayMs + p.durationMs * 0.5);
      assert.equal(mid.alive, true);
      assert.ok(mid.opacity > 0 && mid.opacity <= 1);
      // Curved upward toward the top target
      assert.ok(mid.y < p.startY);

      const end = evaluateMasteredParticle(p, MASTERED_PARTICLE_FLIGHT_MS + 10);
      assert.equal(end.alive, false);
      assert.equal(end.opacity, 0);
    }
  });
});
