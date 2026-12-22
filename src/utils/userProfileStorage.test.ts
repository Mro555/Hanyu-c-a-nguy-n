import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createProfileBackupPayload,
  deleteSavedProfile,
  getActiveProfileId,
  getActiveProfileMeta,
  importProfileBackupJson,
  loadProfilesIndex,
  normalizeProfileId,
  parseProfileBackupJson,
  signInOrSwitchProfile,
  STORAGE_ACTIVE_USER_PROFILE_KEY,
  StorageLike,
  syncActiveProfileSnapshot,
} from './userProfileStorage';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    getItem(k: string) {
      return map.has(k) ? map.get(k)! : null;
    },
    setItem(k: string, v: string) {
      map.set(k, String(v));
    },
    removeItem(k: string) {
      map.delete(k);
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
  };
}

test('normalizeProfileId handles Vietnamese accents, whitespace, and Chinese names', () => {
  assert.equal(normalizeProfileId('  Nguyễn Minh Đức  '), 'nguyen-minh-duc');
  assert.equal(normalizeProfileId('Tài khoản A'), 'tai-khoan-a');
  assert.equal(normalizeProfileId('小明'), 'u5c0f-u660e');
  assert.equal(normalizeProfileId('   '), '');
});

test('first-time sign-in auto-migrates existing guest browser data without loss', () => {
  const storage = createMemoryStorage();
  storage.setItem('vocabNotes', JSON.stringify({ 周末: 'cuối tuần đi chơi' }));
  storage.setItem('hsk3_completed_lessons_v1', JSON.stringify([1, 2]));
  storage.setItem('hsk3_lesson_furthest_slide_v1', JSON.stringify({ 1: 6 }));

  const res = signInOrSwitchProfile('Nguyên', storage, 1000);
  assert.equal(res.ok, true);
  assert.equal(res.migratedGuestData, true);
  assert.equal(getActiveProfileId(storage), 'nguyen');
  assert.equal(storage.getItem(STORAGE_ACTIVE_USER_PROFILE_KEY), 'nguyen');
  assert.equal(
    storage.getItem('vocabNotes'),
    JSON.stringify({ 周末: 'cuối tuần đi chơi' })
  );
  assert.equal(storage.getItem('hsk3_completed_lessons_v1'), JSON.stringify([1, 2]));
});

test('switching A -> B -> A isolates 100% of learning data, notes, BGM, and settings', () => {
  const storage = createMemoryStorage();

  // Sign in Account A and populate rich learning data
  const resA = signInOrSwitchProfile('Tài khoản A', storage, 1000);
  assert.equal(resA.ok, true);
  storage.setItem('hsk3_lesson_furthest_slide_v1', JSON.stringify({ 1: 5 }));
  storage.setItem('hsk3_completed_lessons_v1', JSON.stringify([1]));
  storage.setItem('vocabNotes', JSON.stringify({ 周末: 'Ghi chú riêng của A' }));
  storage.setItem('hsk3_study_summary_l1_v1', JSON.stringify({ note: 'Tóm tắt của A' }));
  storage.setItem('chinese_nguyen_daily_study_v1', JSON.stringify({ '2026-12-21': ['hsk3_1_周末'] }));
  storage.setItem('chinese_nguyen_wrong_words_v1', JSON.stringify({ hsk3_1_周末: { wrongCount: 3 } }));
  storage.setItem('hsk3_theme_mode_v1', 'dark');
  storage.setItem('click_sound_type', 'bamboo');
  storage.setItem('bgm_youtube_favorites', JSON.stringify([{ id: 'yt-1', videoId: 'jfKfPfyJRdk', title: 'Lofi A', url: 'https://www.youtube.com/watch?v=jfKfPfyJRdk' }]));

  // Switch to brand-new Account B -> must be 100% clean slate
  const resB = signInOrSwitchProfile('Tài khoản B', storage, 2000);
  assert.equal(resB.ok, true);
  assert.equal(resB.isNewProfile, true);
  assert.equal(getActiveProfileId(storage), 'tai-khoan-b');
  assert.equal(storage.getItem('hsk3_lesson_furthest_slide_v1'), null);
  assert.equal(storage.getItem('hsk3_completed_lessons_v1'), null);
  assert.equal(storage.getItem('vocabNotes'), null);
  assert.equal(storage.getItem('hsk3_study_summary_l1_v1'), null);
  assert.equal(storage.getItem('chinese_nguyen_daily_study_v1'), null);
  assert.equal(storage.getItem('chinese_nguyen_wrong_words_v1'), null);
  assert.equal(storage.getItem('hsk3_theme_mode_v1'), null);
  assert.equal(storage.getItem('click_sound_type'), null);
  assert.equal(storage.getItem('bgm_youtube_favorites'), null);

  // Give Account B its own separate note
  storage.setItem('vocabNotes', JSON.stringify({ 打算: 'Ghi chú của B' }));

  // Switch back to Account A -> must restore 100% of A's data without B's data
  const resBackA = signInOrSwitchProfile('Tài khoản A', storage, 3000);
  assert.equal(resBackA.ok, true);
  assert.equal(resBackA.isNewProfile, false);
  assert.equal(getActiveProfileMeta(storage)?.name, 'Tài khoản A');
  assert.equal(storage.getItem('hsk3_lesson_furthest_slide_v1'), JSON.stringify({ 1: 5 }));
  assert.equal(storage.getItem('vocabNotes'), JSON.stringify({ 周末: 'Ghi chú riêng của A' }));
  assert.equal(storage.getItem('hsk3_study_summary_l1_v1'), JSON.stringify({ note: 'Tóm tắt của A' }));
  assert.equal(storage.getItem('hsk3_theme_mode_v1'), 'dark');
  assert.equal(storage.getItem('click_sound_type'), 'bamboo');
  assert.ok(storage.getItem('bgm_youtube_favorites')?.includes('Lofi A'));

  // Deleting non-active Account B works, deleting active Account A is blocked
  assert.equal(deleteSavedProfile('tai-khoan-a', storage), false);
  assert.equal(deleteSavedProfile('tai-khoan-b', storage), true);
  assert.equal(loadProfilesIndex(storage).length, 1);
});

test('export and import JSON backup preserves all data and strips unknown keys safely', () => {
  const storageA = createMemoryStorage();
  signInOrSwitchProfile('Lan Anh', storageA, 1000);
  storageA.setItem('hsk4_completed_lessons_v1', JSON.stringify([1, 3]));
  storageA.setItem('vocabNotes', JSON.stringify({ 法律: 'pháp luật' }));
  syncActiveProfileSnapshot(storageA, 1500);

  const payload = createProfileBackupPayload(storageA, new Date('2026-12-21T10:00:00Z'));
  const serialized = JSON.stringify(payload);

  // Import into a brand-new browser storage
  const storageFresh = createMemoryStorage();
  const imported = importProfileBackupJson(serialized, storageFresh, 2000);
  assert.equal(imported.ok, true);
  assert.equal(imported.profile?.name, 'Lan Anh');
  assert.equal(storageFresh.getItem('hsk4_completed_lessons_v1'), JSON.stringify([1, 3]));
  assert.equal(storageFresh.getItem('vocabNotes'), JSON.stringify({ 法律: 'pháp luật' }));

  // Reject malformed or foreign JSON and strip unknown keys
  assert.equal(parseProfileBackupJson('{bad').ok, false);
  assert.equal(parseProfileBackupJson(JSON.stringify({ app: 'other', data: {} })).ok, false);
  const withForeignKey = parseProfileBackupJson(
    JSON.stringify({
      app: 'han-ngu-cua-nguyen',
      formatVersion: 1,
      data: { vocabNotes: '{"好":"tốt"}', malicious_unknown_key: 'drop-me' },
    })
  );
  assert.equal(withForeignKey.ok, true);
  if (withForeignKey.ok) {
    assert.equal(withForeignKey.payload.data.vocabNotes, '{"好":"tốt"}');
    assert.equal('malicious_unknown_key' in withForeignKey.payload.data, false);
  }
});
