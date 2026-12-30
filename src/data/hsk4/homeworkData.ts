import {
  AiListeningScriptLine,
  HomeworkAudioMode,
} from '../../utils/aiListeningPlayer';
import type { HomeworkChoiceKey } from '../homework';

/* ============================================================================
   HSK 4 (3.0) WORKBOOK HOMEWORK TYPES (AI LISTENING + READING + WRITING)
   ============================================================================ */

export interface Hsk4ListeningMcqOption {
  key: HomeworkChoiceKey;
  cn: string;
  pinyin?: string;
  vn?: string;
}

export interface Hsk4ListeningMcqItem {
  num: number;
  id: string;
  script: AiListeningScriptLine[];
  questionAudio?: string;
  questionCn: string;
  questionPinyin: string;
  questionVn: string;
  options: Hsk4ListeningMcqOption[];
  correctKey: HomeworkChoiceKey;
  explanationVn: string;
}

export interface Hsk4ReadingMcqItem {
  num: number;
  id: string;
  before: string;
  after: string;
  pinyin: string;
  vn: string;
  options: Hsk4ListeningMcqOption[];
  correctKey: HomeworkChoiceKey;
  explanationVn: string;
}

export interface Hsk4WritingPromptItem {
  num: number;
  id: string;
  promptKind: 'sentence' | 'paragraph';
  titleVn: string;
  instructionVn: string;
  keywordCn: string;
  targetChars?: number;
  sampleCn: string;
  samplePinyin: string;
  sampleVn: string;
  checklistVn?: string[];
}

export interface Hsk4WorkbookHomework {
  kind: 'hsk4_workbook';
  audioMode: HomeworkAudioMode;
  lessonId: number;
  titleCn: string;
  titleVn: string;
  audioPrimaryUrl: string;
  audioFallbackUrl: string;
  listening: Hsk4ListeningMcqItem[];
  reading: Hsk4ReadingMcqItem[];
  writing: Hsk4WritingPromptItem[];
}

/* ============================================================================
   BTVN BÀI 1 HSK 4: 我们来中国学习了
   ============================================================================ */

export const HSK4_HOMEWORK_1: Hsk4WorkbookHomework = {
  kind: 'hsk4_workbook',
  audioMode: 'ai',
  lessonId: 1,
  titleCn: '第一课 · 课后作业（综合练习）',
  titleVn: 'Bài 1: Chúng tôi đến Trung Quốc để học tập',
  audioPrimaryUrl: `/audio/sbt-hsk4/${encodeURIComponent('第1课.mp3')}`,
  audioFallbackUrl: '/audio/sbt-hsk4/sbt-1.mp3',
  listening: [
    {
      num: 1,
      id: 'hsk4-l1-listen-1',
      script: [
        {
          speaker: 'A',
          text: '你好，欢迎来到中国留学！请把护照、签证和入学通知书给我。',
          pinyin:
            'Nǐ hǎo, huānyíng lái dào Zhōngguó liúxué! Qǐng bǎ hùzhào, qiānzhèng hé rùxué tōngzhīshū gěi wǒ.',
          translation:
            'Xin chào, chào mừng đến Trung Quốc du học! Xin hãy đưa hộ chiếu, thị thực và giấy báo nhập học cho cô.',
        },
        {
          speaker: 'B',
          text: '好的，老师。这是我们的证件和材料。',
          pinyin: 'Hǎo de, lǎoshī. Zhè shì wǒmen de zhèngjiàn hé cáiliào.',
          translation: 'Vâng ạ, thưa cô. Đây là giấy tờ và hồ sơ của chúng em.',
        },
        {
          speaker: 'Narrator',
          text: '问：他们最可能在哪里？',
          pinyin: 'Wèn: Tāmen zuì kěnéng zài nǎlǐ?',
          translation: 'Hỏi: Họ có khả năng cao nhất đang ở đâu?',
        },
      ],
      questionAudio: '问：他们最可能在哪里？',
      questionCn: '他们最可能在哪里？',
      questionPinyin: 'Tāmen zuì kěnéng zài nǎlǐ?',
      questionVn: 'Họ có khả năng cao nhất đang ở đâu?',
      options: [
        { key: 'A', cn: '图书馆', pinyin: 'túshūguǎn', vn: 'Thư viện' },
        { key: 'B', cn: '学院办公室', pinyin: 'xuéyuàn bàngōngshì', vn: 'Văn phòng học viện' },
        { key: 'C', cn: '学校食堂', pinyin: 'xuéxiào shítáng', vn: 'Nhà ăn trường học' },
        { key: 'D', cn: '体育馆', pinyin: 'tǐyùguǎn', vn: 'Nhà thi đấu thể thao' },
      ],
      correctKey: 'B',
      explanationVn:
        'Cô giáo kiểm tra hộ chiếu (护照), thị thực (签证) và giấy báo nhập học (入学通知书) để làm thủ tục báo danh → địa điểm là văn phòng học viện (学院办公室).',
    },
    {
      num: 2,
      id: 'hsk4-l1-listen-2',
      script: [
        {
          speaker: 'A',
          text: '刚才老师说咱们可以申请奖学金，你了解过吗？',
          pinyin: 'Gāngcái lǎoshī shuō zánmen kěyǐ shēnqǐng jiǎngxuéjīn, nǐ liǎojiěguò ma?',
          translation: 'Lúc nãy cô giáo nói tụi mình có thể xin học bổng, cậu đã tìm hiểu qua chưa?',
        },
        {
          speaker: 'B',
          text: '我听说成绩好、表现好的学生都有机会获得奖学金。',
          pinyin:
            'Wǒ tīngshuō chéngjì hǎo, biǎoxiàn hǎo de xuésheng dōu yǒu jīhuì huòdé jiǎngxuéjīn.',
          translation:
            'Mình nghe nói sinh viên có thành tích tốt và thể hiện tốt đều có cơ hội nhận được học bổng.',
        },
        {
          speaker: 'A',
          text: '太好了，要是申请到奖学金，就能减轻不少经济压力。',
          pinyin:
            'Tài hǎo le, yàoshi shēnqǐngdào jiǎngxuéjīn, jiù néng jiǎnqīng bùshǎo jīngjì yālì.',
          translation:
            'Tuyệt quá, nếu xin được học bổng thì có thể giảm bớt không ít áp lực kinh tế.',
        },
        {
          speaker: 'Narrator',
          text: '问：男的为什么想申请奖学金？',
          pinyin: 'Wèn: Nán de wèishénme xiǎng shēnqǐng jiǎngxuéjīn?',
          translation: 'Hỏi: Người nam tại sao muốn xin học bổng?',
        },
      ],
      questionAudio: '问：男的为什么想申请奖学金？',
      questionCn: '男的为什么想申请奖学金？',
      questionPinyin: 'Nán de wèishénme xiǎng shēnqǐng jiǎngxuéjīn?',
      questionVn: 'Người nam tại sao muốn xin học bổng?',
      options: [
        { key: 'A', cn: '想让家人高兴', pinyin: 'xiǎng ràng jiārén gāoxìng', vn: 'Muốn làm gia đình vui' },
        { key: 'B', cn: '想提高成绩', pinyin: 'xiǎng tígāo chéngjì', vn: 'Muốn nâng cao thành tích' },
        { key: 'C', cn: '为了减轻经济压力', pinyin: 'wèile jiǎnqīng jīngjì yālì', vn: 'Để giảm bớt áp lực kinh tế' },
        { key: 'D', cn: '为了认识新同学', pinyin: 'wèile rènshi xīn tóngxué', vn: 'Để làm quen bạn học mới' },
      ],
      correctKey: 'C',
      explanationVn:
        'Trong câu cuối người nam nói rõ: “要是申请到奖学金，就能减轻不少经济压力” → đáp án C.',
    },
    {
      num: 3,
      id: 'hsk4-l1-listen-3',
      script: [
        {
          speaker: 'Narrator',
          text: '外国学生来到中国的大学后，可以先上一年的中文课程，然后根据自己的兴趣和需要选择专业。除了本科，还可以申请硕士或博士研究生。',
          pinyin:
            'Wàiguó xuésheng lái dào Zhōngguó de dàxué hòu, kěyǐ xiān shàng yì nián de Zhōngwén kèchéng, ránhòu gēnjù zìjǐ de xìngqù hé xūyào xuǎnzé zhuānyè. Chúle běnkē, hái kěyǐ shēnqǐng shuòshì huò bóshì yánjiūshēng.',
          translation:
            'Sinh viên nước ngoài sau khi đến trường đại học Trung Quốc có thể học một năm khóa tiếng Trung trước, sau đó chọn chuyên ngành theo sở thích và nhu cầu của bản thân. Ngoài hệ đại học, còn có thể đăng ký thạc sĩ hoặc tiến sĩ.',
        },
        {
          speaker: 'Narrator',
          text: '问：外国学生根据什么选择专业？',
          pinyin: 'Wèn: Wàiguó xuésheng gēnjù shénme xuǎnzé zhuānyè?',
          translation: 'Hỏi: Sinh viên nước ngoài dựa vào điều gì để chọn chuyên ngành?',
        },
      ],
      questionAudio: '问：外国学生根据什么选择专业？',
      questionCn: '外国学生根据什么选择专业？',
      questionPinyin: 'Wàiguó xuésheng gēnjù shénme xuǎnzé zhuānyè?',
      questionVn: 'Sinh viên nước ngoài dựa vào điều gì để chọn chuyên ngành?',
      options: [
        { key: 'A', cn: '自己的兴趣和需要', pinyin: 'zìjǐ de xìngqù hé xūyào', vn: 'Sở thích và nhu cầu của bản thân' },
        { key: 'B', cn: '老师的要求', pinyin: 'lǎoshī de yāoqiú', vn: 'Yêu cầu của giáo viên' },
        { key: 'C', cn: '中文成绩', pinyin: 'Zhōngwén chéngjì', vn: 'Thành tích tiếng Trung' },
        { key: 'D', cn: '家人的意见', pinyin: 'jiārén de yìjiàn', vn: 'Ý kiến của gia đình' },
      ],
      correctKey: 'A',
      explanationVn:
        'Đoạn văn nêu rõ: “根据自己的兴趣和需要选择专业” → đáp án A.',
    },
    {
      num: 4,
      id: 'hsk4-l1-listen-4',
      script: [
        {
          speaker: 'A',
          text: '你以后想做什么工作？',
          pinyin: 'Nǐ yǐhòu xiǎng zuò shénme gōngzuò?',
          translation: 'Sau này cậu muốn làm công việc gì?',
        },
        {
          speaker: 'B',
          text: '我对教育很有热情，打算选择国际中文教育专业，将来当一名中文教师。',
          pinyin:
            'Wǒ duì jiàoyù hěn yǒu rèqíng, dǎsuàn xuǎnzé Guójì Zhōngwén Jiàoyù zhuānyè, jiānglái dāng yì míng Zhōngwén jiàoshī.',
          translation:
            'Mình rất có đam mê với giáo dục, dự định chọn chuyên ngành Giáo dục Hán ngữ Quốc tế, tương lai trở thành một giáo viên tiếng Trung.',
        },
        {
          speaker: 'Narrator',
          text: '问：女的将来想成为什么？',
          pinyin: 'Wèn: Nǚ de jiānglái xiǎng chéngwéi shénme?',
          translation: 'Hỏi: Người nữ tương lai muốn trở thành gì?',
        },
      ],
      questionAudio: '问：女的将来想成为什么？',
      questionCn: '女的将来想成为什么？',
      questionPinyin: 'Nǚ de jiānglái xiǎng chéngwéi shénme?',
      questionVn: 'Người nữ tương lai muốn trở thành gì?',
      options: [
        { key: 'A', cn: '医生', pinyin: 'yīshēng', vn: 'Bác sĩ' },
        { key: 'B', cn: '国际贸易经理', pinyin: 'guójì màoyì jīnglǐ', vn: 'Giám đốc thương mại quốc tế' },
        { key: 'C', cn: '中文教师', pinyin: 'Zhōngwén jiàoshī', vn: 'Giáo viên tiếng Trung' },
        { key: 'D', cn: '研究生', pinyin: 'yánjiūshēng', vn: 'Nghiên cứu sinh' },
      ],
      correctKey: 'C',
      explanationVn:
        'Người nữ nói: “将来当一名中文教师” (tương lai làm một giáo viên tiếng Trung) → đáp án C.',
    },
    {
      num: 5,
      id: 'hsk4-l1-listen-5',
      script: [
        {
          speaker: 'A',
          text: '咱们的校园真大，有图书馆、体育馆、超市，还有好几个食堂。',
          pinyin:
            'Zánmen de xiàoyuán zhēn dà, yǒu túshūguǎn, tǐyùguǎn, chāoshì, hái yǒu hǎojǐ ge shítáng.',
          translation:
            'Khuôn viên trường mình rộng thật đấy, có thư viện, nhà thi đấu, siêu thị, còn có mấy nhà ăn nữa.',
        },
        {
          speaker: 'B',
          text: '是啊，我觉得学校就像一座小城市，什么都有，方便极了。',
          pinyin:
            'Shì a, wǒ juéde xuéxiào jiù xiàng yí zuò xiǎo chéngshì, shénme dōu yǒu, fāngbiàn jí le.',
          translation:
            'Đúng thế, mình thấy trường học giống như một thành phố thu nhỏ vậy, cái gì cũng có, tiện lợi vô cùng.',
        },
        {
          speaker: 'Narrator',
          text: '问：女的觉得学校怎么样？',
          pinyin: 'Wèn: Nǚ de juéde xuéxiào zěnmeyàng?',
          translation: 'Hỏi: Người nữ cảm thấy trường học như thế nào?',
        },
      ],
      questionAudio: '问：女的觉得学校怎么样？',
      questionCn: '女的觉得学校怎么样？',
      questionPinyin: 'Nǚ de juéde xuéxiào zěnmeyàng?',
      questionVn: 'Người nữ cảm thấy trường học như thế nào?',
      options: [
        { key: 'A', cn: '太安静了', pinyin: 'tài ānjìng le', vn: 'Quá yên tĩnh' },
        { key: 'B', cn: '像一座小城市，很方便', pinyin: 'xiàng yí zuò xiǎo chéngshì, hěn fāngbiàn', vn: 'Như một thành phố nhỏ, rất tiện lợi' },
        { key: 'C', cn: '离市中心太远', pinyin: 'lí shìzhōngxīn tài yuǎn', vn: 'Quá xa trung tâm thành phố' },
        { key: 'D', cn: '食堂不够多', pinyin: 'shítáng búgòu duō', vn: 'Nhà ăn không đủ nhiều' },
      ],
      correctKey: 'B',
      explanationVn:
        'Người nữ nhận xét: “学校就像一座小城市，什么都有，方便极了” → đáp án B.',
    },
  ],
  reading: [
    {
      num: 1,
      id: 'hsk4-l1-read-1',
      before: '她',
      after: '了三年的奖学金，高兴极了。',
      pinyin: 'Tā huòdé le sān nián de jiǎngxuéjīn, gāoxìng jí le.',
      vn: 'Cô ấy đã nhận được học bổng ba năm, vui mừng vô cùng.',
      options: [
        { key: 'A', cn: '入学', pinyin: 'rùxué', vn: 'nhập học' },
        { key: 'B', cn: '签证', pinyin: 'qiānzhèng', vn: 'thị thực' },
        { key: 'C', cn: '获得', pinyin: 'huòdé', vn: 'giành được, đạt được' },
        { key: 'D', cn: '专业', pinyin: 'zhuānyè', vn: 'chuyên ngành' },
      ],
      correctKey: 'C',
      explanationVn: 'Động từ “获得” (đạt được, nhận được) kết hợp chuẩn với “奖学金” (học bổng).',
    },
    {
      num: 2,
      id: 'hsk4-l1-read-2',
      before: '我是2024年',
      after: '的，学的是国际经济专业。',
      pinyin: 'Wǒ shì èr líng èr sì nián rùxué de, xué de shì guójì jīngjì zhuānyè.',
      vn: 'Tôi nhập học năm 2024, học chuyên ngành Kinh tế Quốc tế.',
      options: [
        { key: 'A', cn: '入学', pinyin: 'rùxué', vn: 'nhập học' },
        { key: 'B', cn: '食堂', pinyin: 'shítáng', vn: 'nhà ăn' },
        { key: 'C', cn: '加油', pinyin: 'jiāyóu', vn: 'cố lên' },
        { key: 'D', cn: '签证', pinyin: 'qiānzhèng', vn: 'thị thực' },
      ],
      correctKey: 'A',
      explanationVn: '“是2024年入学的” biểu thị thời điểm nhập học đại học → đáp án A.',
    },
    {
      num: 3,
      id: 'hsk4-l1-read-3',
      before: '我打算考研究生，提高自己的',
      after: '水平。',
      pinyin: 'Wǒ dǎsuàn kǎo yánjiūshēng, tígāo zìjǐ de zhuānyè shuǐpíng.',
      vn: 'Tôi dự định thi nghiên cứu sinh để nâng cao trình độ chuyên môn của bản thân.',
      options: [
        { key: 'A', cn: '食堂', pinyin: 'shítáng', vn: 'nhà ăn' },
        { key: 'B', cn: '专业', pinyin: 'zhuānyè', vn: 'chuyên môn, chuyên ngành' },
        { key: 'C', cn: '签证', pinyin: 'qiānzhèng', vn: 'thị thực' },
        { key: 'D', cn: '活动', pinyin: 'huódòng', vn: 'hoạt động' },
      ],
      correctKey: 'B',
      explanationVn: 'Cụm cố định “提高专业水平” nghĩa là nâng cao trình độ chuyên môn → đáp án B.',
    },
    {
      num: 4,
      id: 'hsk4-l1-read-4',
      before: '虽然天气不太好，但是和朋友在一起，做',
      after: '事情都很有意思。',
      pinyin: 'Suīrán tiānqì bú tài hǎo, dànshì hé péngyou zài yìqǐ, zuò rènhé shìqing dōu hěn yǒuyìsi.',
      vn: 'Tuy thời tiết không đẹp lắm, nhưng ở cùng bạn bè thì làm bất cứ việc gì cũng rất thú vị.',
      options: [
        { key: 'A', cn: '任何', pinyin: 'rènhé', vn: 'bất kỳ, bất cứ' },
        { key: 'B', cn: '将来', pinyin: 'jiānglái', vn: 'tương lai' },
        { key: 'C', cn: '加油', pinyin: 'jiāyóu', vn: 'cố lên' },
        { key: 'D', cn: '研究', pinyin: 'yánjiū', vn: 'nghiên cứu' },
      ],
      correctKey: 'A',
      explanationVn: 'Cấu trúc “任何 + Danh từ + 都……” (bất cứ việc gì đều...) → đáp án A.',
    },
    {
      num: 5,
      id: 'hsk4-l1-read-5',
      before: '王经理今天下午去办',
      after: '了，您明天再来找他吧。',
      pinyin: 'Wáng jīnglǐ jīntiān xiàwǔ qù bàn qiānzhèng le, nín míngtiān zài lái zhǎo tā ba.',
      vn: 'Chiều nay giám đốc Vương đi làm thị thực rồi, ngày mai ngài hãy quay lại tìm anh ấy nhé.',
      options: [
        { key: 'A', cn: '食堂', pinyin: 'shítáng', vn: 'nhà ăn' },
        { key: 'B', cn: '活动', pinyin: 'huódòng', vn: 'hoạt động' },
        { key: 'C', cn: '签证', pinyin: 'qiānzhèng', vn: 'thị thực (visa)' },
        { key: 'D', cn: '专业', pinyin: 'zhuānyè', vn: 'chuyên ngành' },
      ],
      correctKey: 'C',
      explanationVn: 'Động từ “办” (làm thủ tục) đi chuẩn với “签证” → “办签证” (làm visa) → đáp án C.',
    },
  ],
  writing: [
    {
      num: 1,
      id: 'hsk4-l1-write-1',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với từ mới',
      instructionVn: 'Sắp xếp hoặc tự đặt một câu hoàn chỉnh có sử dụng từ mới “申请” (xin, đăng ký).',
      keywordCn: '申请',
      sampleCn: '我想申请今年的奖学金。',
      samplePinyin: 'Wǒ xiǎng shēnqǐng jīnnián de jiǎngxuéjīn.',
      sampleVn: 'Tôi muốn xin học bổng năm nay.',
    },
    {
      num: 2,
      id: 'hsk4-l1-write-2',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với cấu trúc ngữ pháp',
      instructionVn: 'Đặt một câu hoàn chỉnh vận dụng câu phức giả thiết “要是……，就……”.',
      keywordCn: '要是……，就……',
      sampleCn: '要是你明天有时间，就跟我一起去图书馆吧。',
      samplePinyin: 'Yàoshi nǐ míngtiān yǒu shíjiān, jiù gēn wǒ yìqǐ qù túshūguǎn ba.',
      sampleVn: 'Nếu ngày mai bạn có thời gian thì đi thư viện cùng mình nhé.',
    },
    {
      num: 3,
      id: 'hsk4-l1-write-3',
      promptKind: 'paragraph',
      titleVn: 'Viết đoạn văn ngắn (~120 chữ Hán)',
      instructionVn:
        'Giới thiệu về cuộc sống và việc học của du học sinh tại trường đại học (sử dụng ít nhất 2 cấu trúc: “随着……” và “一方面……，另一方面……”).',
      keywordCn: '随着…… / 一方面……，另一方面……',
      targetChars: 120,
      sampleCn:
        '随着中国经济和文化的快速发展，越来越多的外国学生来中国留学。在大学校园里，生活十分方便，有图书馆、体育馆、超市，还有好几个食堂，就像一座小城市。留学生们来到这里，一方面是为了学习中文和专业知识，提高自己的能力；另一方面也是为了体验中国文化，认识来自世界各地的朋友。大家都非常珍惜这段美好的留学时光。',
      samplePinyin:
        'Suízhe Zhōngguó jīngjì hé wénhuà de kuàisù fāzhǎn, yuèláiyuè duō de wàiguó xuésheng lái Zhōngguó liúxué. Zài dàxué xiàoyuán lǐ, shēnghuó shífēn fāngbiàn, yǒu túshūguǎn, tǐyùguǎn, chāoshì, hái yǒu hǎojǐ ge shítáng, jiù xiàng yí zuò xiǎo chéngshì. Liúxuéshēngmen lái dào zhèlǐ, yì fāngmiàn shì wèile xuéxí Zhōngwén hé zhuānyè zhīshi, tígāo zìjǐ de nénglì; lìng yì fāngmiàn yě shì wèile tǐyàn Zhōngguó wénhuà, rènshi láizì shìjiè gèdì de péngyou. Dàjiā dōu fēicháng zhēnxī zhè duàn měihǎo de liúxué shíguāng.',
      sampleVn:
        'Cùng với sự phát triển nhanh chóng của kinh tế và văn hóa Trung Quốc, ngày càng nhiều sinh viên nước ngoài đến Trung Quốc du học. Trong khuôn viên đại học, cuộc sống vô cùng tiện lợi với thư viện, nhà thi đấu, siêu thị và nhiều nhà ăn, giống như một thành phố thu nhỏ. Các du học sinh đến đây một mặt để học tiếng Trung và kiến thức chuyên ngành nhằm nâng cao năng lực; mặt khác cũng để trải nghiệm văn hóa Trung Hoa và kết bạn từ khắp nơi trên thế giới. Ai cũng vô cùng trân trọng quãng thời gian du học tươi đẹp này.',
      checklistVn: [
        'Sử dụng đúng cấu trúc “随着……” để mở đầu bối cảnh.',
        'Sử dụng cặp “一方面……，另一方面……” nêu 2 mục đích học tập & trải nghiệm.',
        'Độ dài khoảng 100–140 chữ Hán, câu mạch lạc và đúng dấu câu tiếng Trung.',
      ],
    },
  ],
};

/* ============================================================================
   BTVN BÀI 2 HSK 4: 租到了合适的房子
   ============================================================================ */

export const HSK4_HOMEWORK_2: Hsk4WorkbookHomework = {
  kind: 'hsk4_workbook',
  audioMode: 'ai',
  lessonId: 2,
  titleCn: '第二课 · 课后作业（综合练习）',
  titleVn: 'Bài 2: Tôi đã thuê được một căn nhà phù hợp',
  audioPrimaryUrl: `/audio/sbt-hsk4/${encodeURIComponent('第2课.mp3')}`,
  audioFallbackUrl: '/audio/sbt-hsk4/sbt-2.mp3',
  listening: [
    {
      num: 1,
      id: 'hsk4-l2-listen-1',
      script: [
        {
          speaker: 'A',
          text: '这个房子有两个房间，那个大房间出租，房租每月5500元，现在已经收拾好了。',
          pinyin:
            'Zhège fángzi yǒu liǎng ge fángjiān, nàge dà fángjiān chūzū, fángzū měi yuè wǔqiān wǔbǎi yuán, xiànzài yǐjīng shōushi hǎo le.',
          translation:
            'Căn nhà này có hai phòng, phòng lớn kia cho thuê, tiền thuê mỗi tháng 5.500 tệ, hiện giờ đã dọn dẹp gọn gàng xong rồi.',
        },
        {
          speaker: 'B',
          text: '这个房间真不小，还挺亮，离学校也不远。',
          pinyin: 'Zhège fángjiān zhēn bù xiǎo, hái tǐng liàng, lí xuéxiào yě bù yuǎn.',
          translation: 'Căn phòng này quả thật không nhỏ, lại khá sáng sủa, cách trường cũng không xa.',
        },
        {
          speaker: 'Narrator',
          text: '问：这个大房间每月的房租是多少？',
          pinyin: 'Wèn: Zhège dà fángjiān měi yuè de fángzū shì duōshao?',
          translation: 'Hỏi: Tiền thuê hàng tháng của căn phòng lớn này là bao nhiêu?',
        },
      ],
      questionAudio: '问：这个大房间每月的房租是多少？',
      questionCn: '这个大房间每月的房租是多少？',
      questionPinyin: 'Zhège dà fángjiān měi yuè de fángzū shì duōshao?',
      questionVn: 'Tiền thuê hàng tháng của căn phòng lớn này là bao nhiêu?',
      options: [
        { key: 'A', cn: '3500元', pinyin: 'sānqiān wǔbǎi yuán', vn: '3.500 tệ' },
        { key: 'B', cn: '5000元', pinyin: 'wǔqiān yuán', vn: '5.000 tệ' },
        { key: 'C', cn: '5500元', pinyin: 'wǔqiān wǔbǎi yuán', vn: '5.500 tệ' },
        { key: 'D', cn: '6500元', pinyin: 'liùqiān wǔbǎi yuán', vn: '6.500 tệ' },
      ],
      correctKey: 'C',
      explanationVn: 'Người A nói rõ: “房租每月5500元” → đáp án C.',
    },
    {
      num: 2,
      id: 'hsk4-l2-listen-2',
      script: [
        {
          speaker: 'A',
          text: '这个小区的环境真不错，不过附近有十几家公司，周末年轻人可能会玩到很晚，恐怕会影响你休息。',
          pinyin:
            'Zhège xiǎoqū de huánjìng zhēn búcuò, búguò fùjìn yǒu shíjǐ jiā gōngsī, zhōumò niánqīngrén kěnéng huì wán dào hěn wǎn, kǒngpà huì yǐngxiǎng nǐ xiūxi.',
          translation:
            'Môi trường khu dân cư này rất tốt, nhưng gần đây có mười mấy công ty, cuối tuần các bạn trẻ có thể chơi đến khuya, e rằng sẽ ảnh hưởng đến việc nghỉ ngơi của bạn.',
        },
        {
          speaker: 'B',
          text: '没关系，我还想多认识一些朋友，大家一起热闹热闹。',
          pinyin:
            'Méi guānxi, wǒ hái xiǎng duō rènshi yìxiē péngyou, dàjiā yìqǐ rènao rènao.',
          translation:
            'Không sao đâu, mình còn muốn quen thêm nhiều bạn bè, mọi người cùng nhau vui vẻ náo nhiệt chút.',
        },
        {
          speaker: 'Narrator',
          text: '问：女的对小区周末可能很热闹怎么看？',
          pinyin: 'Wèn: Nǚ de duì xiǎoqū zhōumò kěnéng hěn rènao zěnme kàn?',
          translation: 'Hỏi: Người nữ nhìn nhận thế nào về việc khu dân cư cuối tuần có thể rất náo nhiệt?',
        },
      ],
      questionAudio: '问：女的对小区周末可能很热闹怎么看？',
      questionCn: '女的对小区周末可能很热闹怎么看？',
      questionPinyin: 'Nǚ de duì xiǎoqū zhōumò kěnéng hěn rènao zěnme kàn?',
      questionVn: 'Người nữ nhìn nhận thế nào về việc khu dân cư cuối tuần có thể rất náo nhiệt?',
      options: [
        { key: 'A', cn: '很担心', pinyin: 'hěn dānxīn', vn: 'Rất lo lắng' },
        { key: 'B', cn: '不介意，觉得挺好', pinyin: 'bú jièyì, juéde tǐng hǎo', vn: 'Không ngại, thấy khá ổn' },
        { key: 'C', cn: '打算不租了', pinyin: 'dǎsuàn bù zū le', vn: 'Định không thuê nữa' },
        { key: 'D', cn: '想换个安静的房间', pinyin: 'xiǎng huàn ge ānjìng de fángjiān', vn: 'Muốn đổi phòng yên tĩnh hơn' },
      ],
      correctKey: 'B',
      explanationVn:
        'Người nữ đáp: “没关系，我还想多认识一些朋友，大家一起热闹热闹” (không sao, còn muốn quen thêm bạn cho vui) → đáp án B.',
    },
    {
      num: 3,
      id: 'hsk4-l2-listen-3',
      script: [
        {
          speaker: 'Narrator',
          text: '客厅里有椅子、沙发和一台大电视；厨房里有冰箱和做饭用的东西，不过我平常主要在学校食堂吃，基本上不做饭。',
          pinyin:
            'Kètīng lǐ yǒu yǐzi, shāfā hé yì tái dà diànshì; chúfáng lǐ yǒu bīngxiāng hé zuòfàn yòng de dōngxi, búguò wǒ píngcháng zhǔyào zài xuéxiào shítáng chī, jīběnshàng bú zuòfàn.',
          translation:
            'Trong phòng khách có ghế, sofa và một chiếc ti vi lớn; trong bếp có tủ lạnh và đồ dùng nấu ăn, nhưng bình thường tôi chủ yếu ăn ở nhà ăn trường học, hầu như không nấu cơm.',
        },
        {
          speaker: 'Narrator',
          text: '问：说话人平常主要在哪儿吃饭？',
          pinyin: 'Wèn: Shuōhuàrén píngcháng zhǔyào zài nǎr chīfàn?',
          translation: 'Hỏi: Người nói bình thường chủ yếu ăn cơm ở đâu?',
        },
      ],
      questionAudio: '问：说话人平常主要在哪儿吃饭？',
      questionCn: '说话人平常主要在哪儿吃饭？',
      questionPinyin: 'Shuōhuàrén píngcháng zhǔyào zài nǎr chīfàn?',
      questionVn: 'Người nói bình thường chủ yếu ăn cơm ở đâu?',
      options: [
        { key: 'A', cn: '家里厨房', pinyin: 'jiālǐ chúfáng', vn: 'Bếp ở nhà' },
        { key: 'B', cn: '饭馆', pinyin: 'fànguǎn', vn: 'Quán ăn' },
        { key: 'C', cn: '邻居家', pinyin: 'línjū jiā', vn: 'Nhà hàng xóm' },
        { key: 'D', cn: '学校食堂', pinyin: 'xuéxiào shítáng', vn: 'Nhà ăn trường học' },
      ],
      correctKey: 'D',
      explanationVn:
        'Người nói nêu rõ: “我平常主要在学校食堂吃，基本上不做饭” → đáp án D.',
    },
    {
      num: 4,
      id: 'hsk4-l2-listen-4',
      script: [
        {
          speaker: 'A',
          text: '你为什么一开始不买房，而是选择租房呢？',
          pinyin: 'Nǐ wèishénme yì kāishǐ bù mǎifáng, érshì xuǎnzé zūfáng ne?',
          translation: 'Tại sao lúc mới đầu cậu không mua nhà mà lại chọn thuê nhà?',
        },
        {
          speaker: 'B',
          text: '由于刚工作工资还不太高，所以我先租房，等工作几年后再买房。',
          pinyin:
            'Yóuyú gāng gōngzuò gōngzī hái bú tài gāo, suǒyǐ wǒ xiān zūfáng, děng gōngzuò jǐ nián hòu zài mǎifáng.',
          translation:
            'Do mới đi làm lương vẫn chưa cao lắm, nên mình thuê nhà trước, đợi làm việc vài năm rồi mới mua nhà.',
        },
        {
          speaker: 'Narrator',
          text: '问：男的现在为什么选择租房？',
          pinyin: 'Wèn: Nán de xiànzài wèishénme xuǎnzé zūfáng?',
          translation: 'Hỏi: Hiện tại người nam tại sao chọn thuê nhà?',
        },
      ],
      questionAudio: '问：男的现在为什么选择租房？',
      questionCn: '男的现在为什么选择租房？',
      questionPinyin: 'Nán de xiànzài wèishénme xuǎnzé zūfáng?',
      questionVn: 'Hiện tại người nam tại sao chọn thuê nhà?',
      options: [
        { key: 'A', cn: '工资还不太高', pinyin: 'gōngzī hái bú tài gāo', vn: 'Tiền lương vẫn chưa cao lắm' },
        { key: 'B', cn: '不喜欢买房', pinyin: 'bù xǐhuan mǎifáng', vn: 'Không thích mua nhà' },
        { key: 'C', cn: '打算马上出国', pinyin: 'dǎsuàn mǎshàng chūguó', vn: 'Định lập tức ra nước ngoài' },
        { key: 'D', cn: '房东是朋友', pinyin: 'fángdōng shì péngyou', vn: 'Chủ nhà là bạn bè' },
      ],
      correctKey: 'A',
      explanationVn:
        'Người nam giải thích bằng cấu trúc nhân quả “由于……，所以……” rằng mới đi làm lương chưa cao (工资还不太高) → đáp án A.',
    },
    {
      num: 5,
      id: 'hsk4-l2-listen-5',
      script: [
        {
          speaker: 'A',
          text: '看完整个房子后，还需要买什么东西吗？',
          pinyin: 'Kànwán zhěnggè fángzi hòu, hái xūyào mǎi shénme dōngxi ma?',
          translation: 'Sau khi xem xong cả căn nhà, còn cần mua thêm đồ gì không?',
        },
        {
          speaker: 'B',
          text: '房间里床、空调、书桌和椅子都有了，再去买几条毛巾就行了。',
          pinyin:
            'Fángjiān lǐ chuáng, kōngtiáo, shūzhuō hé yǐzi dōu yǒu le, zài qù mǎi jǐ tiáo máojīn jiù xíng le.',
          translation:
            'Trong phòng giường, điều hòa, bàn học và ghế đều có sẵn hết rồi, đi mua thêm mấy chiếc khăn mặt nữa là được.',
        },
        {
          speaker: 'Narrator',
          text: '问：女的准备去买什么？',
          pinyin: 'Wèn: Nǚ de zhǔnbèi qù mǎi shénme?',
          translation: 'Hỏi: Người nữ chuẩn bị đi mua gì?',
        },
      ],
      questionAudio: '问：女的准备去买什么？',
      questionCn: '女的准备去买什么？',
      questionPinyin: 'Nǚ de zhǔnbèi qù mǎi shénme?',
      questionVn: 'Người nữ chuẩn bị đi mua gì?',
      options: [
        { key: 'A', cn: '空调', pinyin: 'kōngtiáo', vn: 'Điều hòa' },
        { key: 'B', cn: '书桌', pinyin: 'shūzhuō', vn: 'Bàn học' },
        { key: 'C', cn: '毛巾', pinyin: 'máojīn', vn: 'Khăn mặt / khăn tắm' },
        { key: 'D', cn: '沙发', pinyin: 'shāfā', vn: 'Ghế sofa' },
      ],
      correctKey: 'C',
      explanationVn:
        'Người nữ nói đồ đạc đã có đủ, chỉ cần “再去买几条毛巾就行了” → đáp án C.',
    },
  ],
  reading: [
    {
      num: 1,
      id: 'hsk4-l2-read-1',
      before: '这个小区环境好，',
      after: '也不高，一个月才5000元。',
      pinyin: 'Zhège xiǎoqū huánjìng hǎo, fángzū yě bù gāo, yí ge yuè cái wǔqiān yuán.',
      vn: 'Khu dân cư này môi trường tốt, tiền thuê nhà cũng không cao, một tháng chỉ 5.000 tệ.',
      options: [
        { key: 'A', cn: '收拾', pinyin: 'shōushi', vn: 'dọn dẹp' },
        { key: 'B', cn: '房租', pinyin: 'fángzū', vn: 'tiền thuê nhà' },
        { key: 'C', cn: '入住', pinyin: 'rùzhù', vn: 'dọn vào ở' },
        { key: 'D', cn: '查看', pinyin: 'chákàn', vn: 'kiểm tra, xem xét' },
      ],
      correctKey: 'B',
      explanationVn: 'Vế sau nhắc “一个月才5000元” nên danh từ cần điền là “房租” (tiền thuê nhà) → đáp án B.',
    },
    {
      num: 2,
      id: 'hsk4-l2-read-2',
      before: '我女儿每天都把房间',
      after: '得干干净净的。',
      pinyin: 'Wǒ nǚ’ér měitiān dōu bǎ fángjiān shōushi de gāngān-jìngjìng de.',
      vn: 'Con gái tôi ngày nào cũng dọn dẹp phòng ốc sạch sẽ gọn gàng.',
      options: [
        { key: 'A', cn: '收拾', pinyin: 'shōushi', vn: 'dọn dẹp, thu xếp' },
        { key: 'B', cn: '租', pinyin: 'zū', vn: 'thuê' },
        { key: 'C', cn: '入住', pinyin: 'rùzhù', vn: 'vào ở' },
        { key: 'D', cn: '建议', pinyin: 'jiànyì', vn: 'đề nghị' },
      ],
      correctKey: 'A',
      explanationVn: '“把房间收拾得干干净净的” là cách diễn đạt tự nhiên nhất với động từ “收拾” → đáp án A.',
    },
    {
      num: 3,
      id: 'hsk4-l2-read-3',
      before: '这次比赛的通知已经发到大家的邮箱了，请注意',
      after: '。',
      pinyin: 'Zhè cì bǐsài de tōngzhī yǐjīng fā dào dàjiā de yóuxiāng le, qǐng zhùyì chákàn.',
      vn: 'Thông báo cuộc thi lần này đã gửi vào hộp thư của mọi người rồi, xin chú ý kiểm tra xem.',
      options: [
        { key: 'A', cn: '房租', pinyin: 'fángzū', vn: 'tiền thuê nhà' },
        { key: 'B', cn: '客厅', pinyin: 'kètīng', vn: 'phòng khách' },
        { key: 'C', cn: '查看', pinyin: 'chákàn', vn: 'xem, kiểm tra' },
        { key: 'D', cn: '入住', pinyin: 'rùzhù', vn: 'nhận phòng' },
      ],
      correctKey: 'C',
      explanationVn: '“注意查看（邮件/通知）” nghĩa là chú ý kiểm tra/xem thông báo trong hộp thư → đáp án C.',
    },
    {
      num: 4,
      id: 'hsk4-l2-read-4',
      before: '我要先回家住几天，',
      after: '跟朋友去上海玩。',
      pinyin: 'Wǒ yào xiān huíjiā zhù jǐ tiān, jiēzhe gēn péngyou qù Shànghǎi wán.',
      vn: 'Tôi phải về nhà ở mấy ngày trước, sau đó đi Thượng Hải chơi cùng bạn bè.',
      options: [
        { key: 'A', cn: '周围', pinyin: 'zhōuwéi', vn: 'xung quanh' },
        { key: 'B', cn: '建议', pinyin: 'jiànyì', vn: 'góp ý' },
        { key: 'C', cn: '客厅', pinyin: 'kètīng', vn: 'phòng khách' },
        { key: 'D', cn: '接着', pinyin: 'jiēzhe', vn: 'tiếp theo, sau đó' },
      ],
      correctKey: 'D',
      explanationVn: 'Phó từ “接着” nối tiếp hành động xảy ra ngay sau “先……” → đáp án D.',
    },
    {
      num: 5,
      id: 'hsk4-l2-read-5',
      before: '关于租什么样的房子合适，你还有什么好',
      after: '？',
      pinyin: 'Guānyú zū shénmeyàng de fángzi héshì, nǐ hái yǒu shénme hǎo jiànyì?',
      vn: 'Về việc thuê căn nhà như thế nào cho phù hợp, bạn còn có gợi ý hay nào không?',
      options: [
        { key: 'A', cn: '建议', pinyin: 'jiànyì', vn: 'lời khuyên, gợi ý' },
        { key: 'B', cn: '查找', pinyin: 'cházhǎo', vn: 'tìm kiếm' },
        { key: 'C', cn: '周围', pinyin: 'zhōuwéi', vn: 'xung quanh' },
        { key: 'D', cn: '接着', pinyin: 'jiēzhe', vn: 'tiếp theo' },
      ],
      correctKey: 'A',
      explanationVn: 'Danh từ “好建议” (lời khuyên/đề xuất hay) khớp hoàn toàn với câu hỏi → đáp án A.',
    },
  ],
  writing: [
    {
      num: 1,
      id: 'hsk4-l2-write-1',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với liên từ chuyển ngoặt',
      instructionVn: 'Đặt một câu hoàn chỉnh vận dụng cấu trúc “……，不过……” (..., tuy nhiên / nhưng...).',
      keywordCn: '……，不过……',
      sampleCn: '这个房间不太大，不过很干净，也很亮。',
      samplePinyin: 'Zhège fángjiān bú tài dà, búguò hěn gānjìng, yě hěn liàng.',
      sampleVn: 'Căn phòng này không lớn lắm, nhưng rất sạch sẽ và cũng rất sáng sủa.',
    },
    {
      num: 2,
      id: 'hsk4-l2-write-2',
      promptKind: 'sentence',
      titleVn: 'Đặt câu phức nhân quả',
      instructionVn: 'Đặt một câu hoàn chỉnh vận dụng cấu trúc “由于……，所以……” (Do..., cho nên...).',
      keywordCn: '由于……，所以……',
      sampleCn: '由于一直下大雨，所以我们决定不爬山了。',
      samplePinyin: 'Yóuyú yìzhí xià dàyǔ, suǒyǐ wǒmen juédìng bù páshān le.',
      sampleVn: 'Do trời cứ mưa to mãi nên chúng tôi quyết định không leo núi nữa.',
    },
    {
      num: 3,
      id: 'hsk4-l2-write-3',
      promptKind: 'paragraph',
      titleVn: 'Viết đoạn văn ngắn (~120 chữ Hán)',
      instructionVn:
        'Giả sử bạn là sinh viên mới tốt nghiệp muốn thuê nhà, hãy viết yêu cầu thuê nhà của bạn (vị trí, tiền thuê, môi trường xung quanh).',
      keywordCn: '位置 / 房租 / 周围环境',
      targetChars: 120,
      sampleCn:
        '我是一名刚毕业的大学生，最近找到了一份新工作，想在公司附近租一间合适的房子。由于刚工作工资还不太高，所以我希望每月房租在3000元左右。房间不需要太大，不过一定要干净、安静，而且采光好，有床、空调、书桌和衣柜等基本家具。小区周围交通要方便，离地铁站或公交站近一点儿，附近有超市和饭馆就更好了。如果您有合适的房子，请随时联系我！',
      samplePinyin:
        'Wǒ shì yì míng gāng bìyè de dàxuéshēng, zuìjìn zhǎodào le yí fèn xīn gōngzuò, xiǎng zài gōngsī fùjìn zū yì jiān héshì de fángzi. Yóuyú gāng gōngzuò gōngzī hái bú tài gāo, suǒyǐ wǒ xīwàng měi yuè fángzū zài sānqiān yuán zuǒyòu. Fángjiān bù xūyào tài dà, búguò yídìng yào gānjìng, ānjìng, érqiě cǎiguāng hǎo, yǒu chuáng, kōngtiáo, shūzhuō hé yīguì děng jīběn jiājù. Xiǎoqū zhōuwéi jiāotōng yào fāngbiàn, lí dìtiězhàn huò gōngjiāozhàn jìn yìdiǎnr, fùjìn yǒu chāoshì hé fànguǎn jiù gèng hǎo le. Rúguǒ nín yǒu héshì de fángzi, qǐng suíshí liánxì wǒ!',
      sampleVn:
        'Tôi là sinh viên đại học mới tốt nghiệp, gần đây vừa tìm được một công việc mới nên muốn thuê một căn phòng phù hợp gần công ty. Do mới đi làm lương chưa cao lắm nên tôi mong tiền thuê mỗi tháng khoảng 3.000 tệ. Phòng không cần quá rộng nhưng nhất định phải sạch sẽ, yên tĩnh, đủ ánh sáng và có đồ nội thất cơ bản như giường, điều hòa, bàn làm việc và tủ quần áo. Giao thông quanh khu dân cư cần thuận tiện, gần ga tàu điện ngầm hoặc trạm xe buýt, gần siêu thị và quán ăn nữa thì càng tuyệt. Nếu anh/chị có căn phòng phù hợp, xin hãy liên hệ với tôi bất cứ lúc nào!',
      checklistVn: [
        'Nêu rõ vị trí mong muốn (gần công ty / giao thông thuận tiện).',
        'Nêu mức tiền thuê hợp lý (có thể dùng “由于……，所以……” giải thích lý do).',
        'Mô tả điều kiện phòng và môi trường xung quanh (có thể dùng “……，不过……” và từ mới Bài 2).',
      ],
    },
  ],
};

/* ============================================================================
   BTVN BÀI 9 HSK 4: 遇见你，刚刚好
   ============================================================================ */

export const HSK4_HOMEWORK_9: Hsk4WorkbookHomework = {
  kind: 'hsk4_workbook',
  audioMode: 'ai',
  lessonId: 9,
  titleCn: '第九课 · 课后作业（AI 听力 + 阅读 + 写作）',
  titleVn: 'Bài 9: Gặp được bạn, thật đúng lúc',
  audioPrimaryUrl: `/audio/sbt-hsk4/${encodeURIComponent('第9课.mp3')}`,
  audioFallbackUrl: '/audio/sbt-hsk4/sbt-9.mp3',
  listening: [
    {
      num: 1,
      id: 'hsk4-l9-listen-1',
      script: [
        {
          speaker: 'A',
          text: '家月，给你的，祝你生日快乐！',
          pinyin: 'Jiāyuè, gěi nǐ de, zhù nǐ shēngrì kuàilè!',
          translation: 'Gia Nguyệt, tặng cậu này, chúc cậu sinh nhật vui vẻ!',
        },
        {
          speaker: 'B',
          text: '谢谢！咦？你怎么知道我喜欢这束花？',
          pinyin: 'Xièxie! Yí? Nǐ zěnme zhīdào wǒ xǐhuan zhè shù huā?',
          translation: 'Cảm ơn nhé! Ơ? Sao cậu biết mình thích bó hoa này?',
        },
        {
          speaker: 'A',
          text: '上次逛花店的时候，我看到你一直盯着它看，就算你不说我也知道。',
          pinyin: 'Shàngcì guàng huādiàn de shíhou, wǒ kàndào nǐ yìzhí dīngzhe tā kàn, jiùsuàn nǐ bù shuō wǒ yě zhīdào.',
          translation: 'Lần trước đi dạo tiệm hoa mình thấy cậu cứ ngắm nó mãi, cậu không nói mình cũng biết.',
        },
        {
          speaker: 'Narrator',
          text: '问：男的怎么知道女的喜欢这束花？',
          pinyin: 'Wèn: Nán de zěnme zhīdào nǚ de xǐhuan zhè shù huā?',
          translation: 'Hỏi: Người nam làm sao biết người nữ thích bó hoa này?',
        },
      ],
      questionAudio: '问：男的怎么知道女的喜欢这束花？',
      questionCn: '男的怎么知道女的喜欢这束花？',
      questionPinyin: 'Nán de zěnme zhīdào nǚ de xǐhuan zhè shù huā?',
      questionVn: 'Người nam làm sao biết người nữ thích bó hoa này?',
      options: [
        { key: 'A', cn: '女的直接告诉他的', pinyin: 'nǚ de zhíjiē gàosu tā de', vn: 'Người nữ trực tiếp nói cho anh ấy' },
        { key: 'B', cn: '花店老板提醒他的', pinyin: 'huādiàn lǎobǎn tíxǐng tā de', vn: 'Chủ tiệm hoa nhắc anh ấy' },
        { key: 'C', cn: '上次逛花店时他注意到了', pinyin: 'shàngcì guàng huādiàn shí tā zhùyìdào le', vn: 'Lần trước đi tiệm hoa anh ấy để ý thấy' },
        { key: 'D', cn: '别人发朋友圈写的', pinyin: 'biérén fā péngyouquān xiě de', vn: 'Người khác đăng lên mạng xã hội' },
      ],
      correctKey: 'C',
      explanationVn:
        'Người nam nói “上次逛花店的时候，我看到你一直盯着它看” → chứng tỏ anh ấy tinh tế quan sát từ lần trước đi tiệm hoa → đáp án C.',
    },
    {
      num: 2,
      id: 'hsk4-l9-listen-2',
      script: [
        {
          speaker: 'A',
          text: '你觉得小王怎么样？听说你们俩最近走得很近。',
          pinyin: 'Nǐ juéde Xiǎo Wáng zěnmeyàng? Tīngshuō nǐmen liǎ zuìjìn zǒu de hěn jìn.',
          translation: 'Cậu thấy Tiểu Vương thế nào? Nghe nói hai người gần đây rất thân thiết.',
        },
        {
          speaker: 'B',
          text: '他性格特别好，做事也很负责，而且我们俩都喜欢打网球、看电影，特别聊得来。',
          pinyin: 'Tā xìnggé tèbié hǎo, zuòshì yě hěn fùzé, érqiě wǒmen liǎ dōu xǐhuan dǎ wǎngqiú, kàn diànyǐng, tèbié liáodelái.',
          translation: 'Tính cách anh ấy cực kỳ tốt, làm việc cũng rất có trách nhiệm, hơn nữa cả hai đều thích đánh quần vợt, xem phim, nói chuyện rất hợp.',
        },
        {
          speaker: 'Narrator',
          text: '问：女的为什么喜欢和小王在一起？',
          pinyin: 'Wèn: Nǚ de wèishénme xǐhuan hé Xiǎo Wáng zài yìqǐ?',
          translation: 'Hỏi: Tại sao người nữ thích ở bên Tiểu Vương?',
        },
      ],
      questionAudio: '问：女的为什么喜欢和小王在一起？',
      questionCn: '女的为什么喜欢和小王在一起？',
      questionPinyin: 'Nǚ de wèishénme xǐhuan hé Xiǎo Wáng zài yìqǐ?',
      questionVn: 'Tại sao người nữ thích ở bên Tiểu Vương?',
      options: [
        { key: 'A', cn: '小王收入特别高', pinyin: 'Xiǎo Wáng shōurù tèbié gāo', vn: 'Tiểu Vương thu nhập rất cao' },
        { key: 'B', cn: '小王性格好、负责且有共同爱好', pinyin: 'Xiǎo Wáng xìnggé hǎo, fùzé qiě yǒu gòngtóng àihào', vn: 'Tính cách tốt, có trách nhiệm và chung sở thích' },
        { key: 'C', cn: '小王就住在她家隔壁', pinyin: 'Xiǎo Wáng jiù zhù zài tā jiā gébì', vn: 'Tiểu Vương sống ngay sát vách nhà cô ấy' },
        { key: 'D', cn: '小王帮她介绍了新工作', pinyin: 'Xiǎo Wáng bāng tā jièshào le xīn gōngzuò', vn: 'Tiểu Vương giới thiệu việc mới cho cô ấy' },
      ],
      correctKey: 'B',
      explanationVn:
        'Người nữ khen Tiểu Vương “性格特别好，做事也很负责” và cả hai cùng thích đánh tennis, xem phim → đáp án B.',
    },
    {
      num: 3,
      id: 'hsk4-l9-listen-3',
      script: [
        {
          speaker: 'A',
          text: '听说你和大学室友现在还保持着很深的感情？',
          pinyin: 'Tīngshuō nǐ hé dàxué shìyǒu xiànzài hái bǎochízhe hěn shēn de gǎnqíng?',
          translation: 'Nghe nói cậu và bạn cùng phòng đại học đến giờ vẫn giữ tình cảm rất sâu đậm à?',
        },
        {
          speaker: 'B',
          text: '是啊，尽管毕业以后我们不在同一个城市工作，但是每逢放假我们都会聚一聚，平时也经常联系。',
          pinyin: 'Shì a, jǐnguǎn bìyè yǐhòu wǒmen bú zài tóng yígè chéngshì gōngzuò, dànshì měiféng fàngjià wǒmen dōu huì jù yi jù, píngshí yě jīngcháng liánxì.',
          translation: 'Đúng vậy, mặc dù sau khi tốt nghiệp tụi mình không làm việc cùng thành phố, nhưng cứ dịp nghỉ lễ lại tụ họp, ngày thường cũng liên lạc suốt.',
        },
        {
          speaker: 'Narrator',
          text: '问：关于女的和大学室友，可以知道什么？',
          pinyin: 'Wèn: Guānyú nǚ de hé dàxué shìyǒu, kěyǐ zhīdào shénme?',
          translation: 'Hỏi: Về người nữ và bạn cùng phòng đại học, có thể biết điều gì?',
        },
      ],
      questionAudio: '问：关于女的和大学室友，可以知道什么？',
      questionCn: '关于女的和大学室友，可以知道什么？',
      questionPinyin: 'Guānyú nǚ de hé dàxué shìyǒu, kěyǐ zhīdào shénme?',
      questionVn: 'Về người nữ và bạn cùng phòng đại học, có thể biết điều gì?',
      options: [
        { key: 'A', cn: '她们现在在同一家公司上班', pinyin: 'tāmen xiànzài zài tóng yì jiā gōngsī shàngbān', vn: 'Họ hiện làm cùng một công ty' },
        { key: 'B', cn: '毕业后就很少联系了', pinyin: 'bìyè hòu jiù hěn shǎo liánxì le', vn: 'Tốt nghiệp xong rất ít liên lạc' },
        { key: 'C', cn: '虽然不在同一城市，但友情依然很深', pinyin: 'suīrán bú zài tóng yì chéngshì, dàn yǒuqíng yīrán hěn shēn', vn: 'Tuy khác thành phố nhưng tình bạn vẫn rất sâu đậm' },
        { key: 'D', cn: '她们打算今年一起辞职旅游', pinyin: 'tāmen dǎsuàn jīnnián yìqǐ cízhí lǚyóu', vn: 'Họ định năm nay nghỉ việc đi du lịch cùng nhau' },
      ],
      correctKey: 'C',
      explanationVn:
        'Câu dùng “尽管……，但是……” nêu rõ dù khác thành phố vẫn thường xuyên liên lạc và tụ họp → đáp án C.',
    },
    {
      num: 4,
      id: 'hsk4-l9-listen-4',
      script: [
        {
          speaker: 'A',
          text: '昨天那场关于“爱情与友情”的分享会你去了吗？',
          pinyin: 'Zuótiān nà chǎng guānyú “àiqíng yǔ yǒuqíng” de fēnxiǎnghuì nǐ qù le ma?',
          translation: 'Buổi chia sẻ về “Tình yêu và Tình bạn” hôm qua cậu có đi không?',
        },
        {
          speaker: 'B',
          text: '去了！尤其让我感动的是那对老夫妻的故事，他们相伴了五十年，从来没红过脸。',
          pinyin: 'Qù le! Yóuqí ràng wǒ gǎndòng de shì nà duì lǎo fūqī de gùshi, tāmen xiāngbàn le wǔshí nián, cónglái méi hóngguo liǎn.',
          translation: 'Có chứ! Điều khiến mình cảm động nhất là câu chuyện của đôi vợ chồng già ấy, họ bên nhau năm mươi năm mà chưa từng cãi vã.',
        },
        {
          speaker: 'Narrator',
          text: '问：分享会上什么最让男的感动？',
          pinyin: 'Wèn: Fēnxiǎnghuì shàng shénme zuì ràng nán de gǎndòng?',
          translation: 'Hỏi: Trong buổi chia sẻ điều gì khiến người nam cảm động nhất?',
        },
      ],
      questionAudio: '问：分享会上什么最让男的感动？',
      questionCn: '分享会上什么最让男的感动？',
      questionPinyin: 'Fēnxiǎnghuì shàng shénme zuì ràng nán de gǎndòng?',
      questionVn: 'Trong buổi chia sẻ điều gì khiến người nam cảm động nhất?',
      options: [
        { key: 'A', cn: '现场布置得非常浪漫', pinyin: 'xiànchǎng bùzhì de fēicháng làngmàn', vn: 'Không gian trang trí vô cùng lãng mạn' },
        { key: 'B', cn: '一对相伴五十年的老夫妻的故事', pinyin: 'yí duì xiāngbàn wǔshí nián de lǎo fūqī de gùshi', vn: 'Câu chuyện của đôi vợ chồng già bên nhau 50 năm' },
        { key: 'C', cn: '主办方送的纪念礼物', pinyin: 'zhǔbànfāng sòng de jìniàn lǐwù', vn: 'Quà kỷ niệm ban tổ chức tặng' },
        { key: 'D', cn: '年轻人的爱情歌曲表演', pinyin: 'niánqīngrén de àiqíng gēqǔ biǎoyǎn', vn: 'Tiết mục hát tình ca của các bạn trẻ' },
      ],
      correctKey: 'B',
      explanationVn:
        'Người nam nhấn mạnh bằng “尤其让我感动的是……” → câu chuyện đôi vợ chồng già bên nhau 50 năm → đáp án B.',
    },
    {
      num: 5,
      id: 'hsk4-l9-listen-5',
      script: [
        {
          speaker: 'A',
          text: '我发现跟好朋友吵架以后，越不说话心里越难受。',
          pinyin: 'Wǒ fāxiàn gēn hǎo péngyou chǎojià yǐhòu, yuè bù shuōhuà xīnlǐ yuè nánshòu.',
          translation: 'Mình thấy sau khi giận nhau với bạn thân, càng im lặng trong lòng càng khó chịu.',
        },
        {
          speaker: 'B',
          text: '没错，真正的感情从来都是相互尊重、理解与支持的，有矛盾就该坦诚沟通，千万别因为面子错过了珍贵的友情。',
          pinyin: 'Méicuò, zhēnzhèng de gǎnqíng cónglái dōu shì xiānghù zūnzhòng, lǐjiě yǔ zhīchí de, yǒu máodùn jiù gāi tǎnchéng gōutōng, qiānwàn bié yīnwèi miànzi cuòguò le zhēnguì de yǒuqíng.',
          translation: 'Chuẩn rồi, tình cảm chân thành xưa nay luôn là sự tôn trọng, thấu hiểu và ủng hộ lẫn nhau; có mâu thuẫn thì nên thẳng thắn trao đổi, đừng vì sĩ diện mà đánh mất tình bạn quý giá.',
        },
        {
          speaker: 'Narrator',
          text: '问：男的认为朋友之间有了矛盾应该怎么办？',
          pinyin: 'Wèn: Nán de rènwéi péngyou zhījiān yǒu le máodùn yīnggāi zěnme bàn?',
          translation: 'Hỏi: Người nam cho rằng khi bạn bè có mâu thuẫn thì nên làm thế nào?',
        },
      ],
      questionAudio: '问：男的认为朋友之间有了矛盾应该怎么办？',
      questionCn: '男的认为朋友之间有了矛盾应该怎么办？',
      questionPinyin: 'Nán de rènwéi péngyou zhījiān yǒu le máodùn yīnggāi zěnme bàn?',
      questionVn: 'Người nam cho rằng khi bạn bè có mâu thuẫn thì nên làm thế nào?',
      options: [
        { key: 'A', cn: '先冷静半年不联系', pinyin: 'xiān lěngjìng bànnián bù liánxì', vn: 'Bình tĩnh nửa năm không liên lạc' },
        { key: 'B', cn: '请别人帮忙写信道歉', pinyin: 'qǐng biérén bāngmáng xiěxìn dàoqiàn', vn: 'Nhờ người khác viết thư xin lỗi' },
        { key: 'C', cn: '不要再当好朋友了', pinyin: 'bú yào zài dāng hǎo péngyou le', vn: 'Đừng làm bạn thân nữa' },
        { key: 'D', cn: '坦诚沟通，相互理解与尊重', pinyin: 'tǎnchéng gōutōng, xiānghù lǐjiě yǔ zūnzhòng', vn: 'Thẳng thắn trao đổi, thấu hiểu và tôn trọng nhau' },
      ],
      correctKey: 'D',
      explanationVn:
        'Người nam khuyên “有矛盾就该坦诚沟通”，đừng bỏ lỡ tình bạn quý giá → đáp án D.',
    },
  ],
  reading: [
    {
      num: 1,
      id: 'hsk4-l9-read-1',
      before: '【选词填空 1/4】真正的爱情，并不只是心动一瞬间，更需要两个人在平淡的',
      after: '里相互陪伴、彼此照顾。',
      pinyin: 'Zhēnzhèng de àiqíng, bìng bù zhǐ shì xīndòng yí shùnjiān, gèng xūyào liǎng gè rén zài píngdàn de rìzi lǐ xiānghù péibàn, bǐcǐ zhàogù.',
      vn: 'Tình yêu đích thực không chỉ là rung động trong một khoảnh khắc mà còn cần hai người bên nhau, chăm sóc nhau trong những ngày tháng bình dị.',
      options: [
        { key: 'A', cn: '感受', pinyin: 'gǎnshòu', vn: 'cảm nhận' },
        { key: 'B', cn: '性格', pinyin: 'xìnggé', vn: 'tính cách' },
        { key: 'C', cn: '精彩', pinyin: 'jīngcǎi', vn: 'đặc sắc' },
        { key: 'D', cn: '日子', pinyin: 'rìzi', vn: 'ngày tháng' },
      ],
      correctKey: 'D',
      explanationVn: '“在平淡的日子里” (trong những ngày tháng bình dị) là cụm từ tự nhiên nhất → đáp án D.',
    },
    {
      num: 2,
      id: 'hsk4-l9-read-2',
      before: '【选词填空 2/4】两个人在一起生活，难免会有',
      after: '不同的地方，关键在于懂得互相尊重和包容。',
      pinyin: 'Liǎng gè rén zài yìqǐ shēnghuó, nánmiǎn huì yǒu xìnggé bùtóng de dìfang, guānjiàn zàiyú dǒngde hùxiāng zūnzhòng hé bāoróng.',
      vn: 'Hai người sống cùng nhau khó tránh khỏi những điểm khác biệt về tính cách, mấu chốt nằm ở việc biết tôn trọng và bao dung lẫn nhau.',
      options: [
        { key: 'A', cn: '感受', pinyin: 'gǎnshòu', vn: 'cảm nhận' },
        { key: 'B', cn: '性格', pinyin: 'xìnggé', vn: 'tính cách' },
        { key: 'C', cn: '精彩', pinyin: 'jīngcǎi', vn: 'đặc sắc' },
        { key: 'D', cn: '日子', pinyin: 'rìzi', vn: 'ngày tháng' },
      ],
      correctKey: 'B',
      explanationVn: '“性格不同的地方” (những điểm khác nhau về tính cách) khớp chính xác ngữ cảnh → đáp án B.',
    },
    {
      num: 3,
      id: 'hsk4-l9-read-3',
      before: '【选词填空 3/4】多站在对方的角度去体会对方的',
      after: '，很多误会就会慢慢消失。',
      pinyin: 'Duō zhàn zài duìfāng de jiǎodù qù tǐhuì duìfāng de gǎnshòu, hěn duō wùhuì jiù huì mànmàn xiāoshī.',
      vn: 'Đứng từ góc độ của đối phương nhiều hơn để thấu hiểu cảm nhận của họ, rất nhiều hiểu lầm sẽ dần tan biến.',
      options: [
        { key: 'A', cn: '感受', pinyin: 'gǎnshòu', vn: 'cảm nhận' },
        { key: 'B', cn: '性格', pinyin: 'xìnggé', vn: 'tính cách' },
        { key: 'C', cn: '精彩', pinyin: 'jīngcǎi', vn: 'đặc sắc' },
        { key: 'D', cn: '日子', pinyin: 'rìzi', vn: 'ngày tháng' },
      ],
      correctKey: 'A',
      explanationVn: '“体会对方的感受” (thấu hiểu cảm nhận của đối phương) là kết hợp động-tân chuẩn → đáp án A.',
    },
    {
      num: 4,
      id: 'hsk4-l9-read-4',
      before: '【选词填空 4/4】只要用心经营，友情和爱情都能让我们的生命变得更加温暖而',
      after: '。',
      pinyin: 'Zhǐyào yòngxīn jīngyíng, yǒuqíng hé àiqíng dōu néng ràng wǒmen de shēngmìng biànde gèngjiā wēnnuǎn ér jīngcǎi.',
      vn: 'Chỉ cần vun đắp bằng cả tấm lòng, tình bạn và tình yêu đều có thể khiến cuộc đời chúng ta thêm ấm áp và rực rỡ.',
      options: [
        { key: 'A', cn: '感受', pinyin: 'gǎnshòu', vn: 'cảm nhận' },
        { key: 'B', cn: '性格', pinyin: 'xìnggé', vn: 'tính cách' },
        { key: 'C', cn: '精彩', pinyin: 'jīngcǎi', vn: 'đặc sắc, rực rỡ' },
        { key: 'D', cn: '日子', pinyin: 'rìzi', vn: 'ngày tháng' },
      ],
      correctKey: 'C',
      explanationVn: 'Tính từ “精彩” song song với “温暖” sau “更加……而……” → đáp án C.',
    },
    {
      num: 5,
      id: 'hsk4-l9-read-5',
      before: '【语法综合】他',
      after: '不爱迟到，今天这么晚还没来，一定是路上堵车了。',
      pinyin: 'Tā cónglái bú ài chídào, jīntiān zhème wǎn hái méi lái, yídìng shì lùshang dǔchē le.',
      vn: 'Cậu ấy xưa nay chưa từng thích đi muộn, hôm nay muộn thế mà chưa tới chắc chắn là kẹt xe trên đường rồi.',
      options: [
        { key: 'A', cn: '从来', pinyin: 'cónglái', vn: 'từ trước đến nay, xưa nay' },
        { key: 'B', cn: '尤其', pinyin: 'yóuqí', vn: 'đặc biệt là' },
        { key: 'C', cn: '尽管', pinyin: 'jǐnguǎn', vn: 'mặc dù' },
        { key: 'D', cn: '此', pinyin: 'cǐ', vn: 'này, ấy' },
      ],
      correctKey: 'A',
      explanationVn: 'Phó từ “从来” thường dùng trong câu phủ định “从来不/没……” để chỉ thói quen từ trước đến nay → đáp án A.',
    },
  ],
  writing: [
    {
      num: 1,
      id: 'hsk4-l9-write-1',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với tính từ “精彩”',
      instructionVn: 'Dùng từ “精彩” (đặc sắc, tuyệt vời) đặt một câu hoàn chỉnh liên quan đến tình bạn hoặc cuộc sống.',
      keywordCn: '精彩',
      sampleCn: '因为有了这些好朋友的陪伴，我的大学生活变得特别精彩。',
      samplePinyin: 'Yīnwèi yǒu le zhèxiē hǎo péngyou de péibàn, wǒ de dàxué shēnghuó biànde tèbié jīngcǎi.',
      sampleVn: 'Nhờ có sự đồng hành của những người bạn tốt này, cuộc sống đại học của tôi trở nên vô cùng rực rỡ.',
    },
    {
      num: 2,
      id: 'hsk4-l9-write-2',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với danh từ “友情”',
      instructionVn: 'Dùng từ “友情” (tình bạn) kết hợp cấu trúc “尽管……，但是……” để đặt một câu hoàn chỉnh.',
      keywordCn: '友情',
      sampleCn: '尽管我们现在在不同的城市工作，但是我们的友情从来没有变淡。',
      samplePinyin: 'Jǐnguǎn wǒmen xiànzài zài bùtóng de chéngshì gōngzuò, dànshì wǒmen de yǒuqíng cónglái méiyǒu biàndàn.',
      sampleVn: 'Mặc dù hiện tại chúng tôi làm việc ở những thành phố khác nhau, nhưng tình bạn của chúng tôi chưa bao giờ phai nhạt.',
    },
    {
      num: 3,
      id: 'hsk4-l9-write-3',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với động từ “错过”',
      instructionVn: 'Dùng từ “错过” (bỏ lỡ) đặt một câu hoàn chỉnh khuyên trân trọng người bên cạnh hoặc cơ hội quý giá.',
      keywordCn: '错过',
      sampleCn: '遇到真正懂你、关心你的人不容易，千万不要因为害羞而错过。',
      samplePinyin: 'Yùdào zhēnzhèng dǒng nǐ, guānxīn nǐ de rén bù róngyì, qiānwàn bú yào yīnwèi hàixiū ér cuòguò.',
      sampleVn: 'Gặp được người thật sự hiểu và quan tâm mình không hề dễ, tuyệt đối đừng vì ngại ngùng mà bỏ lỡ.',
    },
    {
      num: 4,
      id: 'hsk4-l9-write-4',
      promptKind: 'paragraph',
      titleVn: 'Viết đoạn văn ngắn (~120 chữ Hán)',
      instructionVn:
        'Chia sẻ quan điểm của bạn về tình yêu hoặc tình bạn, đồng thời nêu cách vun đắp để mối quan hệ ấy luôn bền lâu.',
      keywordCn: '爱情 / 友情 / 尊重与理解',
      targetChars: 120,
      sampleCn:
        '在我看来，无论是爱情还是友情，都是人生中最珍贵的财富。真正的感情从来不是单方面的付出，而是彼此之间的相互尊重、理解与支持。两个人在一起，尽管性格和习惯会有不同的地方，但是只要学会站在对方的角度体会对方的感受，多一些耐心和沟通，很多问题都能顺利解决。平时也可以经常分享生活中的开心事，在对方遇到困难时及时伸出援手。只要双方用心经营，再平淡的日子也能过得温暖而精彩！',
      samplePinyin:
        'Zài wǒ kànlái, wúlùn shì àiqíng háishi yǒuqíng, dōu shì rénshēng zhōng zuì zhēnguì de cáifù. Zhēnzhèng de gǎnqíng cónglái bú shì dānfāngmiàn de fùchū, ér shì bǐcǐ zhījiān de xiānghù zūnzhòng, lǐjiě yǔ zhīchí. Liǎng gè rén zài yìqǐ, jǐnguǎn xìnggé hé xíguàn huì yǒu bùtóng de dìfang, dànshì zhǐyào xuéhuì zhàn zài duìfāng de jiǎodù tǐhuì duìfāng de gǎnshòu, duō yìxiē nàixīn hé gōutōng, hěn duō wèntí dōu néng shùnlì jiějué. Píngshí yě kěyǐ jīngcháng fēnxiǎng shēnghuó zhōng de kāixīn shì, zài duìfāng yùdào kùnnan shí jíshí shēnchū yuánshǒu. Zhǐyào shuāngfāng yòngxīn jīngyíng, zài píngdàn de rìzi yě néng guòde wēnnuǎn ér jīngcǎi!',
      sampleVn:
        'Theo tôi, dù là tình yêu hay tình bạn đều là tài sản quý giá nhất trong đời người. Tình cảm chân thành xưa nay không phải là sự cho đi một chiều, mà là sự tôn trọng, thấu hiểu và ủng hộ lẫn nhau. Hai người ở bên nhau, dù tính cách và thói quen có những điểm khác biệt, nhưng chỉ cần học cách đứng ở góc độ của đối phương để cảm nhận, thêm chút kiên nhẫn và trao đổi thẳng thắn, nhiều vấn đề đều sẽ được giải quyết êm đẹp. Ngày thường cũng có thể thường xuyên chia sẻ chuyện vui và kịp thời giúp đỡ khi đối phương gặp khó khăn. Chỉ cần cả hai vun đắp bằng cả tấm lòng, những ngày bình dị nhất cũng sẽ trở nên ấm áp và rực rỡ!',
      checklistVn: [
        'Nêu rõ quan điểm cá nhân về giá trị của tình yêu hoặc tình bạn.',
        'Vận dụng ít nhất 2 từ mới/ngữ pháp Bài 9 (如：尽管……但是……、从来、性格、感受、精彩).',
        'Đề xuất cách cụ thể để giữ gìn tình cảm bền lâu (tôn trọng, lắng nghe, chia sẻ).',
      ],
    },
  ],
};

/* ============================================================================
   BTVN BÀI 10 HSK 4: 南方不懂北方的冷
   ============================================================================ */

export const HSK4_HOMEWORK_10: Hsk4WorkbookHomework = {
  kind: 'hsk4_workbook',
  audioMode: 'ai',
  lessonId: 10,
  titleCn: '第十课 · 课后作业（AI 听力 + 阅读 + 写作）',
  titleVn: 'Bài 10: Người phương Nam không hiểu cái lạnh của phương Bắc',
  audioPrimaryUrl: `/audio/sbt-hsk4/${encodeURIComponent('第10课.mp3')}`,
  audioFallbackUrl: '/audio/sbt-hsk4/sbt-10.mp3',
  listening: [
    {
      num: 1,
      id: 'hsk4-l10-listen-1',
      script: [
        {
          speaker: 'A',
          text: '你下周就要去哈尔滨出差了，查好那里的天气了吗？',
          pinyin: 'Nǐ xiàzhōu jiù yào qù Hā’ěrbīn chūchāi le, cháhǎo nàlǐ de tiānqì le ma?',
          translation: 'Tuần sau cậu phải đi Cáp Nhĩ Tân công tác rồi, đã tra kỹ thời tiết ở đó chưa?',
        },
        {
          speaker: 'B',
          text: '查了，气温会降到零下二十多摄氏度，我这次说什么也得带上最厚的羽绒服。',
          pinyin: 'Chá le, qìwēn huì jiàngdào língxià èrshí duō shèshìdù, wǒ zhècì shuō shénme yě děi dàishàng zuì hòu de yǔróngfú.',
          translation: 'Tra rồi, nhiệt độ sẽ giảm xuống dưới âm hai mươi độ C, lần này dù thế nào mình cũng phải mang theo chiếc áo phao dày nhất.',
        },
        {
          speaker: 'Narrator',
          text: '问：男的为什么一定要带最厚的羽绒服？',
          pinyin: 'Wèn: Nán de wèishénme yídìng yào dài zuì hòu de yǔróngfú?',
          translation: 'Hỏi: Vì sao người nam nhất định phải mang áo phao dày nhất?',
        },
      ],
      questionAudio: '问：男的为什么一定要带最厚的羽绒服？',
      questionCn: '男的为什么一定要带最厚的羽绒服？',
      questionPinyin: 'Nán de wèishénme yídìng yào dài zuì hòu de yǔróngfú?',
      questionVn: 'Vì sao người nam nhất định phải mang áo phao dày nhất?',
      options: [
        { key: 'A', cn: '哈尔滨气温降到零下二十多度', pinyin: 'Hā’ěrbīn qìwēn jiàngdào língxià èrshí duō dù', vn: 'Nhiệt độ Cáp Nhĩ Tân xuống dưới âm 20 độ' },
        { key: 'B', cn: '公司要求统一穿羽绒服', pinyin: 'gōngsī yāoqiú tǒngyī chuān yǔróngfú', vn: 'Công ty yêu cầu mặc đồng phục áo phao' },
        { key: 'C', cn: '他打算把羽绒服送给朋友', pinyin: 'tā dǎsuàn bǎ yǔróngfú sònggěi péngyou', vn: 'Cậu ấy định tặng áo phao cho bạn' },
        { key: 'D', cn: '那件羽绒服是刚买的打折衣服', pinyin: 'nà jiàn yǔróngfú shì gāng mǎi de dǎzhé yīfu', vn: 'Chiếc áo phao đó mới mua giảm giá' },
      ],
      correctKey: 'A',
      explanationVn:
        'Người nam cho biết nhiệt độ Cáp Nhĩ Tân xuống dưới âm 20 độ C nên dù thế nào cũng phải mang áo dày nhất → đáp án A.',
    },
    {
      num: 2,
      id: 'hsk4-l10-listen-2',
      script: [
        {
          speaker: 'A',
          text: '寒假我想去旅游，广州和哈尔滨你更推荐哪儿？',
          pinyin: 'Hánjià wǒ xiǎng qù lǚyóu, Guǎngzhōu hé Hā’ěrbīn nǐ gèng tuījiàn nǎr?',
          translation: 'Kỳ nghỉ đông mình muốn đi du lịch, giữa Quảng Châu và Cáp Nhĩ Tân cậu gợi ý chỗ nào hơn?',
        },
        {
          speaker: 'B',
          text: '这得看你喜欢什么。广州冬天暖和，鲜花市场里有各种植物；而哈尔滨冰雪多，能看雪景、参加冰雪活动。',
          pinyin: 'Zhè děi kàn nǐ xǐhuan shénme. Guǎngzhōu dōngtiān nuǎnhuo, xiānhuā shìchǎng lǐ yǒu gèzhǒng zhíwù; ér Hā’ěrbīn bīngxuě duō, néng kàn xuějǐng, cānjiā bīngxuě huódòng.',
          translation: 'Còn tùy cậu thích gì. Quảng Châu mùa đông ấm áp, chợ hoa tươi có đủ loại cây hoa; còn Cáp Nhĩ Tân nhiều băng tuyết, ngắm tuyết và chơi lễ hội băng được.',
        },
        {
          speaker: 'Narrator',
          text: '问：根据对话，广州冬天有什么特点？',
          pinyin: 'Wèn: Gēnjù duìhuà, Guǎngzhōu dōngtiān yǒu shénme tèdiǎn?',
          translation: 'Hỏi: Theo đoạn hội thoại, mùa đông Quảng Châu có đặc điểm gì?',
        },
      ],
      questionAudio: '问：根据对话，广州冬天有什么特点？',
      questionCn: '根据对话，广州冬天有什么特点？',
      questionPinyin: 'Gēnjù duìhuà, Guǎngzhōu dōngtiān yǒu shénme tèdiǎn?',
      questionVn: 'Theo đoạn hội thoại, mùa đông Quảng Châu có đặc điểm gì?',
      options: [
        { key: 'A', cn: '经常下大雪', pinyin: 'jīngcháng xià dàxuě', vn: 'Thường xuyên có tuyết rơi lớn' },
        { key: 'B', cn: '天气暖和，鲜花和植物多', pinyin: 'tiānqì nuǎnhuo, xiānhuā hé zhíwù duō', vn: 'Thời tiết ấm áp, nhiều hoa tươi và cây cối' },
        { key: 'C', cn: '气温低于零下十度', pinyin: 'qìwēn dīyú língxià shí dù', vn: 'Nhiệt độ thấp hơn âm 10 độ' },
        { key: 'D', cn: '冬天要持续五六个月', pinyin: 'dōngtiān yào chíxù wǔ liù gè yuè', vn: 'Mùa đông kéo dài 5–6 tháng' },
      ],
      correctKey: 'B',
      explanationVn:
        'Người B mô tả “广州冬天暖和，鲜花市场里有各种植物” → đáp án B.',
    },
    {
      num: 3,
      id: 'hsk4-l10-listen-3',
      script: [
        {
          speaker: 'A',
          text: '你第一次去广州出差，跟当地人交流顺利吗？',
          pinyin: 'Nǐ dì-yī cì qù Guǎngzhōu chūchāi, gēn dāngdìrén jiāoliú shùnlì ma?',
          translation: 'Lần đầu cậu đi Quảng Châu công tác, giao tiếp với người bản địa có suôn sẻ không?',
        },
        {
          speaker: 'B',
          text: '开始他们说方言的时候我差点儿听不懂，好在大家都会说普通话，后来一点儿误会都没有。',
          pinyin: 'Kāishǐ tāmen shuō fāngyán de shíhou wǒ chàdiǎnr tīngbudǒng, hǎozài dàjiā dōu huì shuō pǔtōnghuà, hòulái yìdiǎnr wùhuì dōu méiyǒu.',
          translation: 'Lúc đầu khi họ nói tiếng địa phương mình suýt không hiểu, may mà mọi người đều nói được tiếng phổ thông nên sau đó chẳng có chút hiểu lầm nào.',
        },
        {
          speaker: 'Narrator',
          text: '问：后来他们是怎么顺利交流的？',
          pinyin: 'Wèn: Hòulái tāmen shì zěnme shùnlì jiāoliú de?',
          translation: 'Hỏi: Sau đó họ đã giao tiếp suôn sẻ bằng cách nào?',
        },
      ],
      questionAudio: '问：后来他们是怎么顺利交流的？',
      questionCn: '后来他们是怎么顺利交流的？',
      questionPinyin: 'Hòulái tāmen shì zěnme shùnlì jiāoliú de?',
      questionVn: 'Sau đó họ đã giao tiếp suôn sẻ bằng cách nào?',
      options: [
        { key: 'A', cn: '请了一位翻译帮忙', pinyin: 'qǐng le yí wèi fānyì bāngmáng', vn: 'Thuê một phiên dịch viên giúp đỡ' },
        { key: 'B', cn: '用写字的方法沟通', pinyin: 'yòng xiězì de fāngfǎ gōutōng', vn: 'Giao tiếp bằng cách viết chữ' },
        { key: 'C', cn: '大家都使用普通话交流', pinyin: 'dàjiā dōu shǐyòng pǔtōnghuà jiāoliú', vn: 'Mọi người đều dùng tiếng phổ thông' },
        { key: 'D', cn: '他提前学好了广州方言', pinyin: 'tā tíqián xuéhǎo le Guǎngzhōu fāngyán', vn: 'Cậu ấy đã học giỏi tiếng Quảng Đông trước đó' },
      ],
      correctKey: 'C',
      explanationVn:
        'Người B nói rõ “好在大家都会说普通话，后来一点儿误会都没有” → đáp án C.',
    },
    {
      num: 4,
      id: 'hsk4-l10-listen-4',
      script: [
        {
          speaker: 'A',
          text: '今年的“世界环境日”，咱们学校又举办什么活动了？',
          pinyin: 'Jīnnián de “Shìjiè Huánjìngrì”, zánmen xuéxiào yòu jǔbàn shénme huódòng le?',
          translation: 'Ngày Môi trường Thế giới năm nay trường mình lại tổ chức hoạt động gì thế?',
        },
        {
          speaker: 'B',
          text: '校学生会再次开展了“绿色生活”活动，鼓励同学们绿色出行、拒绝浪费，还要坚持做好垃圾分类。',
          pinyin: 'Xiào xuéshēnghuì zàicì kāizhǎn le “Lǜsè Shēnghuó” huódòng, gǔlì tóngxuémen lǜsè chūxíng, jùjué làngfèi, hái yào jiānchí zuòhǎo lājī fēnlèi.',
          translation: 'Hội Sinh viên trường một lần nữa triển khai hoạt động “Sống xanh”, khuyến khích sinh viên di chuyển xanh, không lãng phí và kiên trì phân loại rác.',
        },
        {
          speaker: 'Narrator',
          text: '问：校学生会这次开展的活动主要提倡什么？',
          pinyin: 'Wèn: Xiào xuéshēnghuì zhècì kāizhǎn de huódòng zhǔyào tíchàng shénme?',
          translation: 'Hỏi: Hoạt động lần này của Hội Sinh viên chủ yếu kêu gọi điều gì?',
        },
      ],
      questionAudio: '问：校学生会这次开展的活动主要提倡什么？',
      questionCn: '校学生会这次开展的活动主要提倡什么？',
      questionPinyin: 'Xiào xuéshēnghuì zhècì kāizhǎn de huódòng zhǔyào tíchàng shénme?',
      questionVn: 'Hoạt động lần này của Hội Sinh viên chủ yếu kêu gọi điều gì?',
      options: [
        { key: 'A', cn: '每天坚持体育锻炼', pinyin: 'měitiān jiānchí tǐyù duànliàn', vn: 'Kiên trì tập thể dục mỗi ngày' },
        { key: 'B', cn: '寒假结伴外出旅游', pinyin: 'hánjià jiébàn wàichū lǚyóu', vn: 'Rủ nhau đi du lịch kỳ nghỉ đông' },
        { key: 'C', cn: '参加校园方言比赛', pinyin: 'cānjiā xiàoyuán fāngyán bǐsài', vn: 'Tham gia cuộc thi phương ngữ ở trường' },
        { key: 'D', cn: '养成绿色环保的日常习惯', pinyin: 'yǎngchéng lǜsè huánbǎo de rìcháng xíguàn', vn: 'Rèn thói quen sống xanh bảo vệ môi trường hằng ngày' },
      ],
      correctKey: 'D',
      explanationVn:
        'Hoạt động “绿色生活” kêu gọi di chuyển xanh, từ chối lãng phí và phân loại rác → thói quen sống xanh bảo vệ môi trường → đáp án D.',
    },
    {
      num: 5,
      id: 'hsk4-l10-listen-5',
      script: [
        {
          speaker: 'A',
          text: '咱们就在学校附近吃饭，才一公里路，打车去吧？',
          pinyin: 'Zánmen jiù zài xuéxiào fùjìn chīfàn, cái yì gōnglǐ lù, dǎchē qù ba?',
          translation: 'Bọn mình ăn ngay gần trường, có một cây số thôi, gọi taxi đi nhé?',
        },
        {
          speaker: 'B',
          text: '这么短的距离，走路或者骑自行车既环保又省钱。对了，一会儿点菜也别点太多，咱们要做到“光盘”！',
          pinyin: 'Zhème duǎn de jùlí, zǒulù huòzhě qí zìxíngchē jì huánbǎo yòu shěngqián. Duìle, yíhuìr diǎncài yě bié diǎn tài duō, zánmen yào zuòdào “guāngpán”!',
          translation: 'Quãng đường ngắn thế này, đi bộ hoặc đạp xe vừa bảo vệ môi trường vừa tiết kiệm. À lát gọi món cũng đừng gọi nhiều quá, tụi mình phải ăn sạch đĩa đấy!',
        },
        {
          speaker: 'Narrator',
          text: '问：女的建议怎么去饭馆？',
          pinyin: 'Wèn: Nǚ de jiànyì zěnme qù fànguǎn?',
          translation: 'Hỏi: Người nữ gợi ý đi đến quán ăn bằng cách nào?',
        },
      ],
      questionAudio: '问：女的建议怎么去饭馆？',
      questionCn: '女的建议怎么去饭馆？',
      questionPinyin: 'Nǚ de jiànyì zěnme qù fànguǎn?',
      questionVn: 'Người nữ gợi ý đi đến quán ăn bằng cách nào?',
      options: [
        { key: 'A', cn: '坐地铁去', pinyin: 'zuò dìtiě qù', vn: 'Đi tàu điện ngầm' },
        { key: 'B', cn: '走路或骑自行车去', pinyin: 'zǒulù huò qí zìxíngchē qù', vn: 'Đi bộ hoặc đi xe đạp' },
        { key: 'C', cn: '打出租车去', pinyin: 'dǎ chūzūchē qù', vn: 'Bắt taxi đi' },
        { key: 'D', cn: '坐公交车去', pinyin: 'zuò gōngjiāochē qù', vn: 'Đi xe buýt' },
      ],
      correctKey: 'B',
      explanationVn:
        'Người nữ khuyên quãng đường ngắn nên “走路或者骑自行车既环保又省钱” → đáp án B.',
    },
  ],
  reading: [
    {
      num: 1,
      id: 'hsk4-l10-read-1',
      before: '【选词填空 1/4】中国幅员辽阔，南方和北方不仅',
      after: '差别很大，人们的饮食和生活习惯也各具特色。',
      pinyin: 'Zhōngguó fúyuán liáokuò, nánfāng hé běifāng bùjǐn qìhòu chābié hěn dà, rénmen de yǐnshí hé shēnghuó xíguàn yě gè jù tèsè.',
      vn: 'Trung Quốc đất rộng người đông, miền Nam và miền Bắc không chỉ có sự khác biệt lớn về khí hậu mà ẩm thực và thói quen sinh hoạt cũng mang nét đặc trưng riêng.',
      options: [
        { key: 'A', cn: '浪费', pinyin: 'làngfèi', vn: 'lãng phí' },
        { key: 'B', cn: '绿色', pinyin: 'lǜsè', vn: 'xanh, thân thiện môi trường' },
        { key: 'C', cn: '气候', pinyin: 'qìhòu', vn: 'khí hậu' },
        { key: 'D', cn: '分类', pinyin: 'fēnlèi', vn: 'phân loại' },
      ],
      correctKey: 'C',
      explanationVn: '“南方和北方气候差别很大” (khí hậu Nam–Bắc khác biệt rất lớn) là cụm chuẩn của Bài 10 → đáp án C.',
    },
    {
      num: 2,
      id: 'hsk4-l10-read-2',
      before: '【选词填空 2/4】无论生活在哪个城市，保护环境、坚持',
      after: '出行都是我们共同的责任。',
      pinyin: 'Wúlùn shēnghuó zài nǎge chéngshì, bǎohù huánjìng, jiānchí lǜsè chūxíng dōu shì wǒmen gòngtóng de zérèn.',
      vn: 'Dù sống ở thành phố nào, bảo vệ môi trường và kiên trì di chuyển xanh đều là trách nhiệm chung của chúng ta.',
      options: [
        { key: 'A', cn: '浪费', pinyin: 'làngfèi', vn: 'lãng phí' },
        { key: 'B', cn: '绿色', pinyin: 'lǜsè', vn: 'xanh, thân thiện môi trường' },
        { key: 'C', cn: '气候', pinyin: 'qìhòu', vn: 'khí hậu' },
        { key: 'D', cn: '分类', pinyin: 'fēnlèi', vn: 'phân loại' },
      ],
      correctKey: 'B',
      explanationVn: 'Cụm cố định trong Bài khóa 4 là “绿色出行” (di chuyển xanh) → đáp án B.',
    },
    {
      num: 3,
      id: 'hsk4-l10-read-3',
      before: '【选词填空 3/4】在日常生活中，我们要坚持“光盘行动”，拒绝',
      after: '粮食和水电资源。',
      pinyin: 'Zài rìcháng shēnghuó zhōng, wǒmen yào jiānchí “guāngpán xíngdòng”, jùjué làngfèi liángshi hé shuǐdiàn zīyuán.',
      vn: 'Trong đời sống hằng ngày, chúng ta cần kiên trì chiến dịch “Sạch đĩa”, từ chối lãng phí lương thực và tài nguyên điện nước.',
      options: [
        { key: 'A', cn: '浪费', pinyin: 'làngfèi', vn: 'lãng phí' },
        { key: 'B', cn: '绿色', pinyin: 'lǜsè', vn: 'xanh' },
        { key: 'C', cn: '气候', pinyin: 'qìhòu', vn: 'khí hậu' },
        { key: 'D', cn: '分类', pinyin: 'fēnlèi', vn: 'phân loại' },
      ],
      correctKey: 'A',
      explanationVn: '“拒绝浪费” (nói không với lãng phí) khớp trực tiếp với tân ngữ “粮食和水电资源” → đáp án A.',
    },
    {
      num: 4,
      id: 'hsk4-l10-read-4',
      before: '【选词填空 4/4】同时，认真学习环保知识、做好垃圾',
      after: '，才能让我们的家园更加美丽。',
      pinyin: 'Tóngshí, rènzhēn xuéxí huánbǎo zhīshi, zuòhǎo lājī fēnlèi, cái néng ràng wǒmen de jiāyuán gèngjiā měilì.',
      vn: 'Đồng thời nghiêm túc học kiến thức môi trường, làm tốt việc phân loại rác thải mới giúp ngôi nhà chung thêm tươi đẹp.',
      options: [
        { key: 'A', cn: '浪费', pinyin: 'làngfèi', vn: 'lãng phí' },
        { key: 'B', cn: '绿色', pinyin: 'lǜsè', vn: 'xanh' },
        { key: 'C', cn: '气候', pinyin: 'qìhòu', vn: 'khí hậu' },
        { key: 'D', cn: '分类', pinyin: 'fēnlèi', vn: 'phân loại' },
      ],
      correctKey: 'D',
      explanationVn: '“做好垃圾分类” (làm tốt việc phân loại rác) là cụm cố định trong Bài khóa 4 → đáp án D.',
    },
    {
      num: 5,
      id: 'hsk4-l10-read-5',
      before: '【语法综合】别怕冬天去北方会冻着，我行李箱里',
      after: '厚毛衣和围巾，借给你穿！',
      pinyin: 'Bié pà dōngtiān qù běifāng huì dòngzhe, wǒ xínglixiāng lǐ yǒudeshì hòu máoyī hé wéijīn, jiègěi nǐ chuān!',
      vn: 'Đừng sợ mùa đông đi miền Bắc bị lạnh cóng, trong vali mình có đầy áo len dày và khăn quàng, cho cậu mượn mặc!',
      options: [
        { key: 'A', cn: '有的是', pinyin: 'yǒudeshì', vn: 'có đầy, không thiếu' },
        { key: 'B', cn: '低于', pinyin: 'dīyú', vn: 'thấp hơn' },
        { key: 'C', cn: '受不了', pinyin: 'shòubuliǎo', vn: 'không chịu nổi' },
        { key: 'D', cn: '再次', pinyin: 'zàicì', vn: 'một lần nữa' },
      ],
      correctKey: 'A',
      explanationVn: 'Cụm cố định “有的是 + Danh từ” diễn tả có rất nhiều, dư sức có → đáp án A.',
    },
  ],
  writing: [
    {
      num: 1,
      id: 'hsk4-l10-write-1',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với tính từ “暖和”',
      instructionVn: 'Dùng từ “暖和” (ấm áp) kết hợp liên từ “而” so sánh thời tiết mùa đông của hai nơi.',
      keywordCn: '暖和',
      sampleCn: '广州的冬天很暖和，而哈尔滨的冬天常常低于零下二十摄氏度。',
      samplePinyin: 'Guǎngzhōu de dōngtiān hěn nuǎnhuo, ér Hā’ěrbīn de dōngtiān chángcháng dīyú língxià èrshí shèshìdù.',
      sampleVn: 'Mùa đông ở Quảng Châu rất ấm áp, còn mùa đông ở Cáp Nhĩ Tân thường thấp hơn âm hai mươi độ C.',
    },
    {
      num: 2,
      id: 'hsk4-l10-write-2',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với động từ “浪费”',
      instructionVn: 'Dùng từ “浪费” (lãng phí) đặt một câu kêu gọi tiết kiệm tài nguyên hoặc lương thực.',
      keywordCn: '浪费',
      sampleCn: '在食堂吃饭时要按需要点菜，拒绝浪费，争取餐餐都“光盘”。',
      samplePinyin: 'Zài shítáng chīfàn shí yào àn xūyào diǎncài, jùjué làngfèi, zhēngqǔ cāncān dōu “guāngpán”.',
      sampleVn: 'Khi ăn ở căng-tin cần gọi món vừa đủ, nói không với lãng phí, phấn đấu bữa nào cũng sạch đĩa.',
    },
    {
      num: 3,
      id: 'hsk4-l10-write-3',
      promptKind: 'sentence',
      titleVn: 'Đặt câu với động từ “后悔”',
      instructionVn: 'Dùng từ “后悔” (hối hận) kết hợp “说什么/怎么着也得” để đặt một câu hoàn chỉnh.',
      keywordCn: '后悔',
      sampleCn: '上次去北方出差没查天气把我冻坏了，我特别后悔，这次说什么也得穿厚一点儿。',
      samplePinyin: 'Shàngcì qù běifāng chūchāi méi chá tiānqì bǎ wǒ dònghuài le, wǒ tèbié hòuhuǐ, zhècì shuō shénme yě děi chuān hòu yìdiǎnr.',
      sampleVn: 'Lần trước đi miền Bắc công tác không xem thời tiết làm tôi lạnh cóng nên rất hối hận, lần này dù thế nào cũng phải mặc dày hơn.',
    },
    {
      num: 4,
      id: 'hsk4-l10-write-4',
      promptKind: 'paragraph',
      titleVn: 'Viết đoạn văn ngắn (~120 chữ Hán)',
      instructionVn:
        'Trình bày tầm quan trọng của việc bảo vệ môi trường và đề xuất những biện pháp “Sống xanh” thiết thực trong đời sống hằng ngày.',
      keywordCn: '保护环境 / 绿色生活 / 节约资源',
      targetChars: 120,
      sampleCn:
        '地球是我们共同的家园，保护环境不仅关系到自然气候的变化，也直接影响着每一个人的健康和未来。因此，我们必须从小事做起，让绿色生活成为日常习惯。首先，外出时可以根据距离选择绿色出行方式：距离近就走路或骑自行车，距离远则尽量乘坐公交车或地铁。其次，要拒绝浪费、节约资源，坚持一水多用、人走灯关，吃饭时做到餐餐“光盘”。此外，还要积极学习环保知识，认真做好垃圾分类。绿色一小步，环保一大步，只要人人行动起来，我们的世界一定会更美好！',
      samplePinyin:
        'Dìqiú shì wǒmen gòngtóng de jiāyuán, bǎohù huánjìng bùjǐn guānxì dào zìrán qìhòu de biànhuà, yě zhíjiē yǐngxiǎngzhe měi yígè rén de jiànkāng hé wèilái. Yīncǐ, wǒmen bìxū cóng xiǎoshì zuòqǐ, ràng lǜsè shēnghuó chéngwéi rìcháng xíguàn. Shǒuxiān, wàichū shí kěyǐ gēnjù jùlí xuǎnzé lǜsè chūxíng fāngshì: jùlí jìn jiù zǒulù huò qí zìxíngchē, jùlí yuǎn zé jǐnliàng chéngzuò gōngjiāochē huò dìtiě. Qícì, yào jùjué làngfèi, jiéyuē zīyuán, jiānchí yì shuǐ duō yòng, rén zǒu dēng guān, chīfàn shí zuòdào cāncān “guāngpán”. Cǐwài, hái yào jījí xuéxí huánbǎo zhīshi, rènzhēn zuòhǎo lājī fēnlèi. Lǜsè yì xiǎo bù, huánbǎo yí dà bù, zhǐyào rénrén xíngdòng qǐlái, wǒmen de shìjiè yídìng huì gèng měihǎo!',
      sampleVn:
        'Trái Đất là ngôi nhà chung của chúng ta, bảo vệ môi trường không chỉ liên quan đến biến đổi khí hậu tự nhiên mà còn ảnh hưởng trực tiếp tới sức khỏe và tương lai của mỗi người. Vì vậy, chúng ta phải bắt đầu từ việc nhỏ để sống xanh trở thành thói quen hằng ngày. Trước hết, khi ra ngoài có thể chọn phương tiện xanh theo khoảng cách: gần thì đi bộ hoặc đạp xe, xa thì ưu tiên xe buýt hoặc tàu điện ngầm. Tiếp theo, cần từ chối lãng phí, tiết kiệm tài nguyên bằng cách tái sử dụng nước, ra khỏi phòng tắt đèn và ăn sạch đĩa. Ngoài ra, cần tích cực học kiến thức môi trường và phân loại rác nghiêm túc. Một bước nhỏ sống xanh, một bước lớn bảo vệ môi trường — chỉ cần mọi người cùng hành động, thế giới của chúng ta nhất định sẽ tốt đẹp hơn!',
      checklistVn: [
        'Nêu rõ ý nghĩa, tầm quan trọng của việc bảo vệ môi trường.',
        'Đưa ra ít nhất 3 biện pháp cụ thể: 绿色出行, 拒绝浪费/节约资源, 垃圾分类.',
        'Sử dụng linh hoạt từ nối và từ mới Bài 10 (如：此外、气候、环保、日常、光盘).',
      ],
    },
  ],
};

export const HSK4_WORKBOOK_HOMEWORK_MAP: Record<number, Hsk4WorkbookHomework> = {
  1: HSK4_HOMEWORK_1,
  2: HSK4_HOMEWORK_2,
  9: HSK4_HOMEWORK_9,
  10: HSK4_HOMEWORK_10,
};

