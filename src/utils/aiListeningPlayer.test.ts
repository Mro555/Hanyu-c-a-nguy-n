import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AI_INTRO_PAUSE_MS,
  AI_LISTENING_SPEEDS,
  AI_QUESTION_PAUSE_MS,
  AI_TURN_PAUSE_MS,
  buildFullListeningQueue,
  buildQuestionPlaybackQueue,
  getSpeakerPitch,
  pickSpeakerVoice,
  rankChineseVoices,
} from './aiListeningPlayer';
import {
  countHomeworkProgress,
  createEmptyHomeworkResponses,
  getHomeworkForLesson,
  gradeHomework,
} from '../data/homework';
import { INITIAL_LESSONS } from '../data/index';
import { HSK4_INITIAL_LESSONS } from '../data/hsk4/index';

test('AI Listening speaker pitches distinguish A, B, and Narrator cleanly', () => {
  assert.equal(getSpeakerPitch('A'), 1.08);
  assert.equal(getSpeakerPitch('B'), 0.9);
  assert.equal(getSpeakerPitch('Narrator'), 1.0);
  assert.deepEqual(
    AI_LISTENING_SPEEDS.map((s) => s.rate),
    [0.8, 1.0, 1.2]
  );
});

test('Chinese voice ranker prioritizes natural zh-CN voices and separates speakers A/B', () => {
  const sampleVoices = [
    { name: 'English US', lang: 'en-US' },
    { name: 'Google 普通话（中国大陆）', lang: 'zh-CN' },
    { name: 'Microsoft Xiaoxiao Online (Natural)', lang: 'zh-CN' },
    { name: 'Microsoft Yunxi Online (Natural)', lang: 'zh-CN' },
    { name: 'Meijia', lang: 'zh-TW' },
  ];

  const ranked = rankChineseVoices(sampleVoices);
  assert.equal(ranked.length, 4);
  assert.equal(ranked[0].name, 'Microsoft Xiaoxiao Online (Natural)');
  assert.equal(ranked[1].name, 'Microsoft Yunxi Online (Natural)');

  const voiceA = pickSpeakerVoice(sampleVoices, 'A');
  const voiceB = pickSpeakerVoice(sampleVoices, 'B');
  const voiceNarrator = pickSpeakerVoice(sampleVoices, 'Narrator');

  assert.equal(voiceA?.name, 'Microsoft Xiaoxiao Online (Natural)');
  assert.equal(voiceNarrator?.name, 'Microsoft Xiaoxiao Online (Natural)');
  assert.equal(voiceB?.name, 'Microsoft Yunxi Online (Natural)');

  // Single zh-CN voice fallback still returns that voice for both speakers
  const singleVoice = [{ name: 'Google 普通话', lang: 'zh-CN' }];
  assert.equal(pickSpeakerVoice(singleVoice, 'A')?.name, 'Google 普通话');
  assert.equal(pickSpeakerVoice(singleVoice, 'B')?.name, 'Google 普通话');
  assert.equal(pickSpeakerVoice([{ name: 'English', lang: 'en-US' }], 'A'), null);
});

test('Playback queue builder injects 第X题 intro, ~1.2s turn pauses, and ~2s inter-question pauses', () => {
  const q1 = buildQuestionPlaybackQueue(
    0,
    'q1',
    [
      { speaker: 'A', text: '你好！' },
      { speaker: 'B', text: '你好，请把护照给我。' },
      { speaker: 'Narrator', text: '问：他们最可能在哪里？' },
    ],
    '问：他们最可能在哪里？'
  );

  // Deduplicates questionAudio when already included as final Narrator turn
  assert.equal(q1.length, 4);
  assert.equal(q1[0].text, '第1题');
  assert.equal(q1[0].isIntro, true);
  assert.equal(q1[0].pauseAfterMs, AI_INTRO_PAUSE_MS);
  assert.equal(q1[1].speaker, 'A');
  assert.equal(q1[1].pauseAfterMs, AI_TURN_PAUSE_MS);
  assert.equal(q1[2].speaker, 'B');
  assert.equal(q1[2].pauseAfterMs, AI_TURN_PAUSE_MS);
  assert.equal(q1[3].speaker, 'Narrator');
  assert.equal(q1[3].pauseAfterMs, AI_QUESTION_PAUSE_MS);

  const full = buildFullListeningQueue([
    {
      id: 'q1',
      script: [{ speaker: 'A', text: '第一句。' }],
      questionAudio: '问：第一个问题？',
    },
    {
      id: 'q2',
      script: [{ speaker: 'Narrator', text: '第二句。' }],
    },
  ]);

  // q1: 第1题 + 第一句 + 问 (3 segments), q2: 第2题 + 第二句 (2 segments)
  assert.equal(full.length, 5);
  assert.equal(full[0].text, '第1题');
  assert.equal(full[2].text, '问：第一个问题？');
  assert.equal(full[2].pauseAfterMs, AI_QUESTION_PAUSE_MS);
  assert.equal(full[3].text, '第2题');
  assert.equal(full[4].pauseAfterMs, 0);
});

test('HSK 4 Lessons 1 & 2 workbooks load AI listening datasets and grade 10/10 accurately while HSK 3 stays untouched', () => {
  // HSK 3 Lesson 1 remains MP3 SBT mock
  const hsk3Hw = getHomeworkForLesson(INITIAL_LESSONS[1], 'hsk3');
  assert.equal(hsk3Hw.kind, 'sbt_mock');

  // HSK 4 Lesson 1 & 2 load dedicated hsk4_workbook with AI listening
  for (const lessonId of [1, 2] as const) {
    const hw = getHomeworkForLesson(HSK4_INITIAL_LESSONS[lessonId], 'hsk4');
    assert.equal(hw.kind, 'hsk4_workbook');
    assert.equal(hw.audioMode, 'ai');
    assert.equal(hw.listening.length, 5);
    assert.equal(hw.reading.length, 5);
    assert.equal(hw.writing.length, 3);

    // Every listening question has script lines with Hanzi, Pinyin, Vietnamese, and 4 options A-D
    for (const q of hw.listening) {
      assert.ok(q.script.length >= 2);
      assert.equal(q.options.length, 4);
      for (const line of q.script) {
        assert.ok(line.text && line.pinyin && line.translation);
      }
    }

    // Answer all 10 auto-gradable items + 1 writing draft and verify grading
    const responses = createEmptyHomeworkResponses();
    for (const q of hw.listening) {
      responses.hsk4Listening[q.id] = q.correctKey;
    }
    for (const q of hw.reading) {
      responses.hsk4Reading[q.id] = q.correctKey;
    }
    responses.hsk4Writing[hw.writing[0].id] = hw.writing[0].sampleCn;

    const progress = countHomeworkProgress(hw, responses);
    assert.equal(progress.listeningAnswered, 5);
    assert.equal(progress.readingAnswered, 5);
    assert.equal(progress.writingAnswered, 1);
    assert.equal(progress.autoGradedTotal, 10);

    const grade = gradeHomework(hw, responses);
    assert.equal(grade.correct, 10);
    assert.equal(grade.total, 10);
    assert.equal(grade.percentage, 100);
    assert.equal(grade.listeningCorrect, 5);
    assert.equal(grade.readingCorrect, 5);
  }

  // HSK 4 Lesson 3 falls back to generated homework with audioMode = 'ai'
  const hsk4L3 = getHomeworkForLesson(HSK4_INITIAL_LESSONS[3], 'hsk4');
  assert.equal(hsk4L3.kind, 'generated');
  assert.equal(hsk4L3.audioMode, 'ai');
});
