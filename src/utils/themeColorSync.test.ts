import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DARK_THEME_COLOR,
  DEFAULT_LIGHT_THEME_COLOR,
  resolveSystemThemeColor,
} from './themeColorSync';

test('resolveSystemThemeColor returns #0b1120 for default Dark Mode (no green #10b981)', () => {
  const color = resolveSystemThemeColor('dark', 'default');
  assert.equal(color, DEFAULT_DARK_THEME_COLOR);
  assert.equal(color, '#0b1120');
  assert.notEqual(color.toLowerCase(), '#10b981');
});

test('resolveSystemThemeColor returns matching dark surface hex for all VIP themes', () => {
  assert.equal(resolveSystemThemeColor('dark', 'ink'), '#141311');
  assert.equal(resolveSystemThemeColor('dark', 'matcha'), '#0f1914');
  assert.equal(resolveSystemThemeColor('dark', 'aurora'), '#081224');
  assert.equal(resolveSystemThemeColor('dark', 'midnight'), '#090c14');
});

test('resolveSystemThemeColor returns clean light surface hex for Light Mode and VIP themes', () => {
  assert.equal(resolveSystemThemeColor('light', 'default'), DEFAULT_LIGHT_THEME_COLOR);
  assert.equal(resolveSystemThemeColor('light', 'ink'), '#faf7f0');
  assert.equal(resolveSystemThemeColor('light', 'matcha'), '#f6faf2');
  assert.equal(resolveSystemThemeColor('light', 'aurora'), '#eaf3fb');
  assert.equal(resolveSystemThemeColor('light', 'midnight'), '#fffdf8');
});
