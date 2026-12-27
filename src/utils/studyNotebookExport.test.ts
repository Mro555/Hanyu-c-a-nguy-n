import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAnkiCsvContent,
  buildPrintableNotebookHtml,
  collectStudyNotebookData,
  escapeCsvField,
} from './studyNotebookExport';
import {
  createEmptyAdminVaultNotes,
  upsertAdminVaultNote,
} from './adminAuthVault';
import { LessonData } from '../types/lesson';
import { WrongWordRecord } from './studyProgress';

const mockHsk3Lessons: Record<number, LessonData> = {
  1: {
    id: 1,
    titleCn: '周末你有什么打算',
    titleVn: 'Cuối tuần bạn có dự định gì?',
    vocabulary: [
      {
        hanzi: '周末',
        pinyin: 'zhōumò',
        pos: 'n.',
        meaning: 'cuối tuần, ngày nghỉ cuối tuần',
        examples: [
          {
            cn: '周末我打算去爬山。',
            pinyin: 'Zhōumò wǒ dǎsuàn qù páshān.',
            vn: 'Cuối tuần tôi dự định đi leo núi.',
          },
        ],
      },
      {
        hanzi: '打算',
        pinyin: 'dǎsuàn',
        pos: 'v./n.',
        meaning: 'dự định, kế hoạch',
      },
    ],
    texts: [],
    grammar: [],
    exercises: [],
  } as unknown as LessonData,
};

const mockHsk4Lessons: Record<number, LessonData> = {
  1: {
    id: 1,
    titleCn: '简单的爱情',
    titleVn: 'Tình yêu giản đơn',
    vocabulary: [
      {
        hanzi: '印象',
        pinyin: 'yìnxiàng',
        pos: 'n.',
        meaning: 'ấn tượng',
      },
    ],
    texts: [],
    grammar: [],
    exercises: [],
  } as unknown as LessonData,
};

const mockWrongWords: WrongWordRecord[] = [
  {
    key: 'hsk3:2:影响',
    hanzi: '影响',
    pinyin: 'yǐngxiǎng',
    pos: 'v./n.',
    meaning: 'ảnh hưởng, tác động',
    lessonId: 2,
    curriculum: 'hsk3',
    wrongCount: 3,
    correctStreak: 0,
    lastWrongAt: 1700000000000,
  },
];

function buildSampleAdminVault() {
  let store = createEmptyAdminVaultNotes();
  store = upsertAdminVaultNote(store, {
    course: 'hsk3',
    lessonId: 1,
    slideType: 'vocab',
    id: '周末',
    label: '周末',
    content: 'Phân biệt "周末" với 星期, <script>alert(1)</script>',
    tags: ['hay_nham', 'thi_hsk'],
    pinned: true,
    now: 5000,
  });
  store = upsertAdminVaultNote(store, {
    course: 'hsk4',
    lessonId: 1,
    slideType: 'study_summary',
    id: 'goalNote',
    label: 'Ghi chú ôn tập Bài 1',
    content: 'Ôn câu chữ 把 và phân biệt 不仅……而且……',
    tags: ['ngu_phap'],
    pinned: false,
    now: 4000,
  });
  return store;
}

test('collectStudyNotebookData strictly hides Admin Vault notes when isAdmin is false', () => {
  const data = collectStudyNotebookData({
    isAdmin: false,
    selection: {
      includeAdminNotes: true, // even if toggled true, must be ignored for non-admin
      adminNoteTagFilter: 'all',
      includeWrongWords: true,
      includeCourseVocab: true,
      vocabCourse: 'hsk3',
      selectedLessonIds: [],
    },
    adminVaultNotes: buildSampleAdminVault(),
    wrongWords: mockWrongWords,
    hsk3Lessons: mockHsk3Lessons,
    hsk4Lessons: mockHsk4Lessons,
  });

  assert.equal(data.adminNotes.length, 0);
  assert.equal(data.wrongWords.length, 1);
  assert.equal(data.courseVocab.length, 2);
});

test('buildAnkiCsvContent outputs UTF-8 BOM, RFC-4180 escaping, and merges matching vocab + Admin notes', () => {
  const data = collectStudyNotebookData({
    isAdmin: true,
    selection: {
      includeAdminNotes: true,
      adminNoteTagFilter: 'all',
      includeWrongWords: true,
      includeCourseVocab: true,
      vocabCourse: 'both',
      selectedLessonIds: [],
    },
    adminVaultNotes: buildSampleAdminVault(),
    wrongWords: mockWrongWords,
    hsk3Lessons: mockHsk3Lessons,
    hsk4Lessons: mockHsk4Lessons,
  });

  const csv = buildAnkiCsvContent(data);
  assert.ok(csv.startsWith('\uFEFFFront,Back,Tags\r\n'), 'Must start with UTF-8 BOM and header');
  assert.ok(csv.includes('hay_nham'), 'Includes Admin color tag in Tags column');
  assert.ok(csv.includes('thi_HSK'), 'Includes thi_HSK tag');
  assert.ok(csv.includes('hay_sai'), 'Includes hay_sai tag for wrong words');
  // Commas and double quotes must be RFC-4180 escaped
  assert.equal(escapeCsvField('a, "b"\nc'), '"a, ""b""\nc"');
  // Matching 周末 vocab card should merge Admin note rather than duplicating Front
  const zhoumoMatches = csv.match(/^周末,/gm) ?? [];
  assert.equal(zhoumoMatches.length, 1);
});

test('buildPrintableNotebookHtml builds clean A4 HTML with pagination CSS and escapes HTML safely', () => {
  const data = collectStudyNotebookData({
    isAdmin: true,
    selection: {
      includeAdminNotes: true,
      adminNoteTagFilter: 'all',
      includeWrongWords: true,
      includeCourseVocab: true,
      vocabCourse: 'hsk3',
      selectedLessonIds: [1],
    },
    adminVaultNotes: buildSampleAdminVault(),
    wrongWords: mockWrongWords,
    hsk3Lessons: mockHsk3Lessons,
    hsk4Lessons: mockHsk4Lessons,
  });

  const html = buildPrintableNotebookHtml(data, new Date('2026-05-15T10:00:00Z'));
  assert.ok(html.includes('Sổ tay Ôn thi — 汉语 của Nguyên'));
  assert.ok(html.includes('15/05/2026'));
  assert.ok(html.includes('@page'));
  assert.ok(html.includes('size: A4'));
  assert.ok(html.includes('break-inside: avoid'));
  assert.ok(html.includes('🔴 #hay_nhầm'));
  assert.ok(html.includes('📌 Đã ghim'));
  assert.ok(!html.includes('<script>alert(1)</script>'), 'Must escape script tags');
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});
