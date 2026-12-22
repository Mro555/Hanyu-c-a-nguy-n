import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  containsChineseText,
  formatTutorResultForAdminVault,
  normalizeTutorSelection,
} from './aiTutorClient';

describe('Selection AI Tutor Utilities (Admin Pro #6)', () => {
  it('detects Chinese characters and validates 1..120 char selection window', () => {
    assert.equal(containsChineseText('打算'), true);
    assert.equal(containsChineseText('hello world'), false);

    assert.equal(normalizeTutorSelection('   打算   '), '打算');
    assert.equal(normalizeTutorSelection('我们\n去\n机场\n接\n你们'), '我们去机场接你们');
    assert.equal(normalizeTutorSelection('周末你有什么打算？'), '周末你有什么打算？');
    assert.equal(normalizeTutorSelection('only english text'), null);
    assert.equal(normalizeTutorSelection('   '), null);
    assert.equal(normalizeTutorSelection('中'.repeat(121)), null);
    assert.equal(normalizeTutorSelection('中'.repeat(120))?.length, 120);
  });

  it('formats structured AI tutor response cleanly for Admin Notes Vault', () => {
    const text = formatTutorResultForAdminVault(
      '打算',
      {
        curriculum: 'hsk3',
        lessonId: 1,
        lessonTitleCn: '周末你有什么打算',
        lessonTitleVn: 'Cuối tuần bạn có dự định gì',
      },
      {
        selectedText: '打算',
        pinyin: 'dǎsuàn',
        explanationVn: 'Vừa là động từ (dự định làm gì), vừa là danh từ (kế hoạch).',
        comparisons: [
          {
            term: '计划',
            pinyin: 'jìhuà',
            differenceVn: '计划 mang sắc thái kế hoạch bài bản, trang trọng hơn 打算.',
          },
        ],
        examples: [
          {
            cn: '我打算周末去爬山。',
            pinyin: 'Wǒ dǎsuàn zhōumò qù páshān.',
            vn: 'Tôi dự định cuối tuần đi leo núi.',
          },
        ],
        miniQuiz: {
          question: 'Câu nào dùng 打算 tự nhiên nhất?',
          options: ['A', 'B', 'C', 'D'],
          correctIndex: 0,
          explanationVn: 'Giải thích ngắn.',
        },
      },
      [{ id: '1', role: 'user', content: 'Có dùng phủ định 不打算 được không?' }]
    );

    assert.match(text, /\[Gia sư AI · HSK 3 Bài 1\] 打算 \(dǎsuàn\)/);
    assert.match(text, /1\. Giải thích & Cách dùng:/);
    assert.match(text, /2\. Phân biệt dễ nhầm:/);
    assert.match(text, /计划 \(jìhuà\)/);
    assert.match(text, /3\. Ví dụ đời sống:/);
    assert.match(text, /我打算周末去爬山。/);
    assert.match(text, /4\. Hỏi thêm:/);
  });
});
