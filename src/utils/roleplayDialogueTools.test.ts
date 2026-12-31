import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ROLEPLAY_FONT_SCALES,
  ROLEPLAY_PREFS_STORAGE_KEY,
  createDefaultDisplayPrefs,
  getGlobalRoleplayDictionary,
  loadRoleplayDisplayPrefs,
  resolveShowPinyin,
  resolveShowVi,
  saveRoleplayDisplayPrefs,
  sliceTokensByCharCount,
  tokenizeRoleplayChinese,
} from './roleplayDialogueTools';

test('Display preferences initialize per difficulty defaults and respect explicit toggles', () => {
  const defaults = createDefaultDisplayPrefs();
  assert.equal(defaults.fontSize, 'medium');

  // Difficulty defaults: easy (Pinyin+Vi), medium (Pinyin only), hard (neither)
  assert.equal(resolveShowPinyin(defaults, 'easy'), true);
  assert.equal(resolveShowVi(defaults, 'easy'), true);
  assert.equal(resolveShowPinyin(defaults, 'medium'), true);
  assert.equal(resolveShowVi(defaults, 'medium'), false);
  assert.equal(resolveShowPinyin(defaults, 'hard'), false);
  assert.equal(resolveShowVi(defaults, 'hard'), false);

  // Explicit user overrides
  const customized = {
    fontSize: 'large' as const,
    showPinyinByDifficulty: { hard: true, easy: false },
    showViByDifficulty: { medium: true },
  };
  assert.equal(resolveShowPinyin(customized, 'hard'), true);
  assert.equal(resolveShowPinyin(customized, 'easy'), false);
  assert.equal(resolveShowVi(customized, 'medium'), true);
  assert.equal(resolveShowVi(customized, 'hard'), false);
});

test('Font size scales match exact Tailwind size tiers (Nhỏ / Vừa / To)', () => {
  assert.equal(ROLEPLAY_FONT_SCALES.small.hanzi, 'text-base');
  assert.equal(ROLEPLAY_FONT_SCALES.small.pinyin, 'text-xs');
  assert.equal(ROLEPLAY_FONT_SCALES.small.vi, 'text-xs');

  assert.equal(ROLEPLAY_FONT_SCALES.medium.hanzi, 'text-lg md:text-xl');
  assert.equal(ROLEPLAY_FONT_SCALES.medium.pinyin, 'text-sm');
  assert.equal(ROLEPLAY_FONT_SCALES.medium.vi, 'text-sm');

  assert.equal(ROLEPLAY_FONT_SCALES.large.hanzi, 'text-2xl md:text-3xl');
  assert.equal(ROLEPLAY_FONT_SCALES.large.pinyin, 'text-base');
  assert.equal(ROLEPLAY_FONT_SCALES.large.vi, 'text-base');
});

test('Display preferences round-trip cleanly via localStorage (nguyen_hsk_roleplay_prefs_v1)', () => {
  const store = new Map<string, string>();
  const mockWindow = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  };
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = mockWindow;

  try {
    saveRoleplayDisplayPrefs({
      fontSize: 'large',
      showPinyinByDifficulty: { hard: true },
      showViByDifficulty: { easy: false, medium: true },
    });
    assert.ok(store.has(ROLEPLAY_PREFS_STORAGE_KEY));

    const loaded = loadRoleplayDisplayPrefs();
    assert.equal(loaded.fontSize, 'large');
    assert.equal(loaded.showPinyinByDifficulty.hard, true);
    assert.equal(loaded.showViByDifficulty.easy, false);
    assert.equal(loaded.showViByDifficulty.medium, true);
  } finally {
    (globalThis as Record<string, unknown>).window = prevWindow;
  }
});

test('Global Roleplay dictionary loads HSK 3 (18 lessons) + HSK 4 (20 lessons) with lesson source badges', () => {
  const dict = getGlobalRoleplayDictionary();
  // HSK 3 Lesson 1 word
  assert.ok(dict['行李']);
  assert.equal(dict['行李'].sourceBadge, 'HSK 3 · Bài 1');
  // HSK 4 word (e.g. from HSK 4 lessons)
  const hsk4Entries = Object.values(dict).filter((e) =>
    e.sourceBadge.startsWith('HSK 4 · Bài')
  );
  assert.ok(
    hsk4Entries.length >= 200,
    `Expected >= 200 HSK 4 lesson entries, got ${hsk4Entries.length}`
  );
});

test('Longest-match Chinese tokenizer prioritizes targetVocab, resolves compounds, and keeps punctuation non-clickable', () => {
  const targetVocab = [
    { hanzi: '洗菜', pinyin: 'xǐcài', meaningVi: 'rửa rau' },
    { hanzi: '端出去', pinyin: 'duān chūqù', meaningVi: 'bưng ra ngoài' },
  ];

  const sentence = '小原，你帮妈妈洗菜，再端出去吧！';
  const tokens = tokenizeRoleplayChinese(sentence, targetVocab);

  // Reconstruction must be 100% lossless
  assert.equal(
    tokens.map((t) => t.text).join(''),
    sentence
  );

  const xiCai = tokens.find((t) => t.text === '洗菜');
  assert.ok(xiCai, 'Expected 洗菜 as a single matched token');
  assert.equal(xiCai.isChinese, true);
  assert.equal(xiCai.isTargetVocab, true);
  assert.equal(xiCai.entry?.meaningVi, 'rửa rau');

  const duanChuQu = tokens.find((t) => t.text === '端出去');
  assert.ok(duanChuQu, 'Expected 3-char targetVocab 端出去 as a single token');
  assert.equal(duanChuQu.isTargetVocab, true);

  const comma = tokens.find((t) => t.text === '，');
  assert.ok(comma);
  assert.equal(comma.isChinese, false);

  const excl = tokens.find((t) => t.text === '！');
  assert.ok(excl);
  assert.equal(excl.isChinese, false);

  // Typewriter slicing must preserve exact character count
  const sliced = sliceTokensByCharCount(tokens, 5);
  assert.equal(
    sliced.map((t) => t.text).join(''),
    sentence.slice(0, 5)
  );
});
