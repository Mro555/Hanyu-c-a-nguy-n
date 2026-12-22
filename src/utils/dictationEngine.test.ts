import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_DICTATION_HISTORY_KEY,
  buildDictationHint,
  detectDictationInputMode,
  gradeDictationAnswer,
  loadAdminDictationHistory,
  saveAdminDictationSentenceScore,
  tokenizePinyinSyllables,
} from './dictationEngine';
import { STORAGE_ADMIN_SESSION_KEY } from './adminAuthVault';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

describe('dictationEngine grading & hints', () => {
  it('detects Hanzi vs Pinyin input modes accurately', () => {
    assert.equal(detectDictationInputMode('我们去机场接你们'), 'hanzi');
    assert.equal(detectDictationInputMode('women qu jichang'), 'pinyin');
    assert.equal(detectDictationInputMode('wǒmen qù jīchǎng'), 'pinyin');
  });

  it('grades exact Hanzi input at 100% with punctuation ignored', () => {
    const res = gradeDictationAnswer(
      '周末你有什么打算？',
      'Zhōumò nǐ yǒu shénme dǎsuàn?',
      '周末你有什么打算'
    );
    assert.equal(res.mode, 'hanzi');
    assert.equal(res.accuracy, 100);
    assert.equal(res.isPerfect, true);
    assert.equal(res.wrongCount, 0);
    assert.equal(res.missingCount, 0);
    assert.ok(res.tokens.every((t) => t.status === 'correct'));
  });

  it('produces green (correct), red (wrong), and yellow (missing) tokens for imperfect Hanzi', () => {
    const res = gradeDictationAnswer(
      '我早就想好了。',
      'Wǒ zǎo jiù xiǎng hǎo le.',
      '我早就相好'
    );
    assert.equal(res.mode, 'hanzi');
    assert.equal(res.isPerfect, false);
    assert.equal(res.correctCount, 4); // 我 早 就 好
    assert.equal(res.wrongCount, 1); // 相 (expected 想)
    assert.equal(res.missingCount, 1); // 了
    const wrongTok = res.tokens.find((t) => t.status === 'wrong');
    assert.equal(wrongTok?.text, '相');
    assert.equal(wrongTok?.expected, '想');
    const missingTok = res.tokens.find((t) => t.status === 'missing');
    assert.equal(missingTok?.text, '了');
    assert.equal(res.accuracy, Math.round((4 / 6) * 100));
  });

  it('grades Pinyin with tone marks, without tone marks, and with tone numbers', () => {
    const targetCn = '我早就想好了。';
    const targetPy = 'Wǒ zǎo jiù xiǎng hǎo le.';

    const toneless = gradeDictationAnswer(targetCn, targetPy, 'wo zao jiu xiang hao le');
    assert.equal(toneless.mode, 'pinyin');
    assert.equal(toneless.accuracy, 100);
    assert.equal(toneless.isPerfect, true);

    const toneNumbers = gradeDictationAnswer(targetCn, targetPy, 'wo3 zao3 jiu4 xiang3 hao3 le5');
    assert.equal(toneNumbers.accuracy, 100);

    const concatenated = gradeDictationAnswer(targetCn, targetPy, 'wozaojiu xianghaole');
    assert.equal(concatenated.accuracy, 100);
  });

  it('tokenizes standard Pinyin syllables including ü/v normalization', () => {
    assert.deepEqual(tokenizePinyinSyllables('lǚyóu'), ['lu', 'you']);
    assert.deepEqual(tokenizePinyinSyllables('lvyou'), ['lu', 'you']);
  });

  it('reveals progressive 1-character hints while preserving punctuation', () => {
    const h1 = buildDictationHint('周末你有什么打算？', 1);
    assert.equal(h1.revealedDisplay, '周＿＿＿＿＿＿＿？');
    assert.equal(h1.hasMore, true);

    const h3 = buildDictationHint('周末你有什么打算？', 3);
    assert.equal(h3.revealedDisplay, '周末你＿＿＿＿＿？');

    const hFull = buildDictationHint('周末你有什么打算？', 99);
    assert.equal(hFull.revealedDisplay, '周末你有什么打算？');
    assert.equal(hFull.hasMore, false);
  });

  it('strictly isolates Admin dictation history from non-admin sessions', () => {
    const st = createMemoryStorage();

    // Non-admin cannot write or read
    const blocked = saveAdminDictationSentenceScore(
      {
        curriculum: 'hsk3',
        lessonId: 1,
        textIndex: 1,
        textTitle: '课文一',
        lineId: 'l1',
        accuracy: 92,
        totalSentences: 6,
      },
      st,
      true
    );
    assert.equal(blocked, null);
    assert.equal(st.getItem(ADMIN_DICTATION_HISTORY_KEY), null);

    // Activate valid Admin session
    st.setItem(
      STORAGE_ADMIN_SESSION_KEY,
      JSON.stringify({
        active: true,
        role: 'admin',
        displayName: 'A nguyên nè',
        loggedInAt: Date.now(),
      })
    );

    const saved = saveAdminDictationSentenceScore(
      {
        curriculum: 'hsk3',
        lessonId: 1,
        textIndex: 1,
        textTitle: '课文一',
        lineId: 'l1',
        accuracy: 92,
        totalSentences: 6,
      },
      st,
      true
    );
    assert.ok(saved);
    assert.equal(saved.bestAccuracy, 92);
    assert.equal(saved.completedSentences, 1);

    const loaded = loadAdminDictationHistory(st, true);
    assert.equal(loaded['hsk3:1:1'].bestAccuracy, 92);

    // Remove admin session -> history must not leak
    st.removeItem(STORAGE_ADMIN_SESSION_KEY);
    const afterLogout = loadAdminDictationHistory(st, true);
    assert.deepEqual(afterLogout, {});
  });
});
