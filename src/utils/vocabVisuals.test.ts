import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_LESSONS } from '../data/index';
import { HSK4_INITIAL_LESSONS } from '../data/hsk4';
import { getVocabVisual } from './vocabVisuals';

describe('vocabVisuals semantic mapper', () => {
  it('maps specific HSK 3 & HSK 4 vocabulary words to exact themed emojis', () => {
    assert.equal(getVocabVisual({ hanzi: '辣椒', meaning: 'ớt', pos: 'n.' }).emoji, '🌶️');
    assert.equal(getVocabVisual({ hanzi: '火锅', meaning: 'lẩu', pos: 'n.' }).emoji, '🍲');
    assert.equal(getVocabVisual({ hanzi: '机场', meaning: 'sân bay', pos: 'n.' }).emoji, '🛫');
    assert.equal(getVocabVisual({ hanzi: '护照', meaning: 'hộ chiếu', pos: 'n.' }).emoji, '🛂');
    assert.equal(getVocabVisual({ hanzi: '医院', meaning: 'bệnh viện', pos: 'n.' }).emoji, '🏥');
    assert.equal(getVocabVisual({ hanzi: '信用卡', meaning: 'thẻ tín dụng', pos: 'n.' }).emoji, '💳');
  });

  it('covers 100% of HSK 3 and HSK 4 vocabulary items with non-empty emoji and style classes', () => {
    const allVocab = [
      ...Object.values(INITIAL_LESSONS).flatMap((l) => l.vocabulary),
      ...Object.values(HSK4_INITIAL_LESSONS).flatMap((l) => l.vocabulary),
    ];
    assert.ok(allVocab.length > 200, 'Expected full HSK 3 & HSK 4 vocabulary set');

    for (const v of allVocab) {
      const badge = getVocabVisual({ hanzi: v.hanzi, meaning: v.meaning, pos: v.pos });
      assert.ok(badge.emoji.length > 0, `Missing emoji for ${v.hanzi}`);
      assert.ok(badge.lightClass.length > 0, `Missing lightClass for ${v.hanzi}`);
      assert.ok(badge.darkClass.length > 0, `Missing darkClass for ${v.hanzi}`);
      assert.ok(badge.labelVn.length > 0, `Missing labelVn for ${v.hanzi}`);
    }
  });

  it('falls back cleanly by part of speech for abstract grammar words', () => {
    const conj = getVocabVisual({ hanzi: '尽管', meaning: 'mặc dù', pos: 'conj.' });
    assert.equal(conj.emoji, '🔗');
    const adv = getVocabVisual({ hanzi: '居然', meaning: 'không ngờ lại', pos: 'adv.' });
    assert.equal(adv.emoji, '🎯');
  });
});
