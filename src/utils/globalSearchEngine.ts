/**
 * Local Instant Global Search Engine across ALL loaded HSK 3 & HSK 4 lessons (#3).
 *
 * Supports:
 * - Hanzi (exact, prefix, substring)
 * - Pinyin with tones OR toneless (e.g. "qianzheng" / "qian zheng" -> "qiānzhèng" / "签证")
 * - Vietnamese meaning (accent-insensitive including đ -> d)
 * - Grouped top-25 results across Vocab (生词), Grammar (语法), and Dialogue Text (课文)
 * - Exact slide index resolution for 1-click navigation across HSK 3 & HSK 4
 */

import { HskCurriculum, LessonData } from '../types/lesson';
import { buildLessonSlides } from './slideBuilder';

export type GlobalSearchResultKind = 'vocab' | 'grammar' | 'text';

export type GlobalSearchSlideTarget =
  | { type: 'vocab' }
  | { type: 'grammar'; grammarNumber: number }
  | { type: 'text_dialogue'; textIndex: number };

export interface GlobalSearchEntry {
  id: string;
  kind: GlobalSearchResultKind;
  curriculum: HskCurriculum;
  lessonId: number;
  lessonBadge: string;
  lessonTitle: string;
  title: string;
  subtitle: string;
  meaning: string;
  pos?: string;
  hanziForSpeech: string;
  slideTarget: GlobalSearchSlideTarget;
  // Precomputed normalized search fields
  hanziNorm: string;
  pinyinNorm: string;
  pinyinCompact: string;
  vnNorm: string;
  extraNorm: string;
}

export interface GlobalSearchResultGroups {
  vocab: GlobalSearchEntry[];
  grammar: GlobalSearchEntry[];
  text: GlobalSearchEntry[];
  flat: GlobalSearchEntry[];
  totalCount: number;
}

export const GLOBAL_SEARCH_MAX_RESULTS = 25;

/**
 * Strips Mandarin Pinyin tone diacritics and maps ü/v variants cleanly.
 * Example: "qiānzhèng" -> "qianzheng", "lǚxíng" -> "luxing".
 */
export function stripPinyinTones(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[üÜ]/g, 'u')
    .toLowerCase()
    .trim();
}

/**
 * Compact alphanumeric Pinyin form used for toneless matching regardless of spaces/apostrophes.
 * Also maps "v" -> "u" so typing "lvxing" matches "lǚxíng".
 */
export function normalizePinyinCompact(input: string): string {
  return stripPinyinTones(input)
    .replace(/v/g, 'u')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Strips Vietnamese diacritics including đ/Đ -> d for accent-insensitive search.
 */
export function stripVietnameseAccents(input: string): string {
  return input
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function makeLessonBadge(curriculum: HskCurriculum, lessonId: number): string {
  const prefix = curriculum === 'hsk4' ? 'HSK 4' : 'HSK 3';
  return `${prefix} · Bài ${lessonId}`;
}

/**
 * Builds a flat searchable index across all loaded HSK 3 & HSK 4 lessons:
 * - Vocab (生词)
 * - Grammar points (语法)
 * - Text dialogue lines (课文)
 */
export function buildGlobalSearchIndex(
  hsk3Lessons: Record<number, LessonData>,
  hsk4Lessons: Record<number, LessonData>
): GlobalSearchEntry[] {
  const entries: GlobalSearchEntry[] = [];

  const ingest = (curriculum: HskCurriculum, lessonsMap: Record<number, LessonData>) => {
    const sorted = Object.values(lessonsMap).sort((a, b) => a.id - b.id);
    for (const lesson of sorted) {
      if (!lesson) continue;
      const badge = makeLessonBadge(curriculum, lesson.id);
      const lessonTitle = lesson.titleVn || lesson.titleCn;

      // 1. Vocabulary items
      for (const vocab of lesson.vocabulary ?? []) {
        const hanzi = vocab.hanzi?.trim();
        if (!hanzi) continue;
        const pinyin = vocab.pinyin ?? '';
        const meaning = vocab.meaning ?? '';
        const hanViet = vocab.hanViet ?? '';

        entries.push({
          id: `${curriculum}-l${lesson.id}-vocab-${vocab.stt}-${hanzi}`,
          kind: 'vocab',
          curriculum,
          lessonId: lesson.id,
          lessonBadge: badge,
          lessonTitle,
          title: hanzi,
          subtitle: pinyin,
          meaning,
          pos: vocab.pos,
          hanziForSpeech: hanzi,
          slideTarget: { type: 'vocab' },
          hanziNorm: hanzi.toLowerCase(),
          pinyinNorm: stripPinyinTones(pinyin),
          pinyinCompact: normalizePinyinCompact(pinyin),
          vnNorm: stripVietnameseAccents(`${meaning} ${hanViet}`),
          extraNorm: stripVietnameseAccents(
            vocab.examples?.[0] ? `${vocab.examples[0].cn} ${vocab.examples[0].vn}` : ''
          ),
        });
      }

      // 2. Grammar points
      for (const gp of lesson.grammar ?? []) {
        const titleCn = gp.titleCn?.trim() ?? '';
        const titleVn = gp.titleVn?.trim() ?? '';
        if (!titleCn && !titleVn) continue;
        const explanationVn = gp.explanationVn?.trim() ?? '';
        const firstExample = gp.examples?.[0];
        const examplePinyin = firstExample?.pinyin ?? '';

        entries.push({
          id: `${curriculum}-l${lesson.id}-grammar-${gp.number}`,
          kind: 'grammar',
          curriculum,
          lessonId: lesson.id,
          lessonBadge: badge,
          lessonTitle,
          title: titleCn || titleVn,
          subtitle: titleVn,
          meaning: explanationVn,
          hanziForSpeech: firstExample?.cn || titleCn,
          slideTarget: { type: 'grammar', grammarNumber: gp.number },
          hanziNorm: `${titleCn} ${firstExample?.cn ?? ''}`.toLowerCase(),
          pinyinNorm: stripPinyinTones(`${titleCn} ${examplePinyin}`),
          pinyinCompact: normalizePinyinCompact(`${titleCn} ${examplePinyin}`),
          vnNorm: stripVietnameseAccents(`${titleVn} ${explanationVn}`),
          extraNorm: stripVietnameseAccents(firstExample?.vn ?? ''),
        });
      }

      // 3. Text dialogue sentences
      for (const text of lesson.texts ?? []) {
        for (const line of text.lines ?? []) {
          const cn = line.cn?.trim();
          if (!cn) continue;
          const pinyin = line.pinyin ?? '';
          const vn = line.vn ?? '';
          const speakerPrefix = line.speaker ? `${line.speaker}: ` : '';

          entries.push({
            id: `${curriculum}-l${lesson.id}-text-${text.index}-${line.id}`,
            kind: 'text',
            curriculum,
            lessonId: lesson.id,
            lessonBadge: `${badge} · ${text.titleCn}`,
            lessonTitle,
            title: cn,
            subtitle: pinyin,
            meaning: `${speakerPrefix}${vn}`,
            hanziForSpeech: cn,
            slideTarget: { type: 'text_dialogue', textIndex: text.index },
            hanziNorm: cn.toLowerCase(),
            pinyinNorm: stripPinyinTones(pinyin),
            pinyinCompact: normalizePinyinCompact(pinyin),
            vnNorm: stripVietnameseAccents(vn),
            extraNorm: stripVietnameseAccents(`${text.subtitleVn ?? ''} ${line.speaker ?? ''}`),
          });
        }
      }
    }
  };

  ingest('hsk3', hsk3Lessons);
  ingest('hsk4', hsk4Lessons);
  return entries;
}

function scoreEntry(
  entry: GlobalSearchEntry,
  rawQueryLower: string,
  pinyinQuerySpaced: string,
  pinyinQueryCompact: string,
  vnQuery: string
): number {
  let score = 0;

  // Hanzi / exact Chinese match
  if (rawQueryLower) {
    if (entry.title.toLowerCase() === rawQueryLower) {
      score = Math.max(score, 120);
    } else if (entry.title.toLowerCase().startsWith(rawQueryLower)) {
      score = Math.max(score, 100);
    } else if (entry.hanziNorm.includes(rawQueryLower)) {
      score = Math.max(score, 80);
    }
  }

  // Pinyin match (toned or toneless, spaced or unspaced)
  if (pinyinQueryCompact.length >= 1) {
    if (entry.pinyinCompact === pinyinQueryCompact) {
      score = Math.max(score, 110);
    } else if (entry.pinyinCompact.startsWith(pinyinQueryCompact)) {
      score = Math.max(score, 92);
    } else if (
      pinyinQuerySpaced.length >= 2 &&
      entry.pinyinNorm.includes(pinyinQuerySpaced)
    ) {
      score = Math.max(score, 78);
    } else if (
      pinyinQueryCompact.length >= 2 &&
      entry.pinyinCompact.includes(pinyinQueryCompact)
    ) {
      score = Math.max(score, 68);
    }
  }

  // Vietnamese meaning / title match (accent-insensitive)
  if (vnQuery.length >= 1) {
    if (entry.vnNorm === vnQuery) {
      score = Math.max(score, 95);
    } else if (entry.vnNorm.startsWith(vnQuery)) {
      score = Math.max(score, 76);
    } else if (vnQuery.length >= 2 && entry.vnNorm.includes(vnQuery)) {
      // Bonus if matching at word boundary
      const wordBoundary =
        entry.vnNorm.startsWith(vnQuery) || entry.vnNorm.includes(` ${vnQuery}`);
      score = Math.max(score, wordBoundary ? 66 : 52);
    } else if (vnQuery.length >= 3 && entry.extraNorm.includes(vnQuery)) {
      score = Math.max(score, 34);
    }
  }

  if (score === 0) return 0;

  // Slight tie-breaking boost favoring Vocab > Grammar > Text when match quality is equal
  if (entry.kind === 'vocab') score += 6;
  else if (entry.kind === 'grammar') score += 3;

  return score;
}

/**
 * Instant local search across the prebuilt index, capped at `maxTotal` (default 25)
 * and grouped cleanly into Vocab, Grammar, and Text dialogue sections.
 */
export function searchGlobalIndex(
  index: GlobalSearchEntry[],
  rawQuery: string,
  maxTotal: number = GLOBAL_SEARCH_MAX_RESULTS
): GlobalSearchResultGroups {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return { vocab: [], grammar: [], text: [], flat: [], totalCount: 0 };
  }

  const rawQueryLower = trimmed.toLowerCase();
  const pinyinQuerySpaced = stripPinyinTones(trimmed);
  const pinyinQueryCompact = normalizePinyinCompact(trimmed);
  const vnQuery = stripVietnameseAccents(trimmed);

  const scored: { entry: GlobalSearchEntry; score: number }[] = [];

  for (const entry of index) {
    const score = scoreEntry(
      entry,
      rawQueryLower,
      pinyinQuerySpaced,
      pinyinQueryCompact,
      vnQuery
    );
    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.entry.curriculum !== b.entry.curriculum) {
      return a.entry.curriculum === 'hsk3' ? -1 : 1;
    }
    return a.entry.lessonId - b.entry.lessonId;
  });

  const safeLimit = Math.max(1, maxTotal);
  const topEntries = scored.slice(0, safeLimit).map((item) => item.entry);

  const vocab: GlobalSearchEntry[] = [];
  const grammar: GlobalSearchEntry[] = [];
  const text: GlobalSearchEntry[] = [];

  for (const item of topEntries) {
    if (item.kind === 'vocab') vocab.push(item);
    else if (item.kind === 'grammar') grammar.push(item);
    else text.push(item);
  }

  // Flat list matches the exact visual order rendered in the 3 grouped sections
  const flat = [...vocab, ...grammar, ...text];
  return {
    vocab,
    grammar,
    text,
    flat,
    totalCount: flat.length,
  };
}

/**
 * Resolves the exact slide index inside `buildLessonSlides(lesson)` for a search target.
 */
export function resolveSearchTargetSlideIndex(
  lesson: LessonData,
  target: GlobalSearchSlideTarget
): number {
  const slides = buildLessonSlides(lesson);
  if (slides.length === 0) return 0;

  if (target.type === 'vocab') {
    const idx = slides.findIndex((s) => s.type === 'vocab');
    return idx !== -1 ? idx : 0;
  }

  if (target.type === 'grammar') {
    const exactIdx = slides.findIndex(
      (s) => s.type === 'grammar' && s.grammarPoint?.number === target.grammarNumber
    );
    if (exactIdx !== -1) return exactIdx;
    const anyGrammar = slides.findIndex((s) => s.type === 'grammar');
    return anyGrammar !== -1 ? anyGrammar : 0;
  }

  const exactTextIdx = slides.findIndex(
    (s) => s.type === 'text_dialogue' && s.lessonText?.index === target.textIndex
  );
  if (exactTextIdx !== -1) return exactTextIdx;
  const anyText = slides.findIndex((s) => s.type === 'text_dialogue');
  return anyText !== -1 ? anyText : 0;
}

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * Splits display text into highlighted and non-highlighted segments using
 * accent/tone-insensitive character mapping so both "qianzheng" in "qiānzhèng"
 * and "ho chieu" in "hộ chiếu" highlight cleanly.
 */
export function getHighlightSegments(
  text: string,
  rawQuery: string
): HighlightSegment[] {
  const trimmed = rawQuery.trim();
  if (!trimmed || !text) return [{ text, match: false }];

  // 1. Direct case-insensitive substring match first (preserves Hanzi & exact matches)
  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const directIdx = lowerText.indexOf(lowerQuery);
  if (directIdx !== -1) {
    const before = text.slice(0, directIdx);
    const hit = text.slice(directIdx, directIdx + trimmed.length);
    const after = text.slice(directIdx + trimmed.length);
    const segments: HighlightSegment[] = [];
    if (before) segments.push({ text: before, match: false });
    if (hit) segments.push({ text: hit, match: true });
    if (after) segments.push({ text: after, match: false });
    return segments;
  }

  // 2. Accent-insensitive / toneless character-by-character alignment
  const normChars: string[] = [];
  const origIndices: number[] = [];

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const norm = stripVietnameseAccents(ch).replace(/[ü]/g, 'u');
    for (let j = 0; j < norm.length; j += 1) {
      const c = norm[j];
      if (c === ' ' && normChars[normChars.length - 1] === ' ') continue;
      normChars.push(c);
      origIndices.push(i);
    }
  }

  const normStr = normChars.join('');
  const normQuery = stripVietnameseAccents(trimmed).replace(/[ü]/g, 'u');
  let matchStartNorm = normQuery ? normStr.indexOf(normQuery) : -1;
  let matchLenNorm = normQuery.length;

  // Fallback for unspaced pinyin query (e.g. "qianzheng" inside "qiān zhèng")
  if (matchStartNorm === -1) {
    const compactChars: string[] = [];
    const compactOrigIndices: number[] = [];
    for (let i = 0; i < text.length; i += 1) {
      const c = normalizePinyinCompact(text[i]);
      if (!c) continue;
      for (let j = 0; j < c.length; j += 1) {
        compactChars.push(c[j]);
        compactOrigIndices.push(i);
      }
    }
    const compactStr = compactChars.join('');
    const compactQuery = normalizePinyinCompact(trimmed);
    const cIdx = compactQuery ? compactStr.indexOf(compactQuery) : -1;
    if (cIdx !== -1) {
      const origStart = compactOrigIndices[cIdx];
      const origEnd = compactOrigIndices[cIdx + compactQuery.length - 1] + 1;
      const segments: HighlightSegment[] = [];
      if (origStart > 0) segments.push({ text: text.slice(0, origStart), match: false });
      segments.push({ text: text.slice(origStart, origEnd), match: true });
      if (origEnd < text.length) segments.push({ text: text.slice(origEnd), match: false });
      return segments;
    }
    return [{ text, match: false }];
  }

  const origStart = origIndices[matchStartNorm];
  const origEnd = origIndices[matchStartNorm + matchLenNorm - 1] + 1;
  const segments: HighlightSegment[] = [];
  if (origStart > 0) segments.push({ text: text.slice(0, origStart), match: false });
  segments.push({ text: text.slice(origStart, origEnd), match: true });
  if (origEnd < text.length) segments.push({ text: text.slice(origEnd), match: false });
  return segments;
}
