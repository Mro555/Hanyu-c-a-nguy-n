import { RoleplayScenario } from '../../types/roleplayGame';

/**
 * Đợt 4/6 — Kho truyện HSK 4 Thượng (Bài 1–10), Nâng cấp 8 nhân vật gốc (8 kịch bản hoàn chỉnh).
 * Bám sát bài khóa, từ vựng và cấu trúc ngữ pháp HSK 4 (3.0) Tập Thượng.
 */
export const HSK4_PART1_SCENARIOS: RoleplayScenario[] = [
  // ===========================================================================
  // KỊCH BẢN 1 — HSK 4 Thượng · Bài 1 (Em gái × Ở trường)
  // ===========================================================================
  {
    id: 'hsk4_b1_em_gai_o_truong',
    titleVi: 'Hỏi thăm em gái chuyện học & chọn ngành',
    titleZh: '在学校和妹妹聊专业和留学',
    level: 'HSK4',
    difficulty: 'easy',
    lessonRef: 'HSK 4 Thượng · Bài 1 (我们来中国学习了)',
    targetVocab: [
      { hanzi: '专业', pinyin: 'zhuānyè', meaningVi: 'chuyên ngành' },
      { hanzi: '选择', pinyin: 'xuǎnzé', meaningVi: 'lựa chọn' },
      { hanzi: '热情', pinyin: 'rèqíng', meaningVi: 'nhiệt huyết' },
      { hanzi: '适应', pinyin: 'shìyìng', meaningVi: 'thích nghi' },
      { hanzi: '交流', pinyin: 'jiāoliú', meaningVi: 'giao lưu' },
    ],
    npcId: 'em_gai',
    locationId: 'o_truong',
    unlockExpCost: 0,
    rewardExp: 45,
    introVi:
      'Tan học ở sân trường, em gái băn khoăn chuyện chọn chuyên ngành giáo dục và ước mơ đi du học Trung Quốc. Hãy dùng kiến thức HSK 4 Bài 1 để động viên và định hướng cho em nhé!',
    turns: [
      {
        id: 'hsk4-b1-t1',
        npcLineZh:
          '哥，我下学期要选专业了，我对教育特别有热情，但又怕自己选错，怎么办呀？',
        npcLinePinyin:
          'Gē, wǒ xià xuéqī yào xuǎn zhuānyè le, wǒ duì jiàoyù tèbié yǒu rèqíng, dàn yòu pà zìjǐ xuǎncuò, zěnme bàn ya?',
        npcLineVi:
          'Anh ơi, học kỳ sau em phải chọn chuyên ngành rồi, em rất có nhiệt huyết với ngành giáo dục nhưng lại sợ chọn sai, làm sao bây giờ ạ?',
        contextHintVi:
          'Dùng cấu trúc “既然……就……” và từ “热情、选择、专业” để ủng hộ niềm đam mê của em gái.',
        choices: [
          {
            id: 'hsk4-b1-t1-c1',
            textZh:
              '既然你对教育有热情，就大胆选择自己喜欢的专业，哥哥支持你！',
            pinyin:
              'Jìrán nǐ duì jiàoyù yǒu rèqíng, jiù dàdǎn xuǎnzé zìjǐ xǐhuan de zhuānyè, gēge zhīchí nǐ!',
            meaningVi:
              'Một khi em đã có nhiệt huyết với giáo dục thì cứ mạnh dạn chọn chuyên ngành mình thích, anh ủng hộ em!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '听哥这么说我心里踏实多了！有你支持，我更有信心选教育专业啦！',
            npcReplyPinyin:
              'Tīng gē zhème shuō wǒ xīnlǐ tāshi duō le! Yǒu nǐ zhīchí, wǒ gèng yǒu xìnxīn xuǎn jiàoyù zhuānyè la!',
            npcReplyVi:
              'Nghe anh nói vậy em thấy yên tâm hẳn! Có anh ủng hộ, em càng tự tin chọn ngành giáo dục hơn rồi!',
            feedbackVi:
              'Tuyệt vời! Bạn vận dụng mượt mà cặp liên từ HSK 4 “既然……就……” cùng các từ khóa “热情、选择、专业” và động viên đúng tâm lý em gái.',
          },
          {
            id: 'hsk4-b1-t1-c2',
            textZh: '选什么专业都一样，反正毕业以后也找不到工作。',
            pinyin:
              'Xuǎn shénme zhuānyè dōu yíyàng, fǎnzhèng bìyè yǐhòu yě zhǎobudào gōngzuò.',
            meaningVi:
              'Chọn chuyên ngành nào chẳng như nhau, đằng nào tốt nghiệp xong cũng không tìm được việc đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哥你怎么这么打击人呀！我认真跟你商量，你却泼我冷水！',
            npcReplyPinyin:
              'Gē nǐ zěnme zhème dǎjī rén ya! Wǒ rènzhēn gēn nǐ shāngliang, nǐ què pō wǒ lěngshuǐ!',
            npcReplyVi:
              'Sao anh lại làm em nản lòng thế! Em nghiêm túc bàn bạc với anh mà anh lại dội gáo nước lạnh!',
            feedbackVi:
              'Câu nói quá tiêu cực làm em gái mất tinh thần khi đang cần lời khuyên.',
          },
          {
            id: 'hsk4-b1-t1-c3',
            textZh: '教育专业就是每天在操场上卖菜吗？',
            pinyin: 'Jiàoyù zhuānyè jiùshì měitiān zài cāochǎng shàng màicài ma?',
            meaningVi:
              'Chuyên ngành giáo dục có phải là ngày nào cũng ra sân vận động bán rau không?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '啊？你在开什么玩笑呀哥，教育专业是培养老师的，跟卖菜有什么关系？',
            npcReplyPinyin:
              'A? Nǐ zài kāi shénme wánxiào ya gē, jiàoyù zhuānyè shì péiyǎng lǎoshī de, gēn màicài yǒu shénme guānxi?',
            npcReplyVi:
              'Hả? Anh đùa kiểu gì thế, ngành giáo dục là đào tạo giáo viên, liên quan gì đến bán rau đâu?',
            feedbackVi:
              'Câu hỏi vô nghĩa, lạc hoàn toàn khỏi chủ đề chọn ngành học.',
          },
        ],
      },
      {
        id: 'hsk4-b1-t2',
        npcLineZh:
          '那我以后想去中国留学一年，你觉得我能适应那边的学习和生活吗？',
        npcLinePinyin:
          'Nà wǒ yǐhòu xiǎng qù Zhōngguó liúxué yì nián, nǐ juéde wǒ néng shìyìng nàbiān de xuéxí hé shēnghuó ma?',
        npcLineVi:
          'Vậy sau này em muốn sang Trung Quốc du học một năm, anh thấy em có thể thích nghi với việc học và cuộc sống bên đó không?',
        contextHintVi:
          'Đưa ra lời khuyên khách quan, khích lệ em chủ động giao lưu (“交流”) để sớm thích nghi (“适应”).',
        choices: [
          {
            id: 'hsk4-b1-t2-c1',
            textZh:
              '刚开始可能会有点儿不习惯，但只要多跟当地同学交流，很快就能适应的。',
            pinyin:
              'Gāng kāishǐ kěnéng huì yǒudiǎnr bù xíguàn, dàn zhǐyào duō gēn dāngdì tóngxué jiāoliú, hěn kuài jiù néng shìyìng de.',
            meaningVi:
              'Lúc mới đầu có thể hơi chưa quen, nhưng chỉ cần giao lưu nhiều với bạn học bản địa thì sẽ nhanh chóng thích nghi thôi.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '嗯嗯！我也喜欢交朋友，到时候一定多跟中国同学交流，顺便把口语练得更地道！',
            npcReplyPinyin:
              'Ǹg ng! Wǒ yě xǐhuan jiāo péngyou, dào shíhou yídìng duō gēn Zhōngguó tóngxué jiāoliú, shùnbiàn bǎ kǒuyǔ liàn de gèng dìdao!',
            npcReplyVi:
              'Dạ vâng! Em cũng thích kết bạn lắm, đến lúc đó nhất định sẽ giao lưu nhiều với bạn học Trung Quốc để luyện khẩu ngữ chuẩn hơn!',
            feedbackVi:
              'Rất khách quan và thực tế! Bạn dùng chuẩn cặp từ trọng tâm “交流” (giao lưu) và “适应” (thích nghi) cùng cấu trúc “只要……就……”.',
          },
          {
            id: 'hsk4-b1-t2-c2',
            textZh: '你连中文都说不好，出国肯定适应不了。',
            pinyin:
              'Nǐ lián Zhōngwén dōu shuō bu hǎo, chūguó kěndìng shìyìng bu liǎo.',
            meaningVi:
              'Em ngay cả tiếng Trung còn nói chưa tốt, ra nước ngoài chắc chắn không thích nghi nổi đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哼，我现在才刚开始努力呢，你怎么还没去就看扁我呀！',
            npcReplyPinyin:
              'Hēng, wǒ xiànzài cái gāng kāishǐ nǔlì ne, nǐ zěnme hái méi qù jiù kànbiǎn wǒ ya!',
            npcReplyVi:
              'Hứ, em mới bắt đầu cố gắng thôi mà, sao anh chưa gì đã xem thường em thế!',
            feedbackVi:
              'Chê bai thẳng thừng khiến em gái tự ti và giận dỗi.',
          },
          {
            id: 'hsk4-b1-t2-c3',
            textZh: '去中国留学不需要带行李，只需要带一双筷子。',
            pinyin:
              'Qù Zhōngguó liúxué bù xūyào dài xíngli, zhǐ xūyào dài yì shuāng kuàizi.',
            meaningVi:
              'Đi Trung Quốc du học không cần mang hành lý, chỉ cần mang một đôi đũa thôi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哥你别瞎出主意了，留学一年怎么可能只带一双筷子嘛！',
            npcReplyPinyin:
              'Gē nǐ bié xiā chū zhǔyi le, liúxué yì nián zěnme kěnéng zhǐ dài yì shuāng kuàizi ma!',
            npcReplyVi:
              'Anh đừng tư vấn linh tinh nữa, đi du học cả năm sao có thể chỉ mang một đôi đũa được!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi câu hỏi về khả năng thích nghi khi đi du học.',
          },
        ],
      },
      {
        id: 'hsk4-b1-t3',
        npcLineZh:
          '好！那从今天开始，我每天都要多练口语，争取早点儿达到HSK四级水平！',
        npcLinePinyin:
          'Hǎo! Nà cóng jīntiān kāishǐ, wǒ měitiān dōu yào duō liàn kǒuyǔ, zhēngqǔ zǎodiǎnr dádào HSK sìjí shuǐpíng!',
        npcLineVi:
          'Được! Vậy từ hôm nay em sẽ luyện nói mỗi ngày, phấn đấu sớm đạt trình độ HSK 4!',
        contextHintVi:
          'Khích lệ tinh thần quyết tâm của em gái và đề nghị hai anh em cùng học tiến bộ.',
        choices: [
          {
            id: 'hsk4-b1-t3-c1',
            textZh: '太棒了！有不懂的语法和生词随时来问我，咱们兄妹俩一起进步！',
            pinyin:
              'Tài bàng le! Yǒu bù dǒng de yǔfǎ hé shēngcí suíshí lái wèn wǒ, zánmen xiōngmèi liǎ yìqǐ jìnbù!',
            meaningVi:
              'Tuyệt quá! Có ngữ pháp hay từ mới nào chưa hiểu cứ hỏi anh bất cứ lúc nào, hai anh em mình cùng tiến bộ nhé!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '一言为定！那今晚晚饭后你先陪我练习十分钟中文对话吧，谢谢哥！',
            npcReplyPinyin:
              'Yìyán-wéidìng! Nà jīnwǎn wǎnfàn hòu nǐ xiān péi wǒ liànxí shí fēnzhōng Zhōngwén duìhuà ba, xièxie gē!',
            npcReplyVi:
              'Chốt vậy nhé! Vậy tối nay ăn cơm xong anh luyện hội thoại tiếng Trung với em 10 phút trước nha, cảm ơn anh!',
            feedbackVi:
              'Ấm áp, gắn kết và khích lệ rất tự nhiên! Hoàn thành xuất sắc cuộc trò chuyện HSK 4 Bài 1.',
          },
          {
            id: 'hsk4-b1-t3-c2',
            textZh: '别来问我，我自己忙着呢，没空管你。',
            pinyin: 'Bié lái wèn wǒ, wǒ zìjǐ mángzhe ne, méi kòng guǎn nǐ.',
            meaningVi:
              'Đừng tới hỏi anh, anh cũng đang bận lắm, không có thời gian lo cho em đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哼，小气鬼！不问就不问，我自己找同学练习去！',
            npcReplyPinyin:
              'Hēng, xiǎoqìguǐ! Bú wèn jiù bú wèn, wǒ zìjǐ zhǎo tóngxué liànxí qù!',
            npcReplyVi:
              'Hứ, đồ keo kiệt! Không hỏi thì thôi, em tự đi tìm bạn học luyện cùng!',
            feedbackVi:
              'Cách từ chối quá lạnh lùng, thiếu sự quan tâm giữa hai anh em.',
          },
          {
            id: 'hsk4-b1-t3-c3',
            textZh: 'HSK四级是一道很好吃的菜。',
            pinyin: 'HSK sìjí shì yí dào hěn hǎochī de cài.',
            meaningVi: 'HSK 4 là một món ăn rất ngon.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              'HSK四级是汉语水平考试啦，怎么变成菜了？哥你是不是饿晕了？',
            npcReplyPinyin:
              'HSK sìjí shì Hànyǔ Shuǐpíng Kǎoshì la, zěnme biànchéng cài le? Gē nǐ shì bu shì è yūn le?',
            npcReplyVi:
              'HSK 4 là kỳ thi năng lực Hán ngữ mà, sao lại biến thành món ăn rồi? Anh đói đến hoa mắt rồi à?',
            feedbackVi:
              'Câu nói vô nghĩa, hoàn toàn không khớp ngữ cảnh học tập.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 2 — HSK 4 Thượng · Bài 2 (Anh trai × Ở nhà)
  // ===========================================================================
  {
    id: 'hsk4_b2_anh_o_nha',
    titleVi: 'Hỏi kinh nghiệm anh trai thuê nhà phù hợp',
    titleZh: '在家向哥哥请教租房经验',
    level: 'HSK4',
    difficulty: 'easy',
    lessonRef: 'HSK 4 Thượng · Bài 2 (租到了合适的房子)',
    targetVocab: [
      { hanzi: '租', pinyin: 'zū', meaningVi: 'thuê' },
      { hanzi: '合适', pinyin: 'héshì', meaningVi: 'phù hợp' },
      { hanzi: '交通', pinyin: 'jiāotōng', meaningVi: 'giao thông' },
      { hanzi: '房租', pinyin: 'fángzū', meaningVi: 'tiền thuê nhà' },
      { hanzi: '合同', pinyin: 'hétong', meaningVi: 'hợp đồng' },
      { hanzi: '条件', pinyin: 'tiáojiàn', meaningVi: 'điều kiện' },
    ],
    npcId: 'anh',
    locationId: 'o_nha',
    unlockExpCost: 0,
    rewardExp: 45,
    introVi:
      'Bạn đang chuẩn bị thuê căn hộ gần công ty cho tiện đi làm. Hãy trao đổi với anh trai ở nhà về giao thông, tiền thuê, hợp đồng và nhờ anh chia sẻ kinh nghiệm thực tế nhé!',
    turns: [
      {
        id: 'hsk4-b2-t1',
        npcLineZh: '听说你打算在公司附近租房子？找到合适的了吗？',
        npcLinePinyin:
          'Tīngshuō nǐ dǎsuàn zài gōngsī fùjìn zū fángzi? Zhǎodào héshì de le ma?',
        npcLineVi:
          'Nghe nói em định thuê nhà gần công ty à? Đã tìm được căn nào phù hợp chưa?',
        contextHintVi:
          'Mô tả căn nhà vừa ưng ý bằng các từ trọng tâm Bài 2: “交通” (giao thông), “房租” (tiền thuê), “合适” (phù hợp).',
        choices: [
          {
            id: 'hsk4-b2-t1-c1',
            textZh:
              '刚看中了一套，交通很方便，离地铁站只有五分钟，房租也挺合适的。',
            pinyin:
              'Gāng kànzhòng le yí tào, jiāotōng hěn fāngbiàn, lí dìtiězhàn zhǐyǒu wǔ fēnzhōng, fángzū yě tǐng héshì de.',
            meaningVi:
              'Em vừa ưng một căn rồi, giao thông rất tiện, cách ga tàu điện ngầm chỉ 5 phút, tiền thuê nhà cũng khá phù hợp.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '离地铁站只要五分钟啊？上班肯定省不少时间，看来你挑房子的眼光真不错！',
            npcReplyPinyin:
              'Lí dìtiězhàn zhǐyào wǔ fēnzhōng a? Shàngbān kěndìng shěng bùshǎo shíjiān, kànlái nǐ tiāo fángzi de yǎnguāng zhēn búcuò!',
            npcReplyVi:
              'Cách ga tàu điện ngầm chỉ 5 phút thôi á? Đi làm chắc chắn tiết kiệm bao nhiêu thời gian, xem ra mắt chọn nhà của em ổn đấy!',
            feedbackVi:
              'Chuẩn xác trọng tâm Bài 2! Bạn ghép tự nhiên cụm “看中了一套” cùng “交通、房租、合适”.',
          },
          {
            id: 'hsk4-b2-t1-c2',
            textZh: '我打算在公园的草地上租一棵树住。',
            pinyin: 'Wǒ dǎsuàn zài gōngyuán de cǎodì shàng zū yì kē shù zhù.',
            meaningVi:
              'Em định thuê một cái cây trên bãi cỏ trong công viên để ở.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '租一棵树住？你这是要当松鼠还是怎么着，别逗我笑啦！',
            npcReplyPinyin:
              'Zū yì kē shù zhù? Nǐ zhè shì yào dāng sōngshǔ háishi zěnmezhe, bié dòu wǒ xiào la!',
            npcReplyVi:
              'Thuê một cái cây để ở á? Em định làm con sóc hay sao vậy, đừng chọc anh cười nữa!',
            feedbackVi:
              'Câu trả lời vô nghĩa, không phù hợp với tình huống hỏi thăm chuyện thuê nhà.',
          },
          {
            id: 'hsk4-b2-t1-c3',
            textZh: '我租不租房子关你什么事？',
            pinyin: 'Wǒ zū bu zū fángzi guān nǐ shénme shì?',
            meaningVi: 'Em có thuê nhà hay không liên quan gì đến anh?',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '嘿，我好心关心你一下，你干嘛这么冲呀？算我多嘴行了吧！',
            npcReplyPinyin:
              'Hēi, wǒ hǎoxīn guānxīn nǐ yíxià, nǐ gànmá zhème chòng ya? Suàn wǒ duōzuǐ xíng le ba!',
            npcReplyVi:
              'Này, anh có lòng tốt quan tâm em chút thôi, sao em nói gắt thế? Coi như anh nhiều lời được chưa!',
            feedbackVi:
              'Cộc lốc và bất lịch sự với anh trai đang quan tâm giúp đỡ mình.',
          },
        ],
      },
      {
        id: 'hsk4-b2-t2',
        npcLineZh:
          '那条件确实不错！不过签合同之前，你有没有仔细看清楚水电费和押金的规定？',
        npcLinePinyin:
          'Nà tiáojiàn quèshí búcuò! Búguò qiān hétong zhīqián, nǐ yǒu méiyǒu zǐxì kàn qīngchu shuǐdiànfèi hé yājīn de guīdìng?',
        npcLineVi:
          'Thế thì điều kiện quả thực rất ổn! Nhưng trước khi ký hợp đồng, em đã xem kỹ quy định về tiền điện nước và tiền đặt cọc chưa?',
        contextHintVi:
          'Bày tỏ sự cầu thị, cảm ơn lời nhắc nhở về “合同” (hợp đồng) và hứa sẽ đối chiếu kỹ trước khi ký.',
        choices: [
          {
            id: 'hsk4-b2-t2-c1',
            textZh:
              '多亏哥提醒！我还没签合同呢，明天签约前我一定逐条核对清楚。',
            pinyin:
              'Duōkuī gē tíxǐng! Wǒ hái méi qiān hétong ne, míngtiān qiānyuē qián wǒ yídìng zhútiáo héduì qīngchu.',
            meaningVi:
              'May mà anh nhắc! Em vẫn chưa ký hợp đồng đâu, ngày mai trước khi ký em nhất định sẽ đối chiếu rõ từng điều khoản.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '这就对了！顺便把房间里家具家电都拍个照留作记录，以后退房时才不会有麻烦。',
            npcReplyPinyin:
              'Zhè jiù duì le! Shùnbiàn bǎ fángjiān lǐ jiājù jiādiàn dōu pāi ge zhào liúzuò jìlù, yǐhòu tuìfáng shí cái búhuì yǒu máfan.',
            npcReplyVi:
              'Đúng rồi đấy! Tiện thể chụp lại ảnh đồ đạc, thiết bị điện trong phòng làm bằng chứng để sau này trả nhà không gặp rắc rối.',
            feedbackVi:
              'Rất cầu thị và chín chắn! Cấu trúc “多亏……提醒” kết hợp với “签合同” giúp lời thoại tự nhiên như người bản xứ.',
          },
          {
            id: 'hsk4-b2-t2-c2',
            textZh: '租房子不用签合同，直接把钱给陌生人就行。',
            pinyin:
              'Zū fángzi búyòng qiān hétong, zhíjiē bǎ qián gěi mòshēngrén jiù xíng.',
            meaningVi:
              'Thuê nhà không cần ký hợp đồng đâu, cứ đưa thẳng tiền cho người lạ là được.',
            isCorrect: false,
            npcExpression: 'surprised',
            npcReplyZh:
              '千万别这样！不签合同连基本保障都没有，万一遇到骗子怎么办？',
            npcReplyPinyin:
              'Qiānwàn bié zhèyàng! Bù qiān hétong lián jīběn bǎozhàng dōu méiyǒu, wànyī yùdào piànzi zěnme bàn?',
            npcReplyVi:
              'Tuyệt đối đừng làm thế! Không ký hợp đồng thì đến quyền lợi tối thiểu cũng chẳng có, nhỡ gặp kẻ lừa đảo thì sao?',
            feedbackVi:
              'Thiếu kinh nghiệm và rất rủi ro khi thuê nhà ngoài thực tế.',
          },
          {
            id: 'hsk4-b2-t2-c3',
            textZh: '合同太长了，我一个字也不想看。',
            pinyin: 'Hétong tài cháng le, wǒ yí gè zì yě bù xiǎng kàn.',
            meaningVi: 'Hợp đồng dài quá, em chẳng muốn đọc lấy một chữ.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '签字之前不看合同，将来吃亏了可别哭鼻子！',
            npcReplyPinyin:
              'Qiānzì zhīqián bú kàn hétong, jiānglái chīkuī le kě bié kū bízi!',
            npcReplyVi:
              'Trước khi ký mà không đọc hợp đồng, sau này chịu thiệt thì đừng có khóc đấy nhé!',
            feedbackVi:
              'Thái độ chủ quan, gắt gỏng bỏ qua lời khuyên hữu ích của anh trai.',
          },
        ],
      },
      {
        id: 'hsk4-b2-t3',
        npcLineZh: '周末搬东西的时候叫我一声，我开车帮你拉过去！',
        npcLinePinyin:
          'Zhōumò bān dōngxi de shíhou jiào wǒ yì shēng, wǒ kāichē bāng nǐ lā guòqù!',
        npcLineVi:
          'Cuối tuần lúc chuyển đồ cứ gọi anh một tiếng, anh lái xe chở giúp em sang đó!',
        contextHintVi:
          'Cảm ơn sự giúp đỡ nhiệt tình của anh trai và hẹn mời anh một bữa thật ngon sau khi chuyển nhà.',
        choices: [
          {
            id: 'hsk4-b2-t3-c1',
            textZh: '太感谢哥了！搬完家我一定在附近请哥吃顿大餐！',
            pinyin:
              'Tài gǎnxiè gē le! Bānwán jiā wǒ yídìng zài fùjìn qǐng gē chī dùn dàcān!',
            meaningVi:
              'Cảm ơn anh nhiều lắm! Chuyển nhà xong em nhất định mời anh một bữa thịnh soạn ở gần đó!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哈哈，一家人客气什么！不过这顿大餐我先记着了，周末见！',
            npcReplyPinyin:
              'Hāhā, yìjiārén kèqi shénme! Búguò zhè dùn dàcān wǒ xiān jìzhe le, zhōumò jiàn!',
            npcReplyVi:
              'Haha, người một nhà khách sáo làm gì! Cơ mà bữa thịnh soạn này anh ghi sổ trước rồi đấy, cuối tuần gặp nhé!',
            feedbackVi:
              'Tình cảm anh em ấm áp, lễ phép và đúng phong cách giao tiếp đời thường.',
          },
          {
            id: 'hsk4-b2-t3-c2',
            textZh: '不用你帮，你的车太小了装不下。',
            pinyin: 'Búyòng nǐ bāng, nǐ de chē tài xiǎo le zhuāng bu xià.',
            meaningVi: 'Không cần anh giúp đâu, xe anh nhỏ quá không chở hết được.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '行行行，那你自己叫货车搬吧，真是好心当成驴肝肺！',
            npcReplyPinyin:
              'Xíng xíng xíng, nà nǐ zìjǐ jiào huòchē bān ba, zhēn shì hǎoxīn dāngchéng lǘgānfèi!',
            npcReplyVi:
              'Được rồi, thế em tự gọi xe tải mà chuyển, đúng là lòng tốt bị phụ bạc!',
            feedbackVi:
              'Từ chối kèm lời chê bai xe của anh trai là rất bất lịch sự.',
          },
          {
            id: 'hsk4-b2-t3-c3',
            textZh: '周末我要把房东放进冰箱里。',
            pinyin: 'Zhōumò wǒ yào bǎ fángdōng fàngjìn bīngxiāng lǐ.',
            meaningVi: 'Cuối tuần em định cho chủ nhà vào trong tủ lạnh.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '啥？把房东放进冰箱？你搬家是不是把脑子累糊涂了？',
            npcReplyPinyin:
              'Shá? Bǎ fángdōng fàngjìn bīngxiāng? Nǐ bānjiā shì bu shì bǎ nǎozi lèi hútu le?',
            npcReplyVi:
              'Gì cơ? Cho chủ nhà vào tủ lạnh? Em chuyển nhà mệt đến lẫn rồi à?',
            feedbackVi:
              'Câu nói vô nghĩa, hoàn toàn lệch khỏi chủ đề chuyển nhà.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 3 — HSK 4 Thượng · Bài 3 (Cô bán thịt × Ở chợ)
  // ===========================================================================
  {
    id: 'hsk4_b3_co_ban_thit_o_cho',
    titleVi: 'Thanh toán quét mã QR ở sạp thịt',
    titleZh: '在菜市场用手机扫码付款',
    level: 'HSK4',
    difficulty: 'easy',
    lessonRef: 'HSK 4 Thượng · Bài 3 (手机扫一下)',
    targetVocab: [
      { hanzi: '扫', pinyin: 'sǎo', meaningVi: 'quét mã' },
      { hanzi: '二维码', pinyin: 'èrwéimǎ', meaningVi: 'mã QR' },
      { hanzi: '现金', pinyin: 'xiànjīn', meaningVi: 'tiền mặt' },
      { hanzi: '方便', pinyin: 'fāngbiàn', meaningVi: 'tiện lợi' },
      { hanzi: '打折', pinyin: 'dǎzhé', meaningVi: 'giảm giá' },
      { hanzi: '账单', pinyin: 'zhàngdān', meaningVi: 'hóa đơn' },
    ],
    npcId: 'co_ban_thit',
    locationId: 'o_cho',
    unlockExpCost: 0,
    rewardExp: 45,
    introVi:
      'Đi chợ mua sườn ở sạp cô bán thịt, giờ đây mọi người đều quen thanh toán điện tử. Hãy thực hành quét mã QR chuẩn văn hóa giao tiếp theo HSK 4 Bài 3 nhé!',
    turns: [
      {
        id: 'hsk4-b3-t1',
        npcLineZh:
          '小伙子，两斤排骨一共六十八块，现在大家都不怎么带现金了，你直接用手机扫一下二维码就行！',
        npcLinePinyin:
          'Xiǎohuǒzi, liǎng jīn páigǔ yígòng liùshíbā kuài, xiànzài dàjiā dōu bù zěnme dài xiànjīn le, nǐ zhíjiē yòng shǒujī sǎo yíxià èrwéimǎ jiù xíng!',
        npcLineVi:
          'Cháu trai ơi, hai cân sườn tổng cộng 68 tệ, giờ mọi người chẳng mấy ai mang tiền mặt nữa, cháu cứ lấy điện thoại quét mã QR là được!',
        contextHintVi:
          'Khen sự tiện lợi của thanh toán di động (“方便”) và xác nhận đúng mã QR (“扫…二维码”) treo ở sạp.',
        choices: [
          {
            id: 'hsk4-b3-t1-c1',
            textZh:
              '现在手机支付真是太方便了！阿姨，我扫这个挂在摊子上的二维码对吗？',
            pinyin:
              'Xiànzài shǒujī zhīfù zhēn shì tài fāngbiàn le! Āyí, wǒ sǎo zhège guà zài tānzi shàng de èrwéimǎ duì ma?',
            meaningVi:
              'Bây giờ thanh toán bằng điện thoại đúng là tiện quá cô ạ! Cô ơi, cháu quét mã QR treo ở sạp này đúng không ạ?',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '没错，就是挂在最前面那张！连我们卖菜卖肉的都用上扫码收钱啦，省得找零钱！',
            npcReplyPinyin:
              'Méicuò, jiùshì guà zài zuì qiánmiàn nà zhāng! Lián wǒmen màicài màiròu de dōu yòngshàng sǎomǎ shōuqián la, shěngde zhǎo língqián!',
            npcReplyVi:
              'Đúng rồi, chính là tấm treo ngoài cùng đó! Đến cả người bán rau bán thịt như cô cũng dùng quét mã thu tiền rồi, đỡ phải thối tiền lẻ!',
            feedbackVi:
              'Chuẩn Bài 3 “手机扫一下”! Bạn dùng chính xác “方便、扫、二维码” và xác nhận mã QR rất cẩn thận.',
          },
          {
            id: 'hsk4-b3-t1-c2',
            textZh: '阿姨，我可以用筷子扫一下您的手机吗？',
            pinyin: 'Āyí, wǒ kěyǐ yòng kuàizi sǎo yíxià nín de shǒujī ma?',
            meaningVi: 'Cô ơi, cháu dùng đũa quét điện thoại của cô được không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '用筷子扫手机？小伙子别开玩笑了，手机要对准二维码扫才行呀！',
            npcReplyPinyin:
              'Yòng kuàizi sǎo shǒujī? Xiǎohuǒzi bié kāi wánxiào le, shǒujī yào duìzhǔn èrwéimǎ sǎo cái xíng ya!',
            npcReplyVi:
              'Dùng đũa quét điện thoại á? Cháu trai đừng đùa nữa, phải đưa điện thoại vào mã QR để quét chứ!',
            feedbackVi:
              'Câu nói lạc đề, vô nghĩa với thao tác thanh toán QR.',
          },
          {
            id: 'hsk4-b3-t1-c3',
            textZh: '我没带现金也不想扫码，今天免费送我吧。',
            pinyin:
              'Wǒ méi dài xiànjīn yě bù xiǎng sǎomǎ, jīntiān miǎnfèi sòng wǒ ba.',
            meaningVi:
              'Cháu không mang tiền mặt cũng chẳng muốn quét mã, hôm nay cô tặng miễn phí cho cháu đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哪有这么买东西的呀？阿姨一大早起来进货也很辛苦的！',
            npcReplyPinyin:
              'Nǎ yǒu zhème mǎi dōngxi de ya? Āyí yídàzǎo qǐlái jìnhuò yě hěn xīnkǔ de!',
            npcReplyVi:
              'Làm gì có kiểu mua hàng như thế hả cháu? Cô dậy từ tinh mơ nhập hàng cũng vất vả lắm chứ!',
            feedbackVi:
              'Đòi hàng miễn phí là vô lý và thiếu tôn trọng người bán hàng.',
          },
        ],
      },
      {
        id: 'hsk4-b3-t2',
        npcLineZh:
          '对对对，就是这个！你扫完之后，记得让阿姨听一下到账提示音哦。',
        npcLinePinyin:
          'Duì duì duì, jiùshì zhège! Nǐ sǎowán zhīhòu, jìde ràng āyí tīng yíxià dàozhàng tíshìyīn o.',
        npcLineVi:
          'Đúng đúng đúng, chính là cái này! Cháu quét xong nhớ cho cô nghe tiếng báo tiền đã về tài khoản nhé.',
        contextHintVi:
          'Báo rõ đã chuyển đủ 68 tệ và chủ động đưa màn hình xác nhận thanh toán thành công cho cô xem.',
        choices: [
          {
            id: 'hsk4-b3-t2-c1',
            textZh:
              '好的，我刚付完六十八元了，您看手机屏幕上已经显示支付成功了！',
            pinyin:
              'Hǎo de, wǒ gāng fùwán liùshíbā yuán le, nín kàn shǒujī píngmù shàng yǐjīng xiǎnshì zhīfù chénggōng le!',
            meaningVi:
              'Dạ vâng, cháu vừa chuyển xong 68 tệ rồi ạ, cô xem trên màn hình điện thoại đã hiện thanh toán thành công rồi đây ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '真是个懂事的好孩子！声音也响了，清清楚楚，一点儿都不耽误事！',
            npcReplyPinyin:
              'Zhēn shì ge dǒngshì de hǎo háizi! Shēngyīn yě xiǎng le, qīngqīngchǔchǔ, yìdiǎnr dōu bù dānwù shì!',
            npcReplyVi:
              'Đúng là cậu bé hiểu chuyện! Loa cũng báo rồi, rõ ràng rành mạch, chẳng tốn chút thời gian nào!',
            feedbackVi:
              'Lịch sự, rõ ràng và chuẩn văn hóa thanh toán QR tại Trung Quốc!',
          },
          {
            id: 'hsk4-b3-t2-c2',
            textZh: '我都付过了，你不相信我我就走了！',
            pinyin: 'Wǒ dōu fùguò le, nǐ bù xiāngxìn wǒ wǒ jiù zǒu le!',
            meaningVi: 'Cháu trả rồi, cô không tin cháu thì cháu đi đây!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哎，确认到账是做生意的规矩嘛，小伙子干嘛发这么大火呢？',
            npcReplyPinyin:
              'Āi, quèrèn dàozhàng shì zuò shēngyi de guīju ma, xiǎohuǒzi gànmá fā zhème dà huǒ ne?',
            npcReplyVi:
              'Ôi, xác nhận tiền về là nguyên tắc bán hàng thôi mà, sao cháu trai lại nổi nóng thế?',
            feedbackVi:
              'Nóng nảy, thiếu thiện chí khi cô bán hàng chỉ làm đúng quy trình xác nhận giao dịch.',
          },
          {
            id: 'hsk4-b3-t2-c3',
            textZh: '我的手机会唱京剧，不会付钱。',
            pinyin: 'Wǒ de shǒujī huì chàng Jīngjù, búhuì fùqián.',
            meaningVi: 'Điện thoại của cháu biết hát Kinh kịch chứ không biết trả tiền.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，手机再会唱戏也得帮咱们结账呀，快看看账单付过去没！',
            npcReplyPinyin:
              'Hāhā, shǒujī zài huì chàngxì yě děi bāng zánmen jiézhàng ya, kuài kànkan zhàngdān fù guòqù méi!',
            npcReplyVi:
              'Haha, điện thoại hát hay đến mấy cũng phải giúp thanh toán chứ, mau xem hóa đơn chuyển được chưa nào!',
            feedbackVi:
              'Câu trả lời lạc đề, không giải quyết việc xác nhận thanh toán.',
          },
        ],
      },
      {
        id: 'hsk4-b3-t3',
        npcLineZh:
          '收到了，六十八元！你是老顾客了，下次再来买，阿姨给你打九折！',
        npcLinePinyin:
          'Shōudào le, liùshíbā yuán! Nǐ shì lǎo gùkè le, xiàcì zài lái mǎi, āyí gěi nǐ dǎ jiǔzhé!',
        npcLineVi:
          'Nhận được rồi, 68 tệ! Cháu là khách quen rồi, lần sau ghé mua cô giảm giá 10% (đánh 9 chiết) cho nhé!',
        contextHintVi:
          'Cảm ơn sự ưu ái của cô bán thịt và khen thịt tươi, giá hợp lý để giữ thiện cảm.',
        choices: [
          {
            id: 'hsk4-b3-t3-c1',
            textZh: '谢谢阿姨照顾！您家的肉又新鲜又实惠，我以后肯定常来！',
            pinyin:
              'Xièxie āyí zhàogù! Nín jiā de ròu yòu xīnxiān yòu shíhuì, wǒ yǐhòu kěndìng cháng lái!',
            meaningVi:
              'Cháu cảm ơn cô đã ưu ái! Thịt nhà cô vừa tươi vừa phải chăng, sau này cháu chắc chắn sẽ ghé thường xuyên ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '好嘞！这把香菜送你拿回家炖汤用，慢走啊小伙子！',
            npcReplyPinyin:
              'Hǎolei! Zhè bǎ xiāngcài sòng nǐ ná huíjiā dùntāng yòng, mànzǒu a xiǎohuǒzi!',
            npcReplyVi:
              'Được luôn! Cô tặng thêm nắm rau mùi này mang về ninh canh nhé, về cẩn thận nha cháu trai!',
            feedbackVi:
              'Rất khéo léo và gần gũi! Cấu trúc “又……又……” giúp bạn ghi điểm tuyệt đối với cô chủ sạp.',
          },
          {
            id: 'hsk4-b3-t3-c2',
            textZh: '九折太少了，打一折我才来。',
            pinyin: 'Jiǔzhé tài shǎo le, dǎ yīzhé wǒ cái lái.',
            meaningVi: 'Giảm 10% ít quá, giảm 90% (tính 1 phần) cháu mới tới.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '打一折我还不得赔本关门呀！小伙子真会开玩笑！',
            npcReplyPinyin:
              'Dǎ yīzhé wǒ hái bù děi péiběn guānmén ya! Xiǎohuǒzi zhēn huì kāi wánxiào!',
            npcReplyVi:
              'Giảm tới 90% thì cô lỗ vốn đóng cửa mất à! Cháu trai khéo đùa thật đấy!',
            feedbackVi:
              'Mặc cả vô lý khiến người bán hàng khó chịu (lưu ý: trong tiếng Trung “打一折” = chỉ tính 10% giá gốc, tức giảm tới 90%).',
          },
          {
            id: 'hsk4-b3-t3-c3',
            textZh: '打折是不是把排骨打断的意思？',
            pinyin: 'Dǎzhé shì bu shì bǎ páigǔ dǎduàn de yìsi?',
            meaningVi: '“Giảm giá (打折)” có phải là chặt gãy sườn ra không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，“打折”是便宜卖的意思啦，不是把排骨打断哦！',
            npcReplyPinyin:
              'Hāhā, “dǎzhé” shì piányi mài de yìsi la, búshì bǎ páigǔ dǎduàn o!',
            npcReplyVi:
              'Haha, “打折” nghĩa là bán giảm giá chứ không phải chặt gãy sườn đâu cháu ơi!',
            feedbackVi:
              'Hiểu nhầm nghĩa từ “打折” (giảm giá, chiết khấu).',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 4 — HSK 4 Thượng · Bài 4 (Bà hàng xóm × Ở công viên)
  // ===========================================================================
  {
    id: 'hsk4_b4_hang_xom_cong_vien',
    titleVi: 'Giúp bà hàng xóm chỉnh điện thoại ở công viên',
    titleZh: '在公园帮邻居阿姨修手机设置',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 Thượng · Bài 4 (很高兴能帮到你)',
    targetVocab: [
      { hanzi: '帮到', pinyin: 'bāngdào', meaningVi: 'giúp được' },
      { hanzi: '麻烦', pinyin: 'máfan', meaningVi: 'làm phiền' },
      { hanzi: '字体', pinyin: 'zìtǐ', meaningVi: 'cỡ chữ' },
      { hanzi: '操作', pinyin: 'cāozuò', meaningVi: 'thao tác' },
      { hanzi: '耐心', pinyin: 'nàixīn', meaningVi: 'kiên nhẫn' },
      { hanzi: '客气', pinyin: 'kèqi', meaningVi: 'khách sáo' },
    ],
    npcId: 'hang_xom',
    locationId: 'cong_vien',
    unlockExpCost: 50,
    rewardExp: 60,
    introVi:
      'Gặp bà hàng xóm đi dạo công viên đang loay hoay vì cỡ chữ điện thoại đột nhiên nhỏ xíu. Hãy thể hiện sự kiên nhẫn, nhiệt tình và tinh thần “很高兴能帮到你” của HSK 4 Bài 4!',
    turns: [
      {
        id: 'hsk4-b4-t1',
        npcLineZh:
          '小原，真不好意思麻烦你，我手机上的字突然变太小了，戴老花镜都看不清，你能帮阿姨调一下吗？',
        npcLinePinyin:
          'Xiǎo Yuán, zhēn bù hǎoyìsi máfan nǐ, wǒ shǒujī shàng de zì tūrán biàn tài xiǎo le, dài lǎohuājìng dōu kàn bu qīng, nǐ néng bāng āyí tiáo yíxià ma?',
        npcLineVi:
          'Nguyên ơi, thật ngại quá làm phiền cháu, chữ trên điện thoại cô tự nhiên nhỏ quá, đeo kính lão cũng nhìn không rõ, cháu chỉnh giúp cô một chút được không?',
        contextHintVi:
          'Đáp lại thật lễ phép bằng “别客气、一点儿也不麻烦” và chủ động giúp cô chỉnh cỡ chữ (“字体”).',
        choices: [
          {
            id: 'hsk4-b4-t1-c1',
            textZh:
              '阿姨别客气，一点儿也不麻烦！您把手机给我，我帮您把字体调大一点儿。',
            pinyin:
              'Āyí bié kèqi, yìdiǎnr yě bù máfan! Nín bǎ shǒujī gěi wǒ, wǒ bāng nín bǎ zìtǐ tiáodà yìdiǎnr.',
            meaningVi:
              'Cô đừng khách sáo, chẳng phiền chút nào ạ! Cô đưa điện thoại đây, cháu chỉnh cỡ chữ lớn lên một chút giúp cô.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '太好了，谢谢你啊小原！年纪大了，这些手机设置我总怕按错。',
            npcReplyPinyin:
              'Tài hǎo le, xièxie nǐ a Xiǎo Yuán! Niánjì dà le, zhèxiē shǒujī shèzhì wǒ zǒng pà àncuò.',
            npcReplyVi:
              'Tốt quá, cảm ơn cháu nhé Nguyên! Có tuổi rồi, mấy mục cài đặt điện thoại này cô cứ sợ bấm nhầm.',
            feedbackVi:
              'Rất nhiệt tình và lễ phép với người lớn tuổi! Bạn dùng chuẩn “客气、麻烦、字体” cùng câu chữ “把”.',
          },
          {
            id: 'hsk4-b4-t1-c2',
            textZh: '这么简单的操作您都不会，真麻烦！',
            pinyin: 'Zhème jiǎndān de cāozuò nín dōu búhuì, zhēn máfan!',
            meaningVi: 'Thao tác đơn giản thế này cô cũng không biết, phiền thật!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哎呀，算了算了，那我不打扰你了，我回家问我儿子吧。',
            npcReplyPinyin:
              'Āiyā, suànle suànle, nà wǒ bù dǎrǎo nǐ le, wǒ huíjiā wèn wǒ érzi ba.',
            npcReplyVi:
              'Thôi thôi, vậy cô không làm phiền cháu nữa, để cô về nhà hỏi con trai cô vậy.',
            feedbackVi:
              'Thái độ thiếu kiên nhẫn và bất lịch sự khiến người lớn tuổi chạnh lòng.',
          },
          {
            id: 'hsk4-b4-t1-c3',
            textZh: '把手机放进公园的湖里洗一洗，字就会变大。',
            pinyin:
              'Bǎ shǒujī fàngjìn gōngyuán de hú lǐ xǐ yi xǐ, zì jiù huì biàndà.',
            meaningVi:
              'Thả điện thoại xuống hồ trong công viên rửa một chút là chữ sẽ to lên ngay.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '手机进水不就坏了吗？小原你可别拿阿姨开涮呀！',
            npcReplyPinyin:
              'Shǒujī jìnshuǐ bú jiù huài le ma? Xiǎo Yuán nǐ kě bié ná āyí kāishuàn ya!',
            npcReplyVi:
              'Điện thoại vào nước chẳng phải sẽ hỏng luôn sao? Nguyên đừng trêu cô kiểu đó nhé!',
            feedbackVi:
              'Lời khuyên vô lý, hoàn toàn không giúp ích được gì.',
          },
        ],
      },
      {
        id: 'hsk4-b4-t2',
        npcLineZh: '哇，调大之后清楚多了！你真有耐心，教得比我儿子还仔细呢！',
        npcLinePinyin:
          'Wa, tiáodà zhīhòu qīngchu duō le! Nǐ zhēn yǒu nàixīn, jiāo de bǐ wǒ érzi hái zǐxì ne!',
        npcLineVi:
          'Oa, chỉnh to lên xong rõ hẳn ra! Cháu kiên nhẫn thật đấy, chỉ dẫn còn kỹ hơn cả con trai cô nữa!',
        contextHintVi:
          'Dùng đúng câu tiêu đề Bài 4 “很高兴能帮到您” và mời cô cứ gọi bất cứ khi nào cần hỗ trợ thao tác (“操作”).',
        choices: [
          {
            id: 'hsk4-b4-t2-c1',
            textZh:
              '很高兴能帮到您！以后手机操作上有什么问题，您随时叫我就行。',
            pinyin:
              'Hěn gāoxìng néng bāngdào nín! Yǐhòu shǒujī cāozuò shàng yǒu shénme wèntí, nín suíshí jiào wǒ jiù xíng.',
            meaningVi:
              'Cháu rất vui vì đã giúp được cô! Sau này có vấn đề gì về thao tác điện thoại, cô cứ gọi cháu bất cứ lúc nào ạ.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哎呀，你这孩子嘴又甜心又热，住在咱们小区真是大家的福气！',
            npcReplyPinyin:
              'Āiyā, nǐ zhè háizi zuǐ yòu tián xīn yòu rè, zhù zài zánmen xiǎoqū zhēn shì dàjiā de fúqi!',
            npcReplyVi:
              'Ôi chao, cháu vừa khéo nói vừa nhiệt tình, sống cùng khu với cháu đúng là có phúc thật đấy!',
            feedbackVi:
              'Xuất sắc! Đúng tinh thần câu chủ đề Bài 4 “很高兴能帮到你” cùng từ “操作”, ghi điểm tuyệt đối.',
          },
          {
            id: 'hsk4-b4-t2-c2',
            textZh: '那当然，我比您儿子聪明多了。',
            pinyin: 'Nà dāngrán, wǒ bǐ nín érzi cōngming duō le.',
            meaningVi: 'Đương nhiên rồi, cháu thông minh hơn con trai cô nhiều.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '呵呵，年轻人还是谦虚一点儿好哦。',
            npcReplyPinyin:
              'Hēhē, niánqīngrén háishi qiānxū yìdiǎnr hǎo o.',
            npcReplyVi: 'Hì hì, người trẻ vẫn nên khiêm tốn một chút thì hơn cháu ạ.',
            feedbackVi:
              'Tự khen mình bằng cách hạ thấp con trai của cô là rất kém duyên.',
          },
          {
            id: 'hsk4-b4-t2-c3',
            textZh: '我不认识您的手机，请给我五百块服务费。',
            pinyin:
              'Wǒ bú rènshi nín de shǒujī, qǐng gěi wǒ wǔbǎi kuài fúwùfèi.',
            meaningVi:
              'Cháu không quen điện thoại của cô đâu, xin gửi cháu 500 tệ phí dịch vụ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '邻里之间帮个小忙还要收五百块？小原你是在演小品吗？',
            npcReplyPinyin:
              'Línlǐ zhījiān bāng ge xiǎománg hái yào shōu wǔbǎi kuài? Xiǎo Yuán nǐ shì zài yǎn xiǎopǐn ma?',
            npcReplyVi:
              'Hàng xóm giúp nhau chút việc nhỏ mà đòi 500 tệ á? Nguyên đang diễn tiểu phẩm đấy à?',
            feedbackVi:
              'Trái hoàn toàn với tình làng nghĩa xóm và ngữ cảnh giúp đỡ chân thành.',
          },
        ],
      },
      {
        id: 'hsk4-b4-t3',
        npcLineZh:
          '天色不早了，阿姨回家给你拿几个刚蒸好的包子带回去吃吧！',
        npcLinePinyin:
          'Tiānsè bù zǎo le, āyí huíjiā gěi nǐ ná jǐ gè gāng zhēnghǎo de bāozi dài huíqù chī ba!',
        npcLineVi:
          'Trời cũng sắp tối rồi, cô về nhà lấy cho cháu mấy chiếc bánh bao mới hấp mang về ăn nhé!',
        contextHintVi:
          'Khiêm tốn đón nhận tấm lòng của cô (“心意我领了”) và dặn cô đi đường cẩn thận.',
        choices: [
          {
            id: 'hsk4-b4-t3-c1',
            textZh:
              '谢谢阿姨，心意我领了！举手之劳而已，您回家注意安全，慢点儿走。',
            pinyin:
              'Xièxie āyí, xīnyì wǒ lǐng le! Jǔshǒu-zhīláo éryǐ, nín huíjiā zhùyì ānquán, màndiǎnr zǒu.',
            meaningVi:
              'Cháu cảm ơn cô, tấm lòng của cô cháu xin nhận ạ! Chỉ là tiện tay giúp chút thôi, cô về nhà chú ý an toàn, đi chậm thôi ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '这孩子真客气！那阿姨先回去了，周末有空来阿姨家喝茶聊天啊！',
            npcReplyPinyin:
              'Zhè háizi zhēn kèqi! Nà āyí xiān huíqù le, zhōumò yǒukòng lái āyí jiā hēchá liáotiān a!',
            npcReplyVi:
              'Đứa nhỏ này khách sáo thật! Vậy cô về trước nhé, cuối tuần rảnh ghé nhà cô uống trà trò chuyện nha!',
            feedbackVi:
              'Rất khiêm tốn, lễ phép chuẩn văn hóa Á Đông! Thành ngữ “举手之劳” (việc nhỏ tiện tay) dùng cực kỳ đắt giá.',
          },
          {
            id: 'hsk4-b4-t3-c2',
            textZh: '包子我吃腻了，您给我买杯咖啡吧。',
            pinyin: 'Bāozi wǒ chīnì le, nín gěi wǒ mǎi bēi kāfēi ba.',
            meaningVi: 'Bánh bao cháu ăn chán rồi, cô mua cho cháu ly cà phê đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哎哟，阿姨一片好意你还挑三拣四的呀！',
            npcReplyPinyin:
              'Āiyō, āyí yípiàn hǎoyì nǐ hái tiāosān-jiǎnsì de ya!',
            npcReplyVi: 'Ôi trời, cô có lòng tốt mà cháu còn kén cá chọn canh nữa!',
            feedbackVi:
              'Chê đồ biếu và đòi hỏi món khác là vô lễ với người lớn tuổi.',
          },
          {
            id: 'hsk4-b4-t3-c3',
            textZh: '公园晚上不让带包子出门。',
            pinyin: 'Gōngyuán wǎnshang bú ràng dài bāozi chūmén.',
            meaningVi: 'Buổi tối công viên không cho mang bánh bao ra cổng đâu ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哪条规定说公园不让带包子的？而且包子在阿姨家里呀！',
            npcReplyPinyin:
              'Nǎ tiáo guīdìng shuō gōngyuán bú ràng dài bāozi de? Érqiě bāozi zài āyí jiā lǐ ya!',
            npcReplyVi:
              'Quy định nào bảo công viên cấm mang bánh bao chứ? Với lại bánh bao ở nhà cô cơ mà!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi lời mời của bà hàng xóm.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 5 — HSK 4 Thượng · Bài 5 (Bạn gái × Ở quán mì cay)
  // ===========================================================================
  {
    id: 'hsk4_b5_ban_gai_mi_cay',
    titleVi: 'Thử thách "Không sợ cay" & "Sợ không cay" cùng bạn gái',
    titleZh: '和女朋友在麻辣烫店聊吃辣',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 Thượng · Bài 5 ("不怕辣"和"怕不辣")',
    targetVocab: [
      { hanzi: '口味', pinyin: 'kǒuwèi', meaningVi: 'khẩu vị' },
      { hanzi: '特色', pinyin: 'tèsè', meaningVi: 'đặc sắc' },
      { hanzi: '习惯', pinyin: 'xíguàn', meaningVi: 'quen' },
      { hanzi: '尊重', pinyin: 'zūnzhòng', meaningVi: 'tôn trọng' },
      { hanzi: '竟然', pinyin: 'jìngrán', meaningVi: 'vậy mà / không ngờ' },
      { hanzi: '微辣', pinyin: 'wēilà', meaningVi: 'cay nhẹ' },
    ],
    npcId: 'ban_gai',
    locationId: 'quan_mi_cay',
    unlockExpCost: 50,
    rewardExp: 60,
    introVi:
      'Đi ăn mì cay cùng bạn gái, cô ấy hào hứng thách bạn ăn mức siêu cay theo câu chuyện văn hóa ẩm thực Tứ Xuyên – Hồ Nam trong HSK 4 Bài 5. Hãy ứng xử thật thông minh và ngọt ngào nhé!',
    turns: [
      {
        id: 'hsk4-b5-t1',
        npcLineZh:
          '哈哈，你知道四川人和湖南人吃辣的区别吗？一个是“不怕辣”，一个是“怕不辣”！今天你敢不敢陪我点特辣？',
        npcLinePinyin:
          'Hāhā, nǐ zhīdào Sìchuānrén hé Húnánrén chīlà de qūbié ma? Yí gè shì “bú pà là”, yí gè shì “pà bú là”! Jīntiān nǐ gǎn bu gǎn péi wǒ diǎn tèlā?',
        npcLineVi:
          'Haha, anh có biết sự khác nhau khi ăn cay của người Tứ Xuyên và người Hồ Nam không? Một bên là “không sợ cay”, một bên là “sợ không cay”! Hôm nay anh có dám gọi mức siêu cay cùng em không?',
        contextHintVi:
          'Dùng phó từ “竟然” (không ngờ) và đề xuất giải pháp nồi hai ngăn vừa có siêu cay cho bạn gái vừa có “微辣” (cay nhẹ) cho mình.',
        choices: [
          {
            id: 'hsk4-b5-t1-c1',
            textZh:
              '你竟然想挑战特辣！我的胃可受不了，咱们点个鸳鸯锅吧，一边特辣满足你，一边微辣照顾我，怎么样？',
            pinyin:
              'Nǐ jìngrán xiǎng tiǎozhàn tèlā! Wǒ de wèi kě shòu bu liǎo, zánmen diǎn ge yuānyangguō ba, yìbiān tèlā mǎnzú nǐ, yìbiān wēilà zhàogù wǒ, zěnmeyàng?',
            meaningVi:
              'Em không ngờ lại muốn thử thách siêu cay luôn à! Dạ dày anh chịu không nổi đâu, mình gọi nồi uyên ương (hai ngăn) nhé, một bên siêu cay chiều em, một bên cay nhẹ chăm anh, được không?',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哈哈成交！既能让我吃过瘾，又不委屈你的胃，你这个方案满分！',
            npcReplyPinyin:
              'Hāhā chéngjiāo! Jì néng ràng wǒ chī guòyǐn, yòu bù wěiqu nǐ de wèi, nǐ zhège fāng’àn mǎnfēn!',
            npcReplyVi:
              'Haha chốt đơn! Vừa để em ăn cho đã thèm, vừa không làm khổ dạ dày anh, phương án của anh 10 điểm!',
            feedbackVi:
              'Quá thông minh và hài hước! Bạn dùng chuẩn “竟然、微辣” và cân bằng tinh tế khẩu vị của cả hai.',
          },
          {
            id: 'hsk4-b5-t1-c2',
            textZh: '吃辣对身体不好，今天必须全听我的，一点儿辣都不准放！',
            pinyin:
              'Chīlà duì shēntǐ bù hǎo, jīntiān bìxū quán tīng wǒ de, yìdiǎnr là dōu bù zhǔn fàng!',
            meaningVi:
              'Ăn cay không tốt cho sức khỏe, hôm nay bắt buộc phải nghe anh hết, không được cho chút ớt nào!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '来麻辣烫店还不让放辣？那你还不如在家喝白粥呢，太霸道了！',
            npcReplyPinyin:
              'Lái málàtàng diàn hái bú ràng fàng là? Nà nǐ hái bùrú zài jiā hē báizhōu ne, tài bàdào le!',
            npcReplyVi:
              'Đến quán mì cay mà không cho bỏ ớt á? Thế thà ở nhà ăn cháo trắng còn hơn, anh độc đoán quá đấy!',
            feedbackVi:
              'Thái độ độc đoán làm mất sạch không khí vui vẻ của buổi hẹn hò.',
          },
          {
            id: 'hsk4-b5-t1-c3',
            textZh: '“不怕辣”的意思是害怕吃苹果。',
            pinyin: '“Bú pà là” de yìsi shì hàipà chī píngguǒ.',
            meaningVi: '“Không sợ cay” nghĩa là sợ ăn táo.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '什么跟什么呀！苹果明明是甜的，跟“不怕辣”半毛钱关系也没有！',
            npcReplyPinyin:
              'Shénme gēn shénme ya! Píngguǒ míngmíng shì tián de, gēn “bú pà là” bànmáoqián guānxi yě méiyǒu!',
            npcReplyVi:
              'Gì với gì vậy trời! Táo rõ ràng là ngọt, liên quan gì tới “không sợ cay” đâu!',
            feedbackVi:
              'Hiểu sai hoàn toàn ý nghĩa câu chơi chữ trong Bài 5.',
          },
        ],
      },
      {
        id: 'hsk4-b5-t2',
        npcLineZh:
          '嘻嘻，鸳鸯锅太机智了！其实各地饮食文化不同，口味不一样也很正常，对吧？',
        npcLinePinyin:
          'Xīxī, yuānyangguō tài jīzhì le! Qíshí gèdì yǐnshí wénhuà bùtóng, kǒuwèi bù yíyàng yě hěn zhèngcháng, duì ba?',
        npcLineVi:
          'Hihi, gọi nồi hai ngăn đúng là nhanh trí thật! Thực ra văn hóa ẩm thực mỗi vùng khác nhau, khẩu vị không giống nhau cũng là chuyện bình thường đúng không anh?',
        contextHintVi:
          'Đồng tình về sự khác biệt “口味” (khẩu vị) và nhấn mạnh sự “尊重” (tôn trọng) lẫn nhau đầy ngọt ngào.',
        choices: [
          {
            id: 'hsk4-b5-t2-c1',
            textZh:
              '没错！就像咱们俩一样，虽然口味不同，但互相尊重、愿意为对方着想，遇见你真是刚刚好！',
            pinyin:
              'Méicuò! Jiù xiàng zánmen liǎ yíyàng, suīrán kǒuwèi bùtóng, dàn hùxiāng zūnzhòng, yuànyì wèi duìfāng zhuóxiǎng, yùjiàn nǐ zhēn shì gānggānghǎo!',
            meaningVi:
              'Chuẩn luôn! Giống như hai đứa mình vậy, tuy khẩu vị khác nhau nhưng biết tôn trọng và nghĩ cho đối phương, gặp được em đúng là vừa khéo tuyệt vời!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哇塞，吃个麻辣烫你还能说出这么浪漫的话，我都被你甜到了！',
            npcReplyPinyin:
              'Wāsài, chī ge málàtàng nǐ hái néng shuōchū zhème làngmàn de huà, wǒ dōu bèi nǐ tiándào le!',
            npcReplyVi:
              'Trời ơi, đi ăn mì cay mà anh cũng nói được câu lãng mạn thế này, em tan chảy mất thôi!',
            feedbackVi:
              'Cực kỳ ghi điểm! Vừa chuẩn từ vựng Bài 5 (“口味、尊重”) vừa lồng ghép khéo léo tinh thần Bài 9 “遇见你，刚刚好”.',
          },
          {
            id: 'hsk4-b5-t2-c2',
            textZh: '我最讨厌口味跟我不一样的人。',
            pinyin: 'Wǒ zuì tǎoyàn kǒuwèi gēn wǒ bù yíyàng de rén.',
            meaningVi: 'Anh ghét nhất những người có khẩu vị khác anh.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哦？那我喜欢吃特辣，岂不是也在你讨厌的名单里啦？',
            npcReplyPinyin:
              'Ó? Nà wǒ xǐhuan chī tèlā, qǐbúshì yě zài nǐ tǎoyàn de míngdān lǐ la?',
            npcReplyVi:
              'Ồ? Vậy em thích ăn siêu cay chẳng phải cũng nằm trong danh sách bị anh ghét rồi sao?',
            feedbackVi:
              'Câu nói vô tình gây mất lòng ngay trong buổi hẹn với bạn gái.',
          },
          {
            id: 'hsk4-b5-t2-c3',
            textZh: '饮食文化就是在饭馆里写作业。',
            pinyin: 'Yǐnshí wénhuà jiùshì zài fànguǎn lǐ xiě zuòyè.',
            meaningVi: 'Văn hóa ẩm thực chính là ngồi làm bài tập trong quán ăn.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '噗，谁会专门跑到饭馆里写作业呀？你今天净说些奇怪的冷笑话！',
            npcReplyPinyin:
              'Pū, shuí huì zhuānmén pǎodào fànguǎn lǐ xiě zuòyè ya? Nǐ jīntiān jìng shuō xiē qíguài de lěngxiàohua!',
            npcReplyVi:
              'Phụt, ai lại cố tình chạy ra quán ăn làm bài tập chứ? Hôm nay anh toàn kể mấy chuyện cười nhạt kỳ lạ!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi khái niệm văn hóa ẩm thực.',
          },
        ],
      },
      {
        id: 'hsk4-b5-t3',
        npcLineZh:
          '嘴巴这么甜！快尝尝我给你夹的牛肉丸，看看合不合你的口味？',
        npcLinePinyin:
          'Zuǐba zhème tián! Kuài chángchang wǒ gěi nǐ jiā de niúròuwán, kànkan hé bu hé nǐ de kǒuwèi?',
        npcLineVi:
          'Miệng ngọt thế! Mau nếm thử viên bò em gắp cho anh xem có hợp khẩu vị của anh không?',
        contextHintVi:
          'Khen món ăn đậm nét “特色” (đặc sắc) và bày tỏ niềm vui khi được ăn cùng bạn gái.',
        choices: [
          {
            id: 'hsk4-b5-t3-c1',
            textZh: '嗯！特别有地方特色，又香又嫩，跟你一起吃什么都更美味！',
            pinyin:
              'Ǹg! Tèbié yǒu dìfang tèsè, yòu xiāng yòu nèn, gēn nǐ yìqǐ chī shénme dōu gèng měiwèi!',
            meaningVi:
              'Ưm! Rất có nét đặc sắc địa phương, vừa thơm vừa mềm, ăn gì cùng em cũng thấy ngon hơn hẳn!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '喜欢就好！那你多吃点儿，待会儿吃完咱们再去买两杯冰豆浆解辣！',
            npcReplyPinyin:
              'Xǐhuan jiù hǎo! Nà nǐ duō chī diǎnr, dāihuìr chīwán zánmen zài qù mǎi liǎng bēi bīng dòujiāng jiělà!',
            npcReplyVi:
              'Anh thích là tốt rồi! Vậy anh ăn nhiều vào nhé, lát ăn xong mình đi mua thêm hai ly sữa đậu nành đá giải cay!',
            feedbackVi:
              'Tự nhiên, tình cảm và sử dụng chuẩn xác từ trọng tâm “特色”.',
          },
          {
            id: 'hsk4-b5-t3-c2',
            textZh: '太咸了，你以后别给我夹菜了。',
            pinyin: 'Tài xián le, nǐ yǐhòu bié gěi wǒ jiācài le.',
            meaningVi: 'Mặn quá, sau này em đừng gắp đồ ăn cho anh nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哼，好心给你夹菜还嫌东嫌西，以后你自己夹去吧！',
            npcReplyPinyin:
              'Hēng, hǎoxīn gěi nǐ jiācài hái xiándōng-xiánxī, yǐhòu nǐ zìjǐ jiā qù ba!',
            npcReplyVi:
              'Hứ, có lòng tốt gắp đồ cho mà còn chê lên chê xuống, sau này anh tự đi mà gắp!',
            feedbackVi:
              'Phản ứng phũ phàng làm tổn thương sự quan tâm của bạn gái.',
          },
          {
            id: 'hsk4-b5-t3-c3',
            textZh: '这颗牛肉丸是塑料做的吗？',
            pinyin: 'Zhè kē niúròuwán shì sùliào zuò de ma?',
            meaningVi: 'Viên bò này làm bằng nhựa à?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '塑料怎么做牛肉丸呀？那是筋道有弹性好不好！',
            npcReplyPinyin:
              'Sùliào zěnme zuò niúròuwán ya? Nà shì jīndao yǒu tánxìng hǎo bu hǎo!',
            npcReplyVi:
              'Nhựa làm sao thành viên bò được chứ? Đó là độ dai giòn sần sật đấy anh ơi!',
            feedbackVi:
              'Câu hỏi lạc quẻ, làm mất ngon bữa ăn.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 6 — HSK 4 Thượng · Bài 6 (Mẹ × Ở phòng khách)
  // ===========================================================================
  {
    id: 'hsk4_b6_me_phong_khach',
    titleVi: 'Khuyên mẹ đi khám bác sĩ khi mẹ bị đau đầu',
    titleZh: '在客厅劝妈妈去医院看病',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 Thượng · Bài 6 (我陪你去看病)',
    targetVocab: [
      { hanzi: '陪', pinyin: 'péi', meaningVi: 'đi cùng' },
      { hanzi: '看病', pinyin: 'kànbìng', meaningVi: 'khám bệnh' },
      { hanzi: '发烧', pinyin: 'fāshāo', meaningVi: 'sốt' },
      { hanzi: '检查', pinyin: 'jiǎnchá', meaningVi: 'kiểm tra' },
      { hanzi: '挂号', pinyin: 'guàhào', meaningVi: 'đăng ký khám' },
      { hanzi: '放心', pinyin: 'fàngxīn', meaningVi: 'yên tâm' },
    ],
    npcId: 'me',
    locationId: 'phong_khach',
    unlockExpCost: 60,
    rewardExp: 60,
    introVi:
      'Mẹ bị đau đầu và ho nhưng lại ngại phiền con cái, cứ định tự nghỉ ở nhà. Hãy vận dụng từ vựng HSK 4 Bài 6 để nhẹ nhàng thuyết phục và đồng hành cùng mẹ đi khám bệnh nhé!',
    turns: [
      {
        id: 'hsk4-b6-t1',
        npcLineZh:
          '妈没事，就是有点儿头疼、咳嗽，喝点儿热水睡一觉就好了，不用去医院花冤枉钱。',
        npcLinePinyin:
          'Mā méishì, jiùshì yǒudiǎnr tóuténg, késou, hē diǎnr rèshuǐ shuì yí jiào jiù hǎo le, búyòng qù yīyuàn huā yuānwangqián.',
        npcLineVi:
          'Mẹ không sao đâu, chỉ hơi đau đầu, ho một chút, uống nước ấm ngủ một giấc là khỏi thôi, không cần ra bệnh viện tốn tiền oan đâu.',
        contextHintVi:
          'Lo lắng chân thành khi thấy mẹ có thể bị “发烧” (sốt), chủ động xin nghỉ để “陪您去医院看病做检查”.',
        choices: [
          {
            id: 'hsk4-b6-t1-c1',
            textZh:
              '妈，您额头都发烫了，可能发烧了！小病不能拖，明天上午我请假陪您去医院看病做检查。',
            pinyin:
              'Mā, nín étóu dōu fātàng le, kěnéng fāshāo le! Xiǎobìng bù néng tuō, míngtiān shàngwǔ wǒ qǐngjià péi nín qù yīyuàn kànbìng zuò jiǎnchá.',
            meaningVi:
              'Mẹ ơi, trán mẹ nóng ran rồi, có thể bị sốt đấy ạ! Bệnh nhỏ không để kéo dài được, sáng mai con xin nghỉ phép đi cùng mẹ ra bệnh viện khám và kiểm tra nhé.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '傻孩子，你还专门为妈请假呀……不过听你这么关心我，妈心里暖暖的。',
            npcReplyPinyin:
              'Shǎ háizi, nǐ hái zhuānmén wèi mā qǐngjià ya…… búguò tīng nǐ zhème guānxīn wǒ, mā xīnlǐ nuǎnnuǎn de.',
            npcReplyVi:
              'Đứa ngốc này, con còn định xin nghỉ riêng vì mẹ nữa… cơ mà nghe con quan tâm thế, lòng mẹ ấm áp lắm.',
            feedbackVi:
              'Hiếu thảo, kiên quyết mà dịu dàng! Bám sát trọn vẹn Bài 6 “我陪你去看病” cùng “发烧、检查”.',
          },
          {
            id: 'hsk4-b6-t1-c2',
            textZh: '行吧，那您自己扛着，病重了别找我。',
            pinyin:
              'Xíng ba, nà nín zìjǐ kángzhe, bìngzhòng le bié zhǎo wǒ.',
            meaningVi:
              'Được thôi, vậy mẹ tự chịu đựng đi, bệnh nặng lên đừng gọi con.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '你这孩子怎么这么说话呢？妈也是怕耽误你才这么说的……',
            npcReplyPinyin:
              'Nǐ zhè háizi zěnme zhème shuōhuà ne? Mā yě shì pà dānwù nǐ cái zhème shuō de……',
            npcReplyVi:
              'Sao con lại ăn nói như thế? Mẹ cũng chỉ sợ làm phiền con mới nói vậy thôi mà…',
            feedbackVi:
              'Quá vô tâm và thiếu hiếu thảo khi mẹ đang mệt.',
          },
          {
            id: 'hsk4-b6-t1-c3',
            textZh: '头疼的话多吃两碗特辣麻辣烫就好了。',
            pinyin: 'Tóuténg de huà duō chī liǎng wǎn tèlā málàtàng jiù hǎo le.',
            meaningVi: 'Đau đầu thì ăn thêm hai bát mì cay siêu cay là khỏi ngay.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '咳嗽发烧还吃特辣？那嗓子不更疼了嘛，你可别乱开药方！',
            npcReplyPinyin:
              'Késou fāshāo hái chī tèlā? Nà sǎngzi bú gèng téng le ma, nǐ kě bié luàn kāi yàofāng!',
            npcReplyVi:
              'Ho với sốt mà ăn siêu cay á? Thế cổ họng chẳng đau hơn à, con đừng kê đơn bừa bãi thế!',
            feedbackVi:
              'Lời khuyên phản khoa học khi mẹ đang bị ho và sốt.',
          },
        ],
      },
      {
        id: 'hsk4-b6-t2',
        npcLineZh: '去医院排队挂号太麻烦了，还得耽误你半天时间……',
        npcLinePinyin:
          'Qù yīyuàn páiduì guàhào tài máfan le, hái děi dānwù nǐ bàntiān shíjiān……',
        npcLineVi:
          'Ra bệnh viện xếp hàng đăng ký khám phiền lắm, lại còn làm mất nửa ngày của con nữa…',
        contextHintVi:
          'Trấn an mẹ bằng “您放心”, giải thích cách “网上挂号” (đăng ký khám online) rất nhanh và nhấn mạnh sức khỏe của mẹ là quan trọng nhất.',
        choices: [
          {
            id: 'hsk4-b6-t2-c1',
            textZh:
              '您放心，现在用手机提前网上挂号特别快，不用排长队，您的健康比什么都重要！',
            pinyin:
              'Nín fàngxīn, xiànzài yòng shǒujī tíqián wǎngshàng guàhào tèbié kuài, búyòng pái chángduì, nín de jiànkāng bǐ shénme dōu zhòngyào!',
            meaningVi:
              'Mẹ yên tâm đi ạ, giờ đặt lịch khám online trước bằng điện thoại nhanh lắm, không phải xếp hàng dài đâu, sức khỏe của mẹ quan trọng hơn bất cứ thứ gì!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '现在手机还能提前挂号啊？真是越来越方便了，那妈妈就听你的安排！',
            npcReplyPinyin:
              'Xiànzài shǒujī hái néng tíqián guàhào a? Zhēn shì yuèláiyuè fāngbiàn le, nà māma jiù tīng nǐ de ānpái!',
            npcReplyVi:
              'Giờ điện thoại còn đăng ký khám trước được nữa à? Đúng là ngày càng tiện, vậy mẹ nghe theo sắp xếp của con nhé!',
            feedbackVi:
              'Giải tỏa trọn vẹn nỗi lo của mẹ bằng cách thiết thực (“网上挂号”) và câu nói ấm lòng (“您放心”).',
          },
          {
            id: 'hsk4-b6-t2-c2',
            textZh: '确实挺耽误时间的，要不您自己去排队吧。',
            pinyin:
              'Quèshí tǐng dānwù shíjiān de, yàobù nín zìjǐ qù páiduì ba.',
            meaningVi:
              'Đúng là khá mất thời gian thật, hay là mẹ tự đi xếp hàng nhé.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '行，那我就自己去，不用烦劳你了。',
            npcReplyPinyin:
              'Xíng, nà wǒ jiù zìjǐ qù, búyòng fánláo nǐ le.',
            npcReplyVi: 'Được rồi, vậy mẹ tự đi, không cần phiền con nữa.',
            feedbackVi:
              'Câu trả lời lạnh lùng khiến mẹ buồn lòng khi đang ốm.',
          },
          {
            id: 'hsk4-b6-t2-c3',
            textZh: '去医院不用挂号，直接去超市就行。',
            pinyin: 'Qù yīyuàn búyòng guàhào, zhíjiē qù chāoshì jiù xíng.',
            meaningVi:
              'Đi bệnh viện không cần đăng ký khám đâu, cứ đi thẳng ra siêu thị là được.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '看病怎么去超市呀？妈头已经够晕了，你别说糊涂话啦。',
            npcReplyPinyin:
              'Kànbìng zěnme qù chāoshì ya? Mā tóu yǐjīng gòu yūn le, nǐ bié shuō hútu huà la.',
            npcReplyVi:
              'Khám bệnh sao lại ra siêu thị hả con? Mẹ đã đủ chóng mặt rồi, con đừng nói linh tinh nữa.',
            feedbackVi:
              'Sai thực tế, lạc đề hoàn toàn.',
          },
        ],
      },
      {
        id: 'hsk4-b6-t3',
        npcLineZh: '那好吧，听你的。现在我有点儿困，先回房躺一会儿。',
        npcLinePinyin:
          'Nà hǎo ba, tīng nǐ de. Xiànzài wǒ yǒudiǎnr kùn, xiān huífáng tǎng yíhuìr.',
        npcLineVi:
          'Vậy được rồi, nghe con. Giờ mẹ hơi buồn ngủ, về phòng nằm nghỉ một lát trước nhé.',
        contextHintVi:
          'Chăm sóc chu đáo: rót nước ấm đặt đầu giường cho mẹ và giúp mẹ đặt xong lịch khám (“预约挂号”).',
        choices: [
          {
            id: 'hsk4-b6-t3-c1',
            textZh:
              '您快去休息吧，我去倒杯温水放在您床头，把预约挂号弄好再告诉您。',
            pinyin:
              'Nín kuài qù xiūxi ba, wǒ qù dào bēi wēnshuǐ fàng zài nín chuángtóu, bǎ yùyuē guàhào nònghǎo zài gàosu nín.',
            meaningVi:
              'Mẹ mau vào nghỉ đi ạ, con đi rót ly nước ấm đặt ở đầu giường mẹ, đặt xong lịch khám rồi con báo mẹ sau ạ.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '真贴心！儿子长大了，懂得照顾妈妈了，那我先眯一会儿。',
            npcReplyPinyin:
              'Zhēn tiēxīn! Érzi zhǎngdà le, dǒngde zhàogù māma le, nà wǒ xiān mī yíhuìr.',
            npcReplyVi:
              'Chu đáo quá! Con trai trưởng thành rồi, biết chăm sóc mẹ rồi, vậy mẹ chợp mắt một chút nhé.',
            feedbackVi:
              'Chu đáo trọn vẹn từ lời nói đến hành động! Hoàn thành xuất sắc tình huống HSK 4 Bài 6.',
          },
          {
            id: 'hsk4-b6-t3-c2',
            textZh: '睡什么睡，起来给我做晚饭！',
            pinyin: 'Shuì shénme shuì, qǐlái gěi wǒ zuò wǎnfàn!',
            meaningVi: 'Ngủ gì mà ngủ, dậy nấu bữa tối cho con đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '妈都发烧头疼了，你自己点个外卖或者煮碗面不行吗？',
            npcReplyPinyin:
              'Mā dōu fāshāo tóuténg le, nǐ zìjǐ diǎn ge wàimài huòzhě zhǔ wǎn miàn bù xíng ma?',
            npcReplyVi:
              'Mẹ đang sốt với đau đầu thế này, con tự đặt đồ ăn hay nấu bát mì không được sao?',
            feedbackVi:
              'Quá vô tâm khi mẹ đang ốm mà vẫn bắt mẹ nấu cơm.',
          },
          {
            id: 'hsk4-b6-t3-c3',
            textZh: '您睡觉的时候记得打开门放音乐。',
            pinyin: 'Nín shuìjiào de shíhou jìde dǎkāi mén fàng yīnyuè.',
            meaningVi: 'Lúc mẹ ngủ nhớ mở cửa bật nhạc nhé ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '头疼的时候最怕吵了，开着门放音乐我怎么睡得着呀？',
            npcReplyPinyin:
              'Tóuténg de shíhou zuì pà chǎo le, kāizhe mén fàng yīnyuè wǒ zěnme shuì de zháo ya?',
            npcReplyVi:
              'Đau đầu sợ nhất là ồn ào, mở cửa bật nhạc thì làm sao mẹ ngủ được hả con?',
            feedbackVi:
              'Lời khuyên kỳ quặc, trái ngược với nhu cầu nghỉ ngơi yên tĩnh của người đang bị đau đầu.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 7 — HSK 4 Thượng · Bài 7 & 8 (Bố × Ở quán ăn) — MỨC KHÓ
  // ===========================================================================
  {
    id: 'hsk4_b7_8_bo_quan_an',
    titleVi: 'Tâm sự với bố về áp lực công việc & cân bằng nghỉ ngơi',
    titleZh: '在饭馆和爸爸聊工作与放松',
    level: 'HSK4',
    difficulty: 'hard',
    lessonRef: 'HSK 4 Thượng · Bài 7 & 8 (在工作中学习 / 该放松时就放松)',
    targetVocab: [
      { hanzi: '积累', pinyin: 'jīlěi', meaningVi: 'tích lũy' },
      { hanzi: '经验', pinyin: 'jīngyàn', meaningVi: 'kinh nghiệm' },
      { hanzi: '压力', pinyin: 'yālì', meaningVi: 'áp lực' },
      { hanzi: '放松', pinyin: 'fàngsōng', meaningVi: 'thư giãn' },
      { hanzi: '效率', pinyin: 'xiàolǜ', meaningVi: 'hiệu suất' },
      { hanzi: '平衡', pinyin: 'pínghéng', meaningVi: 'cân bằng' },
    ],
    npcId: 'bo',
    locationId: 'quan_an',
    unlockExpCost: 80,
    rewardExp: 85,
    introVi:
      'Hai bố con đi ăn tối ở quán quen, bố nhận ra gần đây bạn thường xuyên tăng ca. Hãy trò chuyện thật chín chắn về cách tích lũy kinh nghiệm và cân bằng giữa nỗ lực với thư giãn (HSK 4 Bài 7 & 8).',
    turns: [
      {
        id: 'hsk4-b78-t1',
        npcLineZh:
          '最近看你天天加班，脸色都有点儿累。刚进新环境，工作上的压力是不是很大？',
        npcLinePinyin:
          'Zuìjìn kàn nǐ tiāntiān jiābān, liǎnsè dōu yǒudiǎnr lèi. Gāng jìn xīn huánjìng, gōngzuò shàng de yālì shì bu shì hěn dà?',
        npcLineVi:
          'Dạo này bố thấy con ngày nào cũng tăng ca, sắc mặt hơi mệt rồi. Mới vào môi trường mới, áp lực công việc lớn lắm đúng không?',
        contextHintVi:
          'Thừa nhận có chút áp lực (“压力”) nhưng giữ thái độ tích cực: “在工作中学习” là cách nhanh nhất để tích lũy kinh nghiệm (“积累经验”).',
        choices: [
          {
            id: 'hsk4-b78-t1-c1',
            textZh:
              '压力确实有一点儿，不过我觉得在工作中学习是最快积累经验的方式，趁年轻多锻炼挺值得的。',
            pinyin:
              'Yālì quèshí yǒu yìdiǎnr, búguò wǒ juéde zài gōngzuò zhōng xuéxí shì zuì kuài jīlěi jīngyàn de fāngshì, chèn niánqīng duō duànliàn tǐng zhíde de.',
            meaningVi:
              'Áp lực quả thực có một chút ạ, nhưng con thấy học ngay trong công việc là cách tích lũy kinh nghiệm nhanh nhất, nhân lúc còn trẻ rèn luyện nhiều rất đáng giá.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '你能有这种心态非常难得！把压力变成成长的动力，这才是真正的成熟。',
            npcReplyPinyin:
              'Nǐ néng yǒu zhèzhǒng xīntài fēicháng nándé! Bǎ yālì biànchéng chéngzhǎng de dònglì, zhè cái shì zhēnzhèng de chéngshú.',
            npcReplyVi:
              'Con có được tâm thế này thật đáng quý! Biến áp lực thành động lực trưởng thành, đó mới thực sự là sự chín chắn.',
            feedbackVi:
              'Rất trưởng thành và bám sát tinh thần Bài 7 “在工作中学习” cùng cụm đắt giá “积累经验、趁年轻多锻炼”!',
          },
          {
            id: 'hsk4-b78-t1-c2',
            textZh:
              '压力大得受不了，我明天就打算辞职在家天天玩，什么也不干。',
            pinyin:
              'Yālì dà de shòu bu liǎo, wǒ míngtiān jiù dǎsuàn cízhí zài jiā tiāntiān wán, shénme yě bú gàn.',
            meaningVi:
              'Áp lực lớn đến mức không chịu nổi nữa rồi, ngày mai con định nghỉ việc ở nhà chơi suốt ngày, chẳng làm gì cả.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '一遇到困难就想逃避可不行啊，换到哪儿工作都会有挑战的。',
            npcReplyPinyin:
              'Yì yùdào kùnnan jiù xiǎng táobì kě bù xíng a, huàndào nǎr gōngzuò dōu huì yǒu tiǎozhàn de.',
            npcReplyVi:
              'Hễ gặp khó khăn là muốn trốn tránh thì không được đâu con, chuyển sang đâu làm việc cũng đều có thử thách cả.',
            feedbackVi:
              'Phản ứng cực đoan, thiếu kiên trì trước thử thách mới.',
          },
          {
            id: 'hsk4-b78-t1-c3',
            textZh: '我一点儿压力也没有，因为我上班时间从来不干活。',
            pinyin:
              'Wǒ yìdiǎnr yālì yě méiyǒu, yīnwèi wǒ shàngbān shíjiān cónglái bú gànhuó.',
            meaningVi:
              'Con chẳng có chút áp lực nào cả, vì trong giờ làm việc con chưa bao giờ làm việc hết.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '那你天天加班都在干嘛呀？上班可不能糊弄事，要对得起自己的岗位！',
            npcReplyPinyin:
              'Nà nǐ tiāntiān jiābān dōu zài gànmá ya? Shàngbān kě bù néng hùnong shì, yào duìdeqǐ zìjǐ de gǎngwèi!',
            npcReplyVi:
              'Thế con tăng ca suốt ngày để làm gì? Đi làm không được đối phó, phải có trách nhiệm với công việc của mình chứ!',
            feedbackVi:
              'Thái độ thiếu trách nhiệm và mâu thuẫn với việc đang tăng ca.',
          },
        ],
      },
      {
        id: 'hsk4-b78-t2',
        npcLineZh:
          '有上进心爸爸很欣慰，但弦绷得太紧反而容易断，你觉得该怎么调整状态？',
        npcLinePinyin:
          'Yǒu shàngjìnxīn bàba hěn xīnwèi, dàn xián bēng de tài jǐn fǎn’ér róngyì duàn, nǐ juéde gāi zěnme tiáozhěng zhuàngtài?',
        npcLineVi:
          'Con có chí tiến thủ bố rất mừng, nhưng dây đàn căng quá lại dễ đứt, con thấy nên điều chỉnh trạng thái thế nào?',
        contextHintVi:
          'Dùng đúng châm ngôn Bài 8 “该放松时就放松” kết hợp lợi ích nâng cao “效率” (hiệu suất) khi biết nghỉ ngơi hợp lý.',
        choices: [
          {
            id: 'hsk4-b78-t2-c1',
            textZh:
              '您说得对，该努力时全力以赴，该放松时就放松，周末我打算去打球散步，这样下周工作效率反而更高。',
            pinyin:
              'Nín shuō de duì, gāi nǔlì shí quánlì-yǐfù, gāi fàngsōng shí jiù fàngsōng, zhōumò wǒ dǎsuàn qù dǎqiú sànbù, zhèyàng xiàzhōu gōngzuò xiàolǜ fǎn’ér gèng gāo.',
            meaningVi:
              'Bố nói đúng ạ, lúc cần cố gắng thì dốc hết sức, lúc cần thư giãn thì cứ thư giãn, cuối tuần con định đi đánh bóng và đi dạo, như vậy hiệu suất tuần sau ngược lại sẽ càng cao hơn.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '说得好！劳逸结合才能走得长远，周末打球也可以叫上你哥一起去活动活动！',
            npcReplyPinyin:
              'Shuō de hǎo! Láoyì-jiéhé cái néng zǒu de chángyuǎn, zhōumò dǎqiú yě kěyǐ jiàoshàng nǐ gē yìqǐ qù huódòng huódòng!',
            npcReplyVi:
              'Nói hay lắm! Biết kết hợp làm việc và nghỉ ngơi mới đi đường dài được, cuối tuần đi đánh bóng rủ thêm anh con đi vận động cùng nhé!',
            feedbackVi:
              'Cực kỳ thuyết phục! Bạn kết hợp nhuần nhuyễn Bài 8 “该放松时就放松” với “效率” và “反而”.',
          },
          {
            id: 'hsk4-b78-t2-c2',
            textZh: '放松就是浪费时间，我决定以后周末也全天熬夜加班。',
            pinyin:
              'Fàngsōng jiùshì làngfèi shíjiān, wǒ juédìng yǐhòu zhōumò yě quántiān áoyè jiābān.',
            meaningVi:
              'Thư giãn là lãng phí thời gian, con quyết định sau này cuối tuần cũng thức đêm tăng ca cả ngày.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '把身体熬垮了还谈什么事业？爸爸刚才说的话你可一点儿没听进去啊！',
            npcReplyPinyin:
              'Bǎ shēntǐ áokuǎ le hái tán shénme shìyè? Bàba gāngcái shuō de huà nǐ kě yìdiǎnr méi tīng jìnqù a!',
            npcReplyVi:
              'Thức đêm đến suy kiệt sức khỏe thì còn nói gì đến sự nghiệp? Lời bố vừa khuyên con chẳng nghe vào chút nào à!',
            feedbackVi:
              'Cố chấp bỏ ngoài tai lời nhắc nhở quan tâm sức khỏe của bố.',
          },
          {
            id: 'hsk4-b78-t2-c3',
            textZh: '只要把手机关机一个月，所有工作自然就会自动完成。',
            pinyin:
              'Zhǐyào bǎ shǒujī guānjī yí gè yuè, suǒyǒu gōngzuò zìrán jiù huì zìdòng wánchéng.',
            meaningVi:
              'Chỉ cần tắt nguồn điện thoại một tháng là mọi công việc sẽ tự động hoàn thành thôi ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '手机关机一个月，老板恐怕直接请你另谋高就啦！别说胡话了。',
            npcReplyPinyin:
              'Shǒujī guānjī yí gè yuè, lǎobǎn kǒngpà zhíjiē qǐng nǐ lìngmóu-gāojiù la! Bié shuō húhuà le.',
            npcReplyVi:
              'Tắt điện thoại một tháng chắc sếp mời con tìm chỗ khác luôn đấy! Đừng nói chuyện viển vông nữa.',
            feedbackVi:
              'Phi thực tế, không phải cách điều chỉnh trạng thái làm việc.',
          },
        ],
      },
      {
        id: 'hsk4-b78-t3',
        npcLineZh:
          '你能想明白工作和生活的平衡，爸爸就彻底放心了！来，多吃点儿菜，今晚这顿爸请客！',
        npcLinePinyin:
          'Nǐ néng xiǎng míngbai gōngzuò hé shēnghuó de pínghéng, bàba jiù chèdǐ fàngxīn le! Lái, duō chī diǎnr cài, jīnwǎn zhè dùn bà qǐngkè!',
        npcLineVi:
          'Con hiểu rõ sự cân bằng giữa công việc và cuộc sống như vậy bố hoàn toàn yên tâm rồi! Nào, ăn nhiều thức ăn vào, bữa tối nay bố đãi!',
        contextHintVi:
          'Bày tỏ lòng biết ơn vì sự đồng hành của bố và hẹn tháng sau lĩnh lương sẽ mời lại cả bố mẹ.',
        choices: [
          {
            id: 'hsk4-b78-t3-c1',
            textZh:
              '谢谢爸一直支持和提醒我！等下个月发了工资，换我请您和妈来这儿吃大餐！',
            pinyin:
              'Xièxie bà yìzhí zhīchí hé tíxǐng wǒ! Děng xià gè yuè fāle gōngzī, huàn wǒ qǐng nín hé mā lái zhèr chī dàcān!',
            meaningVi:
              'Con cảm ơn bố đã luôn ủng hộ và nhắc nhở con! Đợi tháng sau nhận lương, đến lượt con mời bố và mẹ ra đây ăn một bữa thật ngon nhé!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '好！爸爸和妈妈可就等着吃儿子请的大餐了！来，干杯！',
            npcReplyPinyin:
              'Hǎo! Bàba hé māma kě jiù děngzhe chī érzi qǐng de dàcān le! Lái, gānbēi!',
            npcReplyVi:
              'Được! Bố với mẹ sẽ chờ bữa thịnh soạn do con trai mời đấy nhé! Nào, cạn ly!',
            feedbackVi:
              'Biết ơn, ấm áp và đúng vai vế con cái trưởng thành! Hoàn hảo cho kịch bản Khó Bài 7 & 8.',
          },
          {
            id: 'hsk4-b78-t3-c2',
            textZh: '您请客太便宜了，下次得去最贵的五星级酒店。',
            pinyin:
              'Nín qǐngkè tài piányi le, xiàcì děi qù zuì guì de wǔxīngjí jiǔdiàn.',
            meaningVi:
              'Bố mời chỗ này rẻ quá, lần sau phải đi khách sạn năm sao đắt nhất cơ.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '吃饭重在一家人舒心，怎么能净挑贵的讲排场呢？',
            npcReplyPinyin:
              'Chīfàn zhòng zài yìjiārén shūxīn, zěnme néng jìng tiāo guì de jiǎng páichǎng ne?',
            npcReplyVi:
              'Ăn uống cốt ở sự ấm cúng của gia đình, sao lại cứ đòi chỗ đắt đỏ phô trương thế con?',
            feedbackVi:
              'Chê bai và đòi hỏi bố đi chỗ sang trọng là thiếu tinh tế.',
          },
          {
            id: 'hsk4-b78-t3-c3',
            textZh: '爸爸您别吃菜了，光喝白开水更有效率。',
            pinyin:
              'Bàba nín bié chīcài le, guāng hē báikāishuǐ gèng yǒu xiàolǜ.',
            meaningVi:
              'Bố đừng ăn thức ăn nữa, chỉ uống nước lọc thôi hiệu suất cao hơn ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，咱们来饭馆哪有光喝白开水的道理？快动筷子吧！',
            npcReplyPinyin:
              'Hāhā, zánmen lái fànguǎn nǎ yǒu guāng hē báikāishuǐ de dàolǐ? Kuài dòng kuàizi ba!',
            npcReplyVi:
              'Haha, ra quán ăn làm gì có chuyện chỉ uống nước lọc? Mau cầm đũa lên đi con!',
            feedbackVi:
              'Câu nói kỳ quặc, áp dụng từ “效率” sai hoàn toàn ngữ cảnh bữa cơm gia đình.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 8 — HSK 4 Thượng · Bài 10 (Tài xế Taxi × Ở trên xe) — MỨC KHÓ
  // ===========================================================================
  {
    id: 'hsk4_b10_taxi_tren_xe',
    titleVi: 'Trò chuyện trên xe về thời tiết & khí hậu hai miền',
    titleZh: '在车上和司机聊南北方气候差异',
    level: 'HSK4',
    difficulty: 'hard',
    lessonRef: 'HSK 4 Thượng · Bài 10 (南方不懂北方的冷)',
    targetVocab: [
      { hanzi: '气候', pinyin: 'qìhòu', meaningVi: 'khí hậu' },
      { hanzi: '暖气', pinyin: 'nuǎnqì', meaningVi: 'hệ thống sưởi' },
      { hanzi: '干燥', pinyin: 'gānzào', meaningVi: 'khô hanh' },
      { hanzi: '湿冷', pinyin: 'shīlěng', meaningVi: 'lạnh ẩm' },
      { hanzi: '差距', pinyin: 'chājù', meaningVi: 'khoảng cách / khác biệt' },
      { hanzi: '适应', pinyin: 'shìyìng', meaningVi: 'thích nghi' },
    ],
    npcId: 'tai_xe_taxi',
    locationId: 'tren_xe',
    unlockExpCost: 80,
    rewardExp: 85,
    introVi:
      'Ngồi taxi giữa mùa đông miền Bắc Trung Quốc, bác tài xế niềm nở bắt chuyện về sự khác biệt thú vị giữa cái lạnh miền Nam và miền Bắc (HSK 4 Bài 10). Hãy đối đáp thật tự nhiên và am hiểu nhé!',
    turns: [
      {
        id: 'hsk4-b10-t1',
        npcLineZh:
          '听口音你像是从南方来的吧？北方冬天一出门零下十几度，你刚来的时候是不是吓了一跳？',
        npcLinePinyin:
          'Tīng kǒuyīn nǐ xiàng shì cóng nánfāng lái de ba? Běifāng dōngtiān yì chūmén língxià shíjǐ dù, nǐ gāng lái de shíhou shì bu shì xiàle yí tiào?',
        npcLineVi:
          'Nghe giọng chắc cháu từ miền Nam lên đúng không? Mùa đông miền Bắc bước ra cửa là âm mười mấy độ, lúc mới tới cháu có bị giật mình không?',
        contextHintVi:
          'Bám đúng ý Bài 10 “南方人不太懂北方的冷” và chia sẻ trải nghiệm thú vị khi vào trong nhà có “暖气” (hệ thống sưởi).',
        choices: [
          {
            id: 'hsk4-b10-t1-c1',
            textZh:
              '确实，南方人一开始真不太懂北方的冷！不过到了室内发现有暖气，穿短袖都没问题，特别神奇。',
            pinyin:
              'Quèshí, nánfāngrén yì kāishǐ zhēn bú tài dǒng běifāng de lěng! Búguò dàole shìnèi fāxiàn yǒu nuǎnqì, chuān duǎnxiù dōu méi wèntí, tèbié shénqí.',
            meaningVi:
              'Đúng thật ạ, người miền Nam lúc đầu đúng là không hiểu nổi cái lạnh miền Bắc! Nhưng vào trong nhà mới thấy có hệ thống sưởi, mặc áo ngắn tay cũng không sao, kỳ diệu lắm ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哈哈说到点子上了！北方冬天全靠室内暖气，外面冻手冻脚，屋里还能吃冰棍儿呢！',
            npcReplyPinyin:
              'Hāhā shuōdào diǎnzi shàng le! Běifāng dōngtiān quán kào shìnèi nuǎnqì, wàimiàn dòngshǒu-dòngjiǎo, wūlǐ hái néng chī bīnggùnr ne!',
            npcReplyVi:
              'Haha nói trúng phóc luôn! Mùa đông miền Bắc toàn nhờ sưởi trong nhà, ngoài trời rét cóng tay chân mà trong phòng vẫn ăn kem que được đấy!',
            feedbackVi:
              'Rất tự nhiên và đậm chất văn hóa đời sống! Bám chuẩn Bài 10 “南方不懂北方的冷” cùng từ khóa “暖气”.',
          },
          {
            id: 'hsk4-b10-t1-c2',
            textZh: '北方冬天太糟糕了，我觉得根本不适合人类居住。',
            pinyin:
              'Běifāng dōngtiān tài zāogāo le, wǒ juéde gēnběn bú shìhé rénlèi jūzhù.',
            meaningVi:
              'Mùa đông miền Bắc tệ hại quá, cháu thấy hoàn toàn không thích hợp cho con người sống.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '话可不能这么说呀小伙子，北方冬天有雪景有暖气，各有各的好嘛！',
            npcReplyPinyin:
              'Huà kě bù néng zhème shuō ya xiǎohuǒzi, běifāng dōngtiān yǒu xuějǐng yǒu nuǎnqì, gè yǒu gè de hǎo ma!',
            npcReplyVi:
              'Đừng nói thế chứ chàng trai, mùa đông miền Bắc có cảnh tuyết có sưởi ấm, mỗi vùng có nét hay riêng mà!',
            feedbackVi:
              'Chê bai cực đoan vùng miền trước mặt tài xế địa phương là kém lịch sự.',
          },
          {
            id: 'hsk4-b10-t1-c3',
            textZh: '南方冬天比北方冷五十度，每天都下大雪。',
            pinyin:
              'Nánfāng dōngtiān bǐ běifāng lěng wǔshí dù, měitiān dōu xià dàxuě.',
            meaningVi:
              'Mùa đông miền Nam lạnh hơn miền Bắc 50 độ, ngày nào cũng có tuyết rơi dày.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '比北方还冷五十度？那不成南极啦？小伙子你记反了吧！',
            npcReplyPinyin:
              'Bǐ běifāng hái lěng wǔshí dù? Nà bù chéng Nánjí la? Xiǎohuǒzi nǐ jìfǎn le ba!',
            npcReplyVi:
              'Lạnh hơn miền Bắc 50 độ á? Thế thành Nam Cực rồi sao? Cháu nhớ ngược rồi đấy!',
            feedbackVi:
              'Sai kiến thức địa lý cơ bản về khí hậu Nam – Bắc.',
          },
        ],
      },
      {
        id: 'hsk4-b10-t2',
        npcLineZh:
          '哈哈，其实很多北方人去了南方也受不了那种没有暖气的湿冷呢！你平时怎么应对北方冬天干燥的气候？',
        npcLinePinyin:
          'Hāhā, qíshí hěnduō běifāngrén qùle nánfāng yě shòu bu liǎo nàzhǒng méiyǒu nuǎnqì de shīlěng ne! Nǐ píngshí zěnme yìngduì běifāng dōngtiān gānzào de qìhòu?',
        npcLineVi:
          'Haha, thực ra nhiều người miền Bắc vào Nam cũng chịu không nổi cái lạnh ẩm không có sưởi đâu! Bình thường cháu đối phó thế nào với khí hậu khô hanh mùa đông miền Bắc?',
        contextHintVi:
          'Chia sẻ kinh nghiệm sống thực tế (máy tạo ẩm, uống nước ấm, ăn hoa quả) và dùng đúng từ “气候、适应”.',
        choices: [
          {
            id: 'hsk4-b10-t2-c1',
            textZh:
              '我买了个加湿器放房间里，平时多喝温水、多吃水果，现在已经慢慢适应这里的气候了。',
            pinyin:
              'Wǒ mǎile ge jiāshīqì fàng fángjiān lǐ, píngshí duō hē wēnshuǐ, duō chī shuǐguǒ, xiànzài yǐjīng mànmàn shìyìng zhèlǐ de qìhòu le.',
            meaningVi:
              'Cháu mua một chiếc máy tạo ẩm đặt trong phòng, ngày thường uống nhiều nước ấm và ăn nhiều hoa quả, giờ cũng đã dần thích nghi với khí hậu ở đây rồi ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '加湿器加多喝水，太会照顾自己了！再过一冬，你就彻底成半个北方人喽！',
            npcReplyPinyin:
              'Jiāshīqì jiā duō hēshuǐ, tài huì zhàogù zìjǐ le! Zài guò yì dōng, nǐ jiù chèdǐ chéng bàn ge běifāngrén lou!',
            npcReplyVi:
              'Máy tạo ẩm cộng thêm uống nhiều nước, biết tự chăm sóc mình quá! Qua thêm một mùa đông nữa là cháu thành nửa người miền Bắc luôn rồi!',
            feedbackVi:
              'Rất thực tế và am hiểu đời sống! Dùng mượt mà cặp từ trọng tâm “适应” và “气候”.',
          },
          {
            id: 'hsk4-b10-t2-c2',
            textZh: '为了防止干燥，我每天往地板上泼十桶水。',
            pinyin:
              'Wèile fángzhǐ gānzào, wǒ měitiān wǎng dìbǎn shàng pō shí tǒng shuǐ.',
            meaningVi:
              'Để chống khô hanh, ngày nào cháu cũng tạt mười xô nước ra sàn nhà.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '泼十桶水？楼下邻居还不提着拖把上来找你呀，哈哈！',
            npcReplyPinyin:
              'Pō shí tǒng shuǐ? Lóuxià línjū hái bù tízhe tuōbǎ shànglái zhǎo nǐ ya, hāhā!',
            npcReplyVi:
              'Tạt mười xô nước á? Hàng xóm tầng dưới chẳng cầm cây lau nhà lên tìm cháu luôn à, haha!',
            feedbackVi:
              'Cách làm phi lý, không phù hợp với đời sống thực tế.',
          },
          {
            id: 'hsk4-b10-t2-c3',
            textZh: '我不想适应，下车我就买机票搬走。',
            pinyin: 'Wǒ bù xiǎng shìyìng, xiàchē wǒ jiù mǎi jīpiào bānzǒu.',
            meaningVi:
              'Cháu chẳng muốn thích nghi, xuống xe là cháu mua vé máy bay chuyển đi ngay.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '呃，那祝你一路顺风吧……',
            npcReplyPinyin: 'È, nà zhù nǐ yílù-shùnfēng ba……',
            npcReplyVi: 'Ờ, vậy chúc cháu thượng lộ bình an nhé…',
            feedbackVi:
              'Cục súc, cắt ngang bầu không khí trò chuyện cởi mở trên xe.',
          },
        ],
      },
      {
        id: 'hsk4-b10-t3',
        npcLineZh:
          '很有生活经验嘛！前面路口右转就到目的地了，外面风大，下车记得把围巾系好！',
        npcLinePinyin:
          'Hěn yǒu shēnghuó jīngyàn ma! Qiánmiàn lùkǒu yòuzhuǎn jiù dào mùdìdì le, wàimiàn fēng dà, xiàchē jìde bǎ wéijīn jìhǎo!',
        npcLineVi:
          'Rất có kinh nghiệm sống đấy! Ngã tư phía trước rẽ phải là tới nơi rồi, ngoài trời gió to lắm, xuống xe nhớ quấn khăn choàng kín vào nhé!',
        contextHintVi:
          'Cảm ơn sự chu đáo và câu chuyện vui vẻ của bác tài, chúc bác giữ ấm và đắt khách.',
        choices: [
          {
            id: 'hsk4-b10-t3-c1',
            textZh:
              '谢谢师傅的关心和一路上的好聊，您跑车也注意保暖，祝您生意兴隆！',
            pinyin:
              'Xièxie shīfu de guānxīn hé yílù shàng de hǎoliáo, nín pǎochē yě zhùyì bǎonuǎn, zhù nín shēngyi-xīnglóng!',
            meaningVi:
              'Cảm ơn bác tài đã quan tâm và trò chuyện vui vẻ suốt chặng đường, bác chạy xe cũng chú ý giữ ấm nhé, chúc bác làm ăn phát đạt ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哈哈承您吉言！慢走啊小伙子，祝你在北方生活越来越顺心！',
            npcReplyPinyin:
              'Hāhā chéng nín jíyán! Mànzǒu a xiǎohuǒzi, zhù nǐ zài běifāng shēnghuó yuèláiyuè shùnxīn!',
            npcReplyVi:
              'Haha cảm ơn lời chúc tốt đẹp của cháu! Đi cẩn thận nhé chàng trai, chúc cháu sống ở miền Bắc ngày càng thuận lợi!',
            feedbackVi:
              'Lịch sự, ấm áp và chuẩn mực giao tiếp bản xứ! Câu chúc “祝您生意兴隆” khiến bác tài cực kỳ vui vẻ.',
          },
          {
            id: 'hsk4-b10-t3-c2',
            textZh: '我冷不冷不用你操心，快点儿停靠边！',
            pinyin: 'Wǒ lěng bu lěng búyòng nǐ cāoxīn, kuàidiǎnr tíng kàobiān!',
            meaningVi: 'Cháu lạnh hay không không cần ông lo, mau tấp vào lề đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '行，靠边停好了，请带好随身物品下车吧。',
            npcReplyPinyin:
              'Xíng, kàobiān tínghǎo le, qǐng dàihǎo suíshēn wùpǐn xiàchē ba.',
            npcReplyVi:
              'Được, xe tấp lề xong rồi, mời anh mang theo đồ cá nhân xuống xe.',
            feedbackVi:
              'Thô lỗ với lời dặn dò đầy thiện chí của bác tài xế.',
          },
          {
            id: 'hsk4-b10-t3-c3',
            textZh: '围巾是用来擦车窗的，不能戴在脖子上。',
            pinyin:
              'Wéijīn shì yònglái cā chēchuāng de, bù néng dài zài bózi shàng.',
            meaningVi:
              'Khăn choàng là để lau cửa kính xe chứ không được quàng lên cổ ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，拿围巾擦车窗那多可惜呀，快戴在脖子上挡风吧！',
            npcReplyPinyin:
              'Hāhā, ná wéijīn cā chēchuāng nà duō kěxī ya, kuài dài zài bózi shàng dǎngfēng ba!',
            npcReplyVi:
              'Haha, lấy khăn choàng lau kính xe thì phí quá, mau quàng lên cổ chắn gió đi cháu!',
            feedbackVi:
              'Câu nói vô nghĩa, không đúng công dụng của khăn choàng cổ.',
          },
        ],
      },
    ],
  },
];
