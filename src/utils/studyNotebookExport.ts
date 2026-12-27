/**
 * Personal Study Notebook Exporter (#10):
 * 1. Printable A4 HTML / Save as PDF (0 external libraries, crisp Chinese + Vietnamese fonts,
 *    isolated light theme via hidden iframe print — never calls window.open).
 * 2. Anki / Quizlet compatible UTF-8 BOM CSV (`Front,Back,Tags`).
 *
 * Security invariant: Admin Vault notes are strictly excluded whenever `isAdmin !== true`.
 */

import { HskCurriculum, LessonData } from '../types/lesson';
import { WrongWordRecord } from './studyProgress';
import {
  AdminNoteTagId,
  AdminVaultNotesStore,
  FlattenedAdminNote,
  flattenAdminVaultNotes,
  getAdminNoteTagOption,
} from './adminAuthVault';

export interface StudyNotebookExportSelection {
  includeAdminNotes: boolean;
  adminNoteTagFilter: 'all' | AdminNoteTagId;
  adminPinnedOnly?: boolean;
  includeWrongWords: boolean;
  includeCourseVocab: boolean;
  vocabCourse: 'hsk3' | 'hsk4' | 'both';
  /** Empty array means all lessons of the chosen course(s) */
  selectedLessonIds: number[];
}

export interface NotebookVocabRow {
  course: HskCurriculum;
  lessonId: number;
  lessonTitle?: string;
  hanzi: string;
  pinyin: string;
  meaning: string;
  pos?: string;
  exampleCn?: string;
  exampleVn?: string;
  wrongCount?: number;
}

export interface CollectedStudyNotebookData {
  adminNotes: FlattenedAdminNote[];
  wrongWords: NotebookVocabRow[];
  courseVocab: NotebookVocabRow[];
  totalVocabCount: number;
  totalNoteCount: number;
  totalExportItems: number;
}

export interface CollectStudyNotebookParams {
  isAdmin: boolean;
  selection: StudyNotebookExportSelection;
  adminVaultNotes: AdminVaultNotesStore;
  wrongWords: WrongWordRecord[];
  hsk3Lessons: Record<number, LessonData>;
  hsk4Lessons: Record<number, LessonData>;
}

export function collectStudyNotebookData({
  isAdmin,
  selection,
  adminVaultNotes,
  wrongWords,
  hsk3Lessons,
  hsk4Lessons,
}: CollectStudyNotebookParams): CollectedStudyNotebookData {
  const adminNotes: FlattenedAdminNote[] =
    isAdmin && selection.includeAdminNotes
      ? flattenAdminVaultNotes(adminVaultNotes, {
          course: 'all',
          tag: selection.adminNoteTagFilter,
          pinnedOnly: selection.adminPinnedOnly === true,
        })
      : [];

  const wrongWordRows: NotebookVocabRow[] = selection.includeWrongWords
    ? wrongWords
        .filter((w) => w.hanzi && w.hanzi.trim())
        .map((w) => ({
          course: w.curriculum === 'hsk4' ? 'hsk4' : 'hsk3',
          lessonId: w.lessonId || 0,
          hanzi: w.hanzi.trim(),
          pinyin: (w.pinyin ?? '').trim(),
          meaning: (w.meaning ?? '').trim(),
          pos: w.pos,
          exampleCn: w.exampleCn,
          exampleVn: w.exampleVn,
          wrongCount: w.wrongCount,
        }))
    : [];

  const courseVocabRows: NotebookVocabRow[] = [];
  if (selection.includeCourseVocab) {
    const selectedSet =
      selection.selectedLessonIds.length > 0
        ? new Set(selection.selectedLessonIds)
        : null;

    const appendCourse = (
      course: HskCurriculum,
      map: Record<number, LessonData>
    ) => {
      const lessonIds = Object.keys(map)
        .map(Number)
        .filter((n) => Number.isFinite(n))
        .sort((a, b) => a - b);

      for (const lid of lessonIds) {
        if (selectedSet && !selectedSet.has(lid)) continue;
        const lesson = map[lid];
        if (!lesson?.vocabulary?.length) continue;
        for (const v of lesson.vocabulary) {
          if (!v.hanzi?.trim()) continue;
          courseVocabRows.push({
            course,
            lessonId: lid,
            lessonTitle: lesson.titleVn || lesson.titleCn,
            hanzi: v.hanzi.trim(),
            pinyin: (v.pinyin ?? '').trim(),
            meaning: (v.meaning ?? '').trim(),
            pos: v.pos,
            exampleCn: v.examples?.[0]?.cn,
            exampleVn: v.examples?.[0]?.vn,
          });
        }
      }
    };

    if (selection.vocabCourse === 'hsk3' || selection.vocabCourse === 'both') {
      appendCourse('hsk3', hsk3Lessons);
    }
    if (selection.vocabCourse === 'hsk4' || selection.vocabCourse === 'both') {
      appendCourse('hsk4', hsk4Lessons);
    }
  }

  const totalVocabCount = wrongWordRows.length + courseVocabRows.length;
  const totalNoteCount = adminNotes.length;

  return {
    adminNotes,
    wrongWords: wrongWordRows,
    courseVocab: courseVocabRows,
    totalVocabCount,
    totalNoteCount,
    totalExportItems: totalVocabCount + totalNoteCount,
  };
}

export function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeCsvField(raw: string): string {
  const str = String(raw ?? '').replace(/\r\n/g, '\n');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatVietnameseDate(date: Date): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

export function formatExportFilenameDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatCourseBadge(course: HskCurriculum): string {
  return course === 'hsk4' ? 'HSK 4' : 'HSK 3';
}

function formatCourseTag(course: HskCurriculum): string {
  return course === 'hsk4' ? 'HSK4' : 'HSK3';
}

function getSlideTypeVietnamese(slideType: FlattenedAdminNote['slideType']): string {
  if (slideType === 'vocab') return 'Từ vựng';
  if (slideType === 'study_summary') return 'Tổng kết ôn tập';
  return 'Ghi chú bài';
}

/**
 * Generates an Anki / Quizlet compatible CSV string starting with UTF-8 BOM (`\uFEFF`).
 * Columns: `Front,Back,Tags`
 * Deduplicates matching Hanzi cards while merging notes and color tags cleanly.
 */
export function buildAnkiCsvContent(data: CollectedStudyNotebookData): string {
  const BOM = '\uFEFF';
  const rows: Array<{ front: string; back: string; tags: string[] }> = [];
  const rowIndexByFront = new Map<string, number>();

  const upsertCard = (front: string, backPart: string, tags: string[]) => {
    const cleanFront = front.trim();
    if (!cleanFront) return;
    const existingIdx = rowIndexByFront.get(cleanFront);
    if (existingIdx !== undefined) {
      const existing = rows[existingIdx];
      if (backPart && !existing.back.includes(backPart)) {
        existing.back = existing.back ? `${existing.back}\n${backPart}` : backPart;
      }
      for (const t of tags) {
        if (t && !existing.tags.includes(t)) existing.tags.push(t);
      }
      return;
    }
    const uniqueTags = Array.from(new Set(tags.filter(Boolean)));
    rowIndexByFront.set(cleanFront, rows.length);
    rows.push({
      front: cleanFront,
      back: backPart,
      tags: uniqueTags,
    });
  };

  for (const w of data.wrongWords) {
    const baseParts = [w.pinyin, w.meaning].filter(Boolean).join(' — ');
    const examplePart = w.exampleCn
      ? `Ví dụ: ${w.exampleCn}${w.exampleVn ? ` (${w.exampleVn})` : ''}`
      : '';
    const back = [baseParts, examplePart].filter(Boolean).join('\n');
    const tags = [
      formatCourseTag(w.course),
      w.lessonId > 0 ? `Bai_${w.lessonId}` : '',
      'hay_sai',
    ];
    upsertCard(w.hanzi, back, tags);
  }

  for (const v of data.courseVocab) {
    const baseParts = [v.pinyin, v.meaning].filter(Boolean).join(' — ');
    const examplePart = v.exampleCn
      ? `Ví dụ: ${v.exampleCn}${v.exampleVn ? ` (${v.exampleVn})` : ''}`
      : '';
    const back = [baseParts, examplePart].filter(Boolean).join('\n');
    const tags = [
      formatCourseTag(v.course),
      v.lessonId > 0 ? `Bai_${v.lessonId}` : '',
    ];
    upsertCard(v.hanzi, back, tags);
  }

  for (const n of data.adminNotes) {
    const tagTokens = [
      formatCourseTag(n.course),
      n.lessonId > 0 ? `Bai_${n.lessonId}` : 'Ghi_chu_chung',
      ...n.tags.map((t) => getAdminNoteTagOption(t).csvTag),
      ...(n.pinned ? ['ghim'] : []),
    ];
    const hasExistingVocab = rowIndexByFront.has(n.label.trim());
    const noteBody = hasExistingVocab
      ? `Ghi chú: ${n.content}`
      : n.content;
    upsertCard(n.label, noteBody, tagTokens);
  }

  const lines: string[] = ['Front,Back,Tags'];
  for (const r of rows) {
    lines.push(
      [
        escapeCsvField(r.front),
        escapeCsvField(r.back),
        escapeCsvField(r.tags.join(' ')),
      ].join(',')
    );
  }

  return BOM + lines.join('\r\n') + '\r\n';
}

/**
 * Generates a clean, self-contained A4 printable HTML document with `@media print`
 * pagination rules and full Chinese + Vietnamese typography.
 */
export function buildPrintableNotebookHtml(
  data: CollectedStudyNotebookData,
  exportedAt: Date = new Date()
): string {
  const dateStr = formatVietnameseDate(exportedAt);

  const renderVocabTable = (
    title: string,
    subtitle: string,
    rows: NotebookVocabRow[],
    showWrongBadge: boolean
  ) => {
    if (rows.length === 0) return '';
    const bodyHtml = rows
      .map((row) => {
        const lessonText =
          row.lessonId > 0
            ? `${formatCourseBadge(row.course)} · Bài ${row.lessonId}`
            : formatCourseBadge(row.course);
        const wrongBadge =
          showWrongBadge && row.wrongCount && row.wrongCount > 0
            ? `<div class="wrong-pill">Sai ${row.wrongCount} lần</div>`
            : '';
        const exampleHtml = row.exampleCn
          ? `<div class="example-line"><span class="hanzi-inline">${escapeHtml(
              row.exampleCn
            )}</span>${
              row.exampleVn ? ` — ${escapeHtml(row.exampleVn)}` : ''
            }</div>`
          : '';
        return `
          <tr>
            <td class="col-hanzi">${escapeHtml(row.hanzi)}</td>
            <td class="col-pinyin">${escapeHtml(row.pinyin)}</td>
            <td class="col-meaning">
              <div>${escapeHtml(row.meaning)}</div>
              ${exampleHtml}
            </td>
            <td class="col-lesson">
              <div>${escapeHtml(lessonText)}</div>
              ${wrongBadge}
            </td>
          </tr>
        `;
      })
      .join('');

    return `
      <section class="notebook-section">
        <div class="section-header">
          <h2>${escapeHtml(title)}</h2>
          <span class="section-count">${rows.length} từ</span>
        </div>
        ${subtitle ? `<p class="section-sub">${escapeHtml(subtitle)}</p>` : ''}
        <table class="vocab-table">
          <thead>
            <tr>
              <th style="width: 19%">Chữ Hán</th>
              <th style="width: 22%">Pinyin</th>
              <th style="width: 42%">Nghĩa Việt</th>
              <th style="width: 17%">Bài</th>
            </tr>
          </thead>
          <tbody>
            ${bodyHtml}
          </tbody>
        </table>
      </section>
    `;
  };

  const renderAdminNotesSection = (notes: FlattenedAdminNote[]) => {
    if (notes.length === 0) return '';
    const cardsHtml = notes
      .map((note) => {
        const lessonLabel =
          note.lessonId > 0
            ? `${formatCourseBadge(note.course)} · Bài ${note.lessonId}`
            : `${formatCourseBadge(note.course)} · Chung`;
        const tagsHtml = note.tags
          .map((t) => {
            const opt = getAdminNoteTagOption(t);
            return `<span class="tag-pill" style="background:${opt.printBg};color:${opt.printColor};border-color:${opt.printBorder};">${escapeHtml(
              opt.label
            )}</span>`;
          })
          .join('');
        const pinHtml = note.pinned
          ? `<span class="pin-pill">📌 Đã ghim</span>`
          : '';

        return `
          <article class="note-card">
            <div class="note-meta">
              <span class="course-pill">${escapeHtml(lessonLabel)}</span>
              <span class="type-pill">${escapeHtml(
                getSlideTypeVietnamese(note.slideType)
              )}</span>
              <strong class="note-label">${escapeHtml(note.label)}</strong>
              ${pinHtml}
              ${tagsHtml}
            </div>
            <div class="note-body">${escapeHtml(note.content)}</div>
          </article>
        `;
      })
      .join('');

    return `
      <section class="notebook-section">
        <div class="section-header">
          <h2>Kho ghi chú Admin</h2>
          <span class="section-count">${notes.length} ghi chú</span>
        </div>
        <p class="section-sub">Tổng hợp ghi chú cá nhân, mẹo nhớ và lưu ý trọng tâm (ghi chú đã ghim xếp đầu trang).</p>
        <div class="notes-grid">
          ${cardsHtml}
        </div>
      </section>
    `;
  };

  const sectionsHtml = [
    renderAdminNotesSection(data.adminNotes),
    renderVocabTable(
      'Danh sách Từ vựng hay sai',
      'Các từ cần ưu tiên ôn lại từ Flashcard, Trò chơi và Thi thử.',
      data.wrongWords,
      true
    ),
    renderVocabTable(
      'Bảng Từ vựng theo khóa / bài',
      'Hệ thống từ mới chuẩn HSK kèm Pinyin và nghĩa tiếng Việt.',
      data.courseVocab,
      false
    ),
  ]
    .filter(Boolean)
    .join('\n');

  const emptyStateHtml =
    data.totalExportItems === 0
      ? `<div class="empty-box">Chưa có mục nào được chọn để xuất.</div>`
      : '';

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Sổ tay Ôn thi — 汉语 của Nguyên (${escapeHtml(dateStr)})</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff;
      color: #0f172a;
      font-family: 'Inter', 'Segoe UI', 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
      font-size: 11pt;
      line-height: 1.48;
    }
    .page-wrap {
      max-width: 190mm;
      margin: 0 auto;
      padding: 4mm 0;
    }
    .doc-header {
      border-bottom: 2px solid #2e7d32;
      padding-bottom: 10px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
      flex-wrap: wrap;
    }
    .doc-title {
      margin: 0;
      font-size: 17pt;
      font-weight: 800;
      color: #14532d;
      letter-spacing: -0.01em;
    }
    .doc-meta {
      font-size: 9.5pt;
      color: #475569;
      text-align: right;
    }
    .doc-meta strong {
      color: #0f172a;
    }
    .notebook-section {
      margin-bottom: 18px;
    }
    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-left: 4px solid #559e2d;
      padding: 3px 0 3px 10px;
      margin-bottom: 6px;
      break-after: avoid;
      page-break-after: avoid;
    }
    .section-header h2 {
      margin: 0;
      font-size: 12.5pt;
      font-weight: 800;
      color: #0f172a;
    }
    .section-count {
      font-size: 9pt;
      font-weight: 700;
      color: #166534;
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 999px;
      padding: 2px 9px;
    }
    .section-sub {
      margin: 0 0 8px 0;
      font-size: 9pt;
      color: #64748b;
    }
    .vocab-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9.8pt;
      table-layout: fixed;
    }
    .vocab-table thead {
      display: table-header-group;
    }
    .vocab-table th {
      background: #f1f8e9;
      color: #14532d;
      font-weight: 800;
      text-align: left;
      padding: 6px 8px;
      border: 1px solid #cbd5e1;
      font-size: 9.2pt;
    }
    .vocab-table td {
      padding: 6px 8px;
      border: 1px solid #cbd5e1;
      vertical-align: top;
      word-wrap: break-word;
    }
    .vocab-table tbody tr:nth-child(even) {
      background: #fafafa;
    }
    .vocab-table tr {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .col-hanzi {
      font-size: 13pt;
      font-weight: 800;
      color: #0f172a;
      font-family: 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
    }
    .col-pinyin {
      font-weight: 600;
      color: #1e3a8a;
    }
    .col-meaning {
      color: #1e293b;
    }
    .example-line {
      margin-top: 3px;
      font-size: 8.5pt;
      color: #475569;
    }
    .hanzi-inline {
      font-family: 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
      color: #0f172a;
      font-weight: 600;
    }
    .col-lesson {
      font-size: 8.8pt;
      font-weight: 600;
      color: #334155;
    }
    .wrong-pill {
      display: inline-block;
      margin-top: 3px;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 8pt;
      font-weight: 700;
      background: #fee2e2;
      color: #991b1b;
      border: 1px solid #fca5a5;
    }
    .notes-grid {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .note-card {
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 8px 10px;
      background: #ffffff;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .note-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 5px;
      margin-bottom: 5px;
    }
    .course-pill {
      font-size: 8.2pt;
      font-weight: 800;
      background: #e2e8f0;
      color: #0f172a;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .type-pill {
      font-size: 8pt;
      font-weight: 600;
      color: #92400e;
      background: #fef3c7;
      padding: 1px 6px;
      border-radius: 4px;
    }
    .note-label {
      font-size: 11.5pt;
      color: #0f172a;
      font-family: 'PingFang SC', 'Microsoft YaHei', 'Noto Sans SC', sans-serif;
    }
    .pin-pill {
      font-size: 8pt;
      font-weight: 700;
      background: #fef9c3;
      color: #854d0e;
      border: 1px solid #fde047;
      border-radius: 4px;
      padding: 1px 6px;
    }
    .tag-pill {
      font-size: 8pt;
      font-weight: 700;
      border: 1px solid;
      border-radius: 4px;
      padding: 1px 6px;
    }
    .note-body {
      font-size: 9.8pt;
      color: #1e293b;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .empty-box {
      padding: 24px;
      text-align: center;
      border: 1px dashed #94a3b8;
      border-radius: 8px;
      color: #475569;
    }
    .doc-footer {
      margin-top: 16px;
      padding-top: 8px;
      border-top: 1px solid #e2e8f0;
      font-size: 8.5pt;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .page-wrap {
        max-width: none;
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="page-wrap">
    <header class="doc-header">
      <div>
        <h1 class="doc-title">Sổ tay Ôn thi — 汉语 của Nguyên</h1>
      </div>
      <div class="doc-meta">
        <div>Ngày xuất: <strong>${escapeHtml(dateStr)}</strong></div>
        <div>Tổng cộng: <strong>${data.totalVocabCount}</strong> từ vựng · <strong>${data.totalNoteCount}</strong> ghi chú</div>
      </div>
    </header>
    ${sectionsHtml}
    ${emptyStateHtml}
    <footer class="doc-footer">
      <span>Sổ tay Ôn thi — 汉语 của Nguyên</span>
      <span>In chuẩn A4 · ${escapeHtml(dateStr)}</span>
    </footer>
  </div>
</body>
</html>`;
}

/**
 * Triggers the browser's native Print / Save as PDF dialog using an isolated hidden iframe
 * (never relies on window.open so it works reliably inside sandboxed iframes).
 */
export function triggerPrintableHtmlPrint(html: string): boolean {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return false;
  }

  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    document.body.appendChild(iframe);

    const cleanup = () => {
      try {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      } catch {
        // ignore cleanup errors
      }
    };

    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc || !iframe.contentWindow) {
      cleanup();
      return false;
    }

    doc.open();
    doc.write(html);
    doc.close();

    const runPrint = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // fallback ignored
      } finally {
        window.setTimeout(cleanup, 1500);
      }
    };

    if (doc.readyState === 'complete') {
      window.setTimeout(runPrint, 80);
    } else {
      iframe.onload = () => {
        window.setTimeout(runPrint, 80);
      };
      // Safety fallback in case onload doesn't fire after doc.write
      window.setTimeout(runPrint, 350);
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Triggers a local browser download of the UTF-8 BOM CSV file.
 */
export function triggerCsvDownload(
  csvContent: string,
  filename: string = `so-tay-on-thi-hanyu-${formatExportFilenameDate()}.csv`
): boolean {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') {
    return false;
  }

  try {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
