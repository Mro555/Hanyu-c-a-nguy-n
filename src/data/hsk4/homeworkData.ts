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

export const HSK4_WORKBOOK_HOMEWORK_MAP: Record<number, Hsk4WorkbookHomework> = {
  1: HSK4_HOMEWORK_1,
  2: HSK4_HOMEWORK_2,
};
