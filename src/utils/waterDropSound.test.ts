import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeWaterDropParams,
  resolveWaterDropSoundEnabled,
  shouldPlayWaterDrop,
  WATER_DROP_ATTACK_SEC,
  WATER_DROP_BASE_END_HZ,
  WATER_DROP_BASE_START_HZ,
  WATER_DROP_DECAY_SEC,
  WATER_DROP_FREQ_RAMP_SEC,
  WATER_DROP_PEAK_GAIN,
  WATER_DROP_STOP_SEC,
} from './waterDropSound';

describe('waterDropSound — pure settings, synth params & debounce', () => {
  it('defaults to enabled when localStorage is empty or unrecognized, and disables on false/0', () => {
    assert.equal(resolveWaterDropSoundEnabled(null), true);
    assert.equal(resolveWaterDropSoundEnabled('true'), true);
    assert.equal(resolveWaterDropSoundEnabled('false'), false);
    assert.equal(resolveWaterDropSoundEnabled('0'), false);
  });

  it('computes Minnaert water-drop sweep parameters within ±6% start frequency bounds', () => {
    const low = computeWaterDropParams(() => 0);
    const mid = computeWaterDropParams(() => 0.5);
    const high = computeWaterDropParams(() => 1);

    assert.equal(low.startFreqHz, Number((WATER_DROP_BASE_START_HZ * 0.94).toFixed(2)));
    assert.equal(mid.startFreqHz, WATER_DROP_BASE_START_HZ);
    assert.equal(high.startFreqHz, Number((WATER_DROP_BASE_START_HZ * 1.06).toFixed(2)));

    assert.equal(mid.endFreqHz, WATER_DROP_BASE_END_HZ);
    assert.equal(mid.freqRampSec, WATER_DROP_FREQ_RAMP_SEC);
    assert.equal(mid.attackSec, WATER_DROP_ATTACK_SEC);
    assert.equal(mid.peakGain, WATER_DROP_PEAK_GAIN);
    assert.equal(mid.decaySec, WATER_DROP_DECAY_SEC);
    assert.equal(mid.stopSec, WATER_DROP_STOP_SEC);
    assert.ok(mid.endFreqHz > mid.startFreqHz);
  });

  it('enforces 35ms debounce to avoid duplicate sounds on a single click', () => {
    assert.equal(shouldPlayWaterDrop(100, -1), true);
    assert.equal(shouldPlayWaterDrop(120, 100, 35), false);
    assert.equal(shouldPlayWaterDrop(134, 100, 35), false);
    assert.equal(shouldPlayWaterDrop(135, 100, 35), true);
    assert.equal(shouldPlayWaterDrop(200, 100, 35), true);
  });
});
