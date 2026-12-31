import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_ROLEPLAY_SCENARIOS } from '../data/roleplayScenarios/index';
import { AMBIENT_GREETINGS } from '../data/roleplayWorldConfig';
import { ROLEPLAY_DICTIONARY } from '../data/roleplayDictionary';
import {
  ROLEPLAY_FONT_SCALES,
  ROLEPLAY_PREFS_STORAGE_KEY,
  createDefaultDisplayPrefs,
  getGlobalRoleplayDictionary,
  loadRoleplayDisplayPrefs,
  resolveRoleplayTargetVocabEntry,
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

test('ROLEPLAY_DICTIONARY achieves 100% zero-gap coverage across all 40 scenarios (Đợt 1–6) and 14 ambient greetings', () => {
  const validHskLevels = new Set([
    'HSK 1',
    'HSK 2',
    'HSK 3',
    'HSK 4',
    'HSK 5+',
    'Khẩu ngữ',
  ]);

  assert.ok(
    Object.keys(ROLEPLAY_DICTIONARY).length >= 900,
    'ROLEPLAY_DICTIONARY should contain comprehensive supplemental entries'
  );

  // Every entry in ROLEPLAY_DICTIONARY itself must have all 4 mandatory fields
  for (const [key, entry] of Object.entries(ROLEPLAY_DICTIONARY)) {
    assert.equal(entry.hanzi, key);
    assert.ok(entry.pinyin.trim().length > 0, `Missing pinyin for ${key}`);
    assert.ok(entry.pos.trim().length > 0, `Missing pos for ${key}`);
    assert.ok(!/[\u4e00-\u9fff]/.test(entry.pos), `POS must be Vietnamese for ${key}: ${entry.pos}`);
    assert.ok(entry.meaningVi.trim().length > 0, `Missing meaningVi for ${key}`);
    assert.ok(
      validHskLevels.has(entry.hskLevel),
      `Invalid hskLevel for ${key}: ${entry.hskLevel}`
    );
  }

  let totalChineseTokens = 0;

  // Scan every single NPC line, A/B/C choice, NPC reply, and targetVocab across all 40 scenarios
  for (const sc of ALL_ROLEPLAY_SCENARIOS) {
    for (const tv of sc.targetVocab) {
      const resolved = resolveRoleplayTargetVocabEntry(tv, sc.lessonRef);
      assert.ok(resolved.pinyin.trim().length > 0, `Missing targetVocab pinyin: ${sc.id}/${tv.hanzi}`);
      assert.ok(resolved.pos.trim().length > 0, `Missing targetVocab pos: ${sc.id}/${tv.hanzi}`);
      assert.ok(!/[\u4e00-\u9fff]/.test(resolved.pos), `Non-Vietnamese POS for targetVocab ${tv.hanzi}: ${resolved.pos}`);
      assert.ok(resolved.meaningVi.trim().length > 0, `Missing targetVocab meaningVi: ${sc.id}/${tv.hanzi}`);
      assert.ok(validHskLevels.has(resolved.hskLevel), `Invalid targetVocab hskLevel: ${tv.hanzi}`);
    }

    for (const turn of sc.turns) {
      const lines = [
        turn.npcLineZh,
        ...turn.choices.flatMap((c) => [c.textZh, c.npcReplyZh]),
      ];
      for (const line of lines) {
        const tokens = tokenizeRoleplayChinese(line, sc.targetVocab);
        assert.equal(tokens.map((t) => t.text).join(''), line);
        for (const tok of tokens) {
          if (!tok.isChinese) continue;
          totalChineseTokens++;
          assert.ok(tok.entry, `Null dictionary entry for "${tok.text}" in "${line}"`);
          assert.ok(tok.entry.pinyin.trim().length > 0, `Empty pinyin for "${tok.text}"`);
          assert.ok(tok.entry.pos.trim().length > 0, `Empty pos for "${tok.text}"`);
          assert.ok(
            !/[\u4e00-\u9fff]/.test(tok.entry.pos) && tok.entry.pos !== 'int.',
            `POS must be clean Vietnamese for "${tok.text}": got "${tok.entry.pos}"`
          );
          assert.ok(tok.entry.meaningVi.trim().length > 0, `Empty meaningVi for "${tok.text}"`);
          assert.ok(
            validHskLevels.has(tok.entry.hskLevel),
            `Invalid hskLevel for "${tok.text}": ${tok.entry.hskLevel}`
          );
        }
      }
    }
  }

  // Scan all 14 NPC ambient greetings
  for (const [npcId, gr] of Object.entries(AMBIENT_GREETINGS)) {
    const tokens = tokenizeRoleplayChinese(gr.lineZh, []);
    for (const tok of tokens) {
      if (!tok.isChinese) continue;
      totalChineseTokens++;
      assert.ok(tok.entry, `Null entry in ambient greeting (${npcId}): "${tok.text}"`);
      assert.ok(tok.entry.pinyin.trim().length > 0);
      assert.ok(tok.entry.pos.trim().length > 0);
      assert.ok(tok.entry.meaningVi.trim().length > 0);
      assert.ok(validHskLevels.has(tok.entry.hskLevel));
    }
  }

  assert.ok(totalChineseTokens >= 10000, `Expected >= 10,000 scanned tokens, got ${totalChineseTokens}`);

  // Key idioms & compounds resolve cleanly as single interactive tokens
  const idiomTokens = tokenizeRoleplayChinese('物美价廉，好心当成驴肝肺，循序渐进，性价比很高，鸳鸯锅！');
  for (const expected of ['物美价廉', '好心当成驴肝肺', '循序渐进', '性价比', '鸳鸯锅']) {
    const match = idiomTokens.find((t) => t.text === expected);
    assert.ok(match && match.entry, `Expected compound/idiom "${expected}" to match as a single token`);
    assert.ok(match.entry.pos.length > 0 && validHskLevels.has(match.entry.hskLevel));
  }
});

