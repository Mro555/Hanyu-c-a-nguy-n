import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_NOTE_TAG_OPTIONS,
  createEmptyAdminVaultNotes,
  flattenAdminVaultNotes,
  getAdminStudySummaryNoteMeta,
  parseAdminVaultNotesStore,
  projectAdminVocabNoteMetaMap,
  upsertAdminVaultNote,
} from './adminAuthVault';

test('parseAdminVaultNotesStore preserves 100% of legacy notes without tags/pinned', () => {
  const legacyRaw = JSON.stringify({
    hsk3: {
      '1': {
        vocab: {
          周末: {
            id: '周末',
            label: '周末',
            content: 'Cuối tuần — dễ nhầm với 星期',
            updatedAt: 1700000000000,
          },
        },
        study_summary: {
          goalNote: 'Ôn lại cấu trúc 打算 và 计划',
        },
      },
    },
    hsk4: {},
  });

  const parsed = parseAdminVaultNotesStore(legacyRaw);
  const vocabEntry = parsed.hsk3['1']?.vocab?.['周末'];
  assert.ok(vocabEntry);
  assert.equal(vocabEntry.content, 'Cuối tuần — dễ nhầm với 星期');
  assert.deepEqual(vocabEntry.tags, []);
  assert.equal(vocabEntry.pinned, false);

  const summaryEntry = parsed.hsk3['1']?.study_summary?.goalNote;
  assert.ok(summaryEntry);
  assert.equal(summaryEntry.content, 'Ôn lại cấu trúc 打算 và 计划');
  assert.deepEqual(summaryEntry.tags, []);
  assert.equal(summaryEntry.pinned, false);
});

test('upsertAdminVaultNote saves tags/pinned and preserves them when updating content only', () => {
  let store = createEmptyAdminVaultNotes();
  store = upsertAdminVaultNote(store, {
    course: 'hsk4',
    lessonId: 2,
    slideType: 'vocab',
    id: '印象',
    label: '印象',
    content: 'Ấn tượng — hay đi với 留下印象',
    tags: ['hay_nham', 'thi_hsk'],
    pinned: true,
    now: 1000,
  });

  // Legacy-style content update omitting tags & pinned must NOT erase them
  store = upsertAdminVaultNote(store, {
    course: 'hsk4',
    lessonId: 2,
    slideType: 'vocab',
    id: '印象',
    label: '印象',
    content: 'Ấn tượng — cụm 留下深刻印象',
    now: 2000,
  });

  const meta = projectAdminVocabNoteMetaMap(store, 'hsk4');
  assert.deepEqual(meta['印象'], {
    tags: ['hay_nham', 'thi_hsk'],
    pinned: true,
  });

  // Study summary meta helper
  store = upsertAdminVaultNote(store, {
    course: 'hsk3',
    lessonId: 3,
    slideType: 'study_summary',
    id: 'goalNote',
    label: 'Ghi chú ôn tập Bài 3',
    content: 'Luyện phân biệt 就 và 才',
    tags: ['ngu_phap', 'quan_trong'],
    pinned: true,
    now: 3000,
  });
  assert.deepEqual(getAdminStudySummaryNoteMeta(store, 'hsk3', 3), {
    tags: ['ngu_phap', 'quan_trong'],
    pinned: true,
  });
});

test('flattenAdminVaultNotes sorts pinned first, filters by tag/pinnedOnly, and matches accent-insensitive queries', () => {
  let store = createEmptyAdminVaultNotes();
  store = upsertAdminVaultNote(store, {
    course: 'hsk3',
    lessonId: 1,
    slideType: 'vocab',
    id: '打算',
    label: '打算',
    content: 'Mẹo nhớ: dùng làm động từ hoặc danh từ',
    tags: ['meo_nho'],
    pinned: false,
    now: 5000, // newer but NOT pinned
  });
  store = upsertAdminVaultNote(store, {
    course: 'hsk4',
    lessonId: 5,
    slideType: 'vocab',
    id: '顺利',
    label: '顺利',
    content: 'Thuận lợi — trọng tâm thi HSK 4',
    tags: ['thi_hsk', 'quan_trong'],
    pinned: true,
    now: 1000, // older but PINNED
  });
  store = upsertAdminVaultNote(store, {
    course: 'hsk3',
    lessonId: 3,
    slideType: 'study_summary',
    id: 'goalNote',
    label: 'Ghi chú ôn tập Bài 3',
    content: 'Phân biệt ngữ pháp 就 và 才 hay nhầm',
    tags: ['ngu_phap', 'hay_nham'],
    pinned: false,
    now: 3000,
  });

  const all = flattenAdminVaultNotes(store);
  assert.equal(all.length, 3);
  assert.equal(all[0].id, '顺利', 'Pinned note must always sort first');
  assert.equal(all[1].id, '打算', 'Unpinned notes sort by updatedAt desc');

  // Filter pinnedOnly
  const pinnedOnly = flattenAdminVaultNotes(store, { pinnedOnly: true });
  assert.deepEqual(
    pinnedOnly.map((n) => n.id),
    ['顺利']
  );

  // Filter by tag
  const grammarOnly = flattenAdminVaultNotes(store, { tag: 'ngu_phap' });
  assert.deepEqual(
    grammarOnly.map((n) => n.id),
    ['goalNote']
  );

  // Accent-insensitive Vietnamese search
  const accentless = flattenAdminVaultNotes(store, { query: 'thuan loi' });
  assert.deepEqual(
    accentless.map((n) => n.id),
    ['顺利']
  );

  const accentlessLesson = flattenAdminVaultNotes(store, { query: 'meo nho dong tu' });
  assert.deepEqual(
    accentlessLesson.map((n) => n.id),
    ['打算']
  );

  // All 5 color tag options exist
  assert.equal(ADMIN_NOTE_TAG_OPTIONS.length, 5);
});
