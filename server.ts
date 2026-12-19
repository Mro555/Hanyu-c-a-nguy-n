import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập khóa API trong mục Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Parse pasted New HSK 3 PDF text into structured LessonData JSON
  app.post('/api/ai/parse-lesson', async (req, res) => {
    try {
      const { rawText, lessonNumber } = req.body as {
        rawText?: string;
        lessonNumber?: number;
      };

      const cleanedText = (rawText ?? '').trim();
      if (cleanedText.length < 20) {
        res.status(400).json({
          error: 'Vui lòng dán nội dung bài học New HSK 3 (tối thiểu 20 ký tự) để AI chuyển đổi thành bộ slide.',
        });
        return;
      }

      const targetNum =
        typeof lessonNumber === 'number' && lessonNumber >= 1 && lessonNumber <= 18
          ? lessonNumber
          : 2;

      const ai = getGeminiClient();

      const lessonSchema = {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          lessonNumberCn: { type: 'string' },
          titleCn: { type: 'string' },
          titlePinyin: { type: 'string' },
          titleVn: { type: 'string' },
          objectives: { type: 'array', items: { type: 'string' } },
          warmupQuestions: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                cn: { type: 'string' },
                pinyin: { type: 'string' },
                vn: { type: 'string' },
              },
              required: ['cn', 'pinyin', 'vn'],
            },
          },
          vocabulary: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                stt: { type: 'integer' },
                hanzi: { type: 'string' },
                pinyin: { type: 'string' },
                pos: { type: 'string' },
                meaning: { type: 'string' },
                hanViet: { type: 'string' },
                textGroup: { type: 'integer' },
                examples: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      cn: { type: 'string' },
                      pinyin: { type: 'string' },
                      vn: { type: 'string' },
                      highlight: { type: 'string' },
                    },
                    required: ['cn', 'pinyin', 'vn', 'highlight'],
                  },
                },
              },
              required: ['stt', 'hanzi', 'pinyin', 'pos', 'meaning', 'textGroup', 'examples'],
            },
          },
          grammar: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                number: { type: 'integer' },
                titleCn: { type: 'string' },
                titleVn: { type: 'string' },
                explanationVn: { type: 'string' },
                formulaHeaders: { type: 'array', items: { type: 'string' } },
                formulaRows: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      cells: { type: 'array', items: { type: 'string' } },
                    },
                    required: ['cells'],
                  },
                },
                examples: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      cn: { type: 'string' },
                      pinyin: { type: 'string' },
                      vn: { type: 'string' },
                      highlight: { type: 'string' },
                    },
                    required: ['cn', 'pinyin', 'vn', 'highlight'],
                  },
                },
                practice: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      prompt: { type: 'string' },
                      promptVn: { type: 'string' },
                      options: { type: 'array', items: { type: 'string' } },
                      answer: { type: 'string' },
                    },
                    required: ['prompt', 'promptVn', 'options', 'answer'],
                  },
                },
              },
              required: [
                'number',
                'titleCn',
                'titleVn',
                'explanationVn',
                'formulaHeaders',
                'formulaRows',
                'examples',
                'practice',
              ],
            },
          },
          texts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                index: { type: 'integer' },
                titleCn: { type: 'string' },
                subtitleCn: { type: 'string' },
                subtitleVn: { type: 'string' },
                isMonologue: { type: 'boolean' },
                speakers: { type: 'array', items: { type: 'string' } },
                lines: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      speaker: { type: 'string' },
                      speakerColor: { type: 'string' },
                      cn: { type: 'string' },
                      pinyin: { type: 'string' },
                      vn: { type: 'string' },
                    },
                    required: ['id', 'cn', 'pinyin', 'vn'],
                  },
                },
                choiceQuestions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      questionCn: { type: 'string' },
                      questionPinyin: { type: 'string' },
                      questionVn: { type: 'string' },
                      options: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            key: { type: 'string' },
                            cn: { type: 'string' },
                            pinyin: { type: 'string' },
                            vn: { type: 'string' },
                          },
                          required: ['key', 'cn', 'pinyin', 'vn'],
                        },
                      },
                      correctKey: { type: 'string' },
                    },
                    required: [
                      'id',
                      'questionCn',
                      'questionPinyin',
                      'questionVn',
                      'options',
                      'correctKey',
                    ],
                  },
                },
                openQuestions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      questionCn: { type: 'string' },
                      questionPinyin: { type: 'string' },
                      questionVn: { type: 'string' },
                      answerCn: { type: 'string' },
                      answerVn: { type: 'string' },
                    },
                    required: ['id', 'questionCn', 'questionPinyin', 'questionVn', 'answerCn', 'answerVn'],
                  },
                },
              },
              required: ['index', 'titleCn', 'subtitleCn', 'subtitleVn', 'speakers', 'lines'],
            },
          },
          fillBlankWordBank: { type: 'array', items: { type: 'string' } },
          fillBlankItems: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'integer' },
                before: { type: 'string' },
                after: { type: 'string' },
                pinyin: { type: 'string' },
                vn: { type: 'string' },
                answer: { type: 'string' },
              },
              required: ['id', 'before', 'after', 'pinyin', 'vn', 'answer'],
            },
          },
        },
        required: [
          'id',
          'lessonNumberCn',
          'titleCn',
          'titlePinyin',
          'titleVn',
          'objectives',
          'vocabulary',
          'grammar',
          'texts',
          'fillBlankWordBank',
          'fillBlankItems',
        ],
      };

      const systemInstruction = `Bạn là chuyên gia biên soạn giáo trình New HSK 3 (HSK 3.0) cho 汉语 của Nguyên.
Hãy phân tích đoạn văn bản giáo trình người dùng dán vào và chuyển đổi thành JSON bài học chuẩn đầy đủ (từ vựng kèm 2 ví dụ, ngữ pháp kèm bảng công thức và bài tập, bài khóa kèm Pinyin, dịch tiếng Việt, câu hỏi trắc nghiệm A/B/C và 5 câu bài tập điền từ 选词填空).
- Đặt id = ${targetNum}.
- Trong hội thoại (lines), đặt speakerColor luân phiên "red" và "black" cho hai nhân vật.
- Toàn bộ giải thích, mục tiêu, nghĩa từ vựng và dịch câu phải bằng tiếng Việt chuẩn xác, Pinyin có dấu thanh điệu đầy đủ.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Hãy chuyển đổi nội dung bài học New HSK 3 (Bài ${targetNum}) sau thành dữ liệu slide JSON chuẩn:\n\n${cleanedText}`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: lessonSchema,
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'AI không trả về JSON bài học. Vui lòng thử lại.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({ lesson: parsed });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Lỗi khi chuyển đổi bài học bằng AI. Vui lòng kiểm tra nội dung đầu vào.';
      res.status(500).json({ error: message });
    }
  });

  // AI Conversation tutor endpoint for Flashcard Dialogue (AI Call + Chat) mode
  app.post('/api/ai/conversation', async (req, res) => {
    try {
      const {
        level = 'HSK 3',
        topic = 'Giao tiếp đời sống HSK 3',
        targetWords = [],
        history = [],
        userMessage = '',
        isOpening = false,
      } = req.body as {
        level?: string;
        topic?: string;
        targetWords?: { hanzi: string; pinyin: string; meaning: string }[];
        history?: { role: 'ai' | 'user'; cn: string }[];
        userMessage?: string;
        isOpening?: boolean;
      };

      const ai = getGeminiClient();

      const vocabListText = targetWords
        .slice(0, 12)
        .map((w) => `${w.hanzi} (${w.pinyin}: ${w.meaning})`)
        .join(', ');

      const conversationSchema = {
        type: 'object',
        properties: {
          replyCn: {
            type: 'string',
            description: 'Natural, concise Chinese response (1-2 sentences) matching the learner HSK level.',
          },
          replyPinyin: {
            type: 'string',
            description: 'Accurate Pinyin with tone marks for replyCn.',
          },
          replyVn: {
            type: 'string',
            description: 'Natural Vietnamese translation of replyCn.',
          },
          hintVn: {
            type: 'string',
            description: 'Short Vietnamese hint telling the learner how to respond and which target word fits next.',
          },
          feedbackVn: {
            type: 'string',
            description: 'Short encouraging Vietnamese feedback on the learner previous sentence (empty string on opening turn).',
          },
          suggestedReplies: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                cn: { type: 'string' },
                pinyin: { type: 'string' },
                vn: { type: 'string' },
              },
              required: ['cn', 'pinyin', 'vn'],
            },
            description: '2-3 natural Chinese reply options for the learner to use if stuck.',
          },
        },
        required: ['replyCn', 'replyPinyin', 'replyVn', 'hintVn', 'feedbackVn', 'suggestedReplies'],
      };

      const systemInstruction = `Bạn là gia sư luyện nói tiếng Trung thân thiện của ứng dụng "汉语 của Nguyên" ở trình độ ${level}.
Chủ đề hội thoại: ${topic}.
Bộ từ vựng mục tiêu học viên cần tập dùng: ${vocabListText || 'Từ vựng HSK 3 thông dụng'}.
Quy tắc:
- Mỗi lượt chỉ nói 1–2 câu tiếng Trung tự nhiên, ngắn gọn đúng trình độ ${level}, kết thúc bằng 1 câu hỏi mở nhẹ nhàng để khơi gợi học viên dùng các từ vựng mục tiêu.
- Luôn cung cấp Pinyin có dấu thanh điệu chuẩn, bản dịch tiếng Việt tự nhiên, 1 gợi ý trả lời ngắn gọn bằng tiếng Việt (hintVn), nhận xét khích lệ ngắn nếu học viên vừa nói (feedbackVn), và 2–3 câu trả lời mẫu (suggestedReplies) có lồng từ vựng mục tiêu.`;

      const historyText = history
        .slice(-10)
        .map((m) => `${m.role === 'ai' ? 'Gia sư AI' : 'Học viên'}: ${m.cn}`)
        .join('\n');

      const prompt = isOpening
        ? `Hãy mở đầu cuộc hội thoại ngắn gọn bằng tiếng Trung theo chủ đề "${topic}" và gợi ý học viên trả lời.`
        : `Lịch sử hội thoại:\n${historyText}\n\nHọc viên vừa nói: "${userMessage}"\n\nHãy phản hồi tự nhiên bằng tiếng Trung, nhận xét ngắn câu vừa rồi của học viên và gợi ý câu trả lời tiếp theo.`;

      const timeoutMs = 18000;
      const interaction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: prompt,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'low' },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: conversationSchema,
          },
          store: false,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  'Kết nối gia sư AI quá thời gian chờ. Bạn có thể thử lại hoặc chuyển sang kịch bản bài khóa.'
                )
              ),
            timeoutMs
          )
        ),
      ]);

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'AI không trả về phản hồi hội thoại. Vui lòng thử lại.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Không thể kết nối gia sư hội thoại AI. Vui lòng kiểm tra cấu hình hoặc thử lại.';
      const status = message.includes('quá thời gian chờ') ? 504 : 500;
      res.status(status).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
