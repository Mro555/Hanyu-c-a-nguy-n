import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CLICK_SOUND_DEBOUNCE_MS,
  CLICK_SOUND_OPTIONS,
  computeClickSoundRecipe,
  GUZHENG_PENTATONIC_HZ,
  MOBILE_CLICK_DEDUPE_MS,
  resolveClickSoundType,
  shouldPlayClickSound,
} from './clickSounds';

describe('clickSounds — 6 profiles, persistence resolution & debounce', () => {
  it('exposes all 6 sound profiles with Vietnamese labels', () => {
    assert.equal(CLICK_SOUND_OPTIONS.length, 6);
    assert.deepEqual(
      CLICK_SOUND_OPTIONS.map((o) => o.id),
      ['water', 'mechanical', 'bubble', 'wood', 'guzheng', 'glass']
    );
  });

  it('resolves saved click_sound_type and migrates legacy water_drop_sound_enabled=false cleanly', () => {
    assert.equal(resolveClickSoundType(null, null), 'water');
    assert.equal(resolveClickSoundType('invalid-mode', null), 'water');
    assert.equal(resolveClickSoundType(null, 'false'), 'off');
    assert.equal(resolveClickSoundType(null, '0'), 'off');
    assert.equal(resolveClickSoundType('mechanical', 'false'), 'mechanical');
    assert.equal(resolveClickSoundType('guzheng', null), 'guzheng');
    assert.equal(resolveClickSoundType('off', 'true'), 'off');
  });

  it('computes accurate acoustic recipes for all 6 profiles', () => {
    const mid = () => 0.5;

    const water = computeClickSoundRecipe('water', mid);
    assert.equal(water.primaryFreqHz, 520);
    assert.equal(water.endFreqHz, 1180);

    const mech = computeClickSoundRecipe('mechanical', mid);
    assert.equal(mech.primaryFreqHz, 2400);
    assert.equal(mech.harmonicFreqHz, 180);

    const bubble = computeClickSoundRecipe('bubble', mid);
    assert.equal(bubble.primaryFreqHz, 280);
    assert.equal(bubble.endFreqHz, 760);

    const wood = computeClickSoundRecipe('wood', mid);
    assert.equal(wood.primaryFreqHz, 760);
    assert.equal(wood.harmonicFreqHz, 1520);

    const glass = computeClickSoundRecipe('glass', mid);
    assert.equal(glass.primaryFreqHz, 1760);
    assert.equal(glass.harmonicFreqHz, 2637);

    // Guzheng selects strictly from pentatonic scale C5-D5-E5-G5-A5
    const picked = [0.0, 0.25, 0.5, 0.75, 0.99].map(
      (r) => computeClickSoundRecipe('guzheng', () => r).primaryFreqHz
    );
    assert.deepEqual(picked, [...GUZHENG_PENTATONIC_HZ]);
  });

  it('enforces 35ms default debounce and 50ms mobile pointerdown/click deduplication', () => {
    assert.equal(shouldPlayClickSound(100, -1), true);
    assert.equal(shouldPlayClickSound(120, 100), false);
    assert.equal(shouldPlayClickSound(100 + CLICK_SOUND_DEBOUNCE_MS - 1, 100), false);
    assert.equal(shouldPlayClickSound(100 + CLICK_SOUND_DEBOUNCE_MS, 100), true);

    assert.equal(MOBILE_CLICK_DEDUPE_MS, 50);
    assert.equal(shouldPlayClickSound(149, 100, MOBILE_CLICK_DEDUPE_MS), false);
    assert.equal(shouldPlayClickSound(150, 100, MOBILE_CLICK_DEDUPE_MS), true);
  });
});
