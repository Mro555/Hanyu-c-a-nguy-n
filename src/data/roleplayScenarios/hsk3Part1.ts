import { RoleplayScenario } from '../../types/roleplayGame';

/**
 * Đợt 2/6 — Kho truyện HSK 3 (Bài 1–9), Nhóm Gia đình (8 kịch bản hoàn chỉnh).
 * Bám sát bài khóa, từ vựng và cấu trúc ngữ pháp HSK 3 (3.0).
 */
export const HSK3_PART1_SCENARIOS: RoleplayScenario[] = [
  // ===========================================================================
  // KỊCH BẢN 1 — HSK 3 · Bài 1 (Anh trai × Trên xe)
  // ===========================================================================
  {
    id: 'hsk3_b1_anh_san_bay',
    titleVi: 'Anh trai ra sân bay đón',
    titleZh: '哥哥去机场接我',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 1 (我们去机场接你们)',
    targetVocab: [
      { hanzi: '机场', pinyin: 'jīchǎng', meaningVi: 'sân bay' },
      { hanzi: '接', pinyin: 'jiē', meaningVi: 'đón' },
      { hanzi: '行李', pinyin: 'xíngli', meaningVi: 'hành lý' },
      { hanzi: '护照', pinyin: 'hùzhào', meaningVi: 'hộ chiếu' },
      { hanzi: '着急', pinyin: 'zháojí', meaningVi: 'vội, lo lắng' },
      { hanzi: '重要', pinyin: 'zhòngyào', meaningVi: 'quan trọng' },
    ],
    npcId: 'anh',
    locationId: 'tren_xe',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Bạn vừa đáp chuyến bay trở về và anh trai lái xe ra tận sân bay đón. Hãy trò chuyện tự nhiên trên xe và kiểm tra kỹ giấy tờ, hành lý nhé!',
    turns: [
      {
        id: 'hsk3-b1-t1',
        npcLineZh: '刚下飞机累不累？你的箱子和行李都放好了吗？',
        npcLinePinyin:
          'Gāng xià fēijī lèi bu lèi? Nǐ de xiāngzi hé xíngli dōu fàng hǎo le ma?',
        npcLineVi:
          'Vừa xuống máy bay có mệt không? Vali và hành lý của em đã cất gọn hết chưa?',
        contextHintVi:
          'Đáp lại lịch sự, xác nhận hành lý đã ổn và cảm ơn anh trai đã ra sân bay đón (“机场、接、行李”).',
        choices: [
          {
            id: 'hsk3-b1-t1-c1',
            textZh: '不太累，行李都放好了，谢谢哥专门来机场接我！',
            pinyin:
              'Bú tài lèi, xíngli dōu fàng hǎo le, xièxie gē zhuānmén lái jīchǎng jiē wǒ!',
            meaningVi:
              'Không mệt lắm ạ, hành lý cất gọn hết rồi, cảm ơn anh đã cất công ra sân bay đón em!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '客气什么，咱们是亲兄弟嘛！系好安全带，准备出发啦。',
            npcReplyPinyin:
              'Kèqi shénme, zánmen shì qīn xiōngdì ma! Jì hǎo ānquándài, zhǔnbèi chūfā la.',
            npcReplyVi:
              'Khách sáo gì chứ, anh em ruột thịt mà! Thắt dây an toàn đi, chuẩn bị xuất phát nào.',
            feedbackVi:
              'Rất lễ phép và tự nhiên! Bạn đã vận dụng chuẩn các từ trọng tâm “行李、机场、接”.',
          },
          {
            id: 'hsk3-b1-t1-c2',
            textZh: '今天天气很热，我想去买新衣服。',
            pinyin: 'Jīntiān tiānqì hěn rè, wǒ xiǎng qù mǎi xīn yīfu.',
            meaningVi: 'Thời tiết hôm nay nóng lắm, em muốn đi mua quần áo mới.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '啊？我问你行李放好了没有，怎么突然说到买衣服了？',
            npcReplyPinyin:
              'A? Wǒ wèn nǐ xíngli fàng hǎo le méiyǒu, zěnme tūrán shuō dào mǎi yīfu le?',
            npcReplyVi:
              'Ủa? Anh đang hỏi hành lý cất gọn chưa mà sao tự nhiên lại nói sang chuyện mua quần áo thế?',
            feedbackVi:
              'Câu trả lời lạc hoàn toàn chủ đề anh trai đang hỏi về chuyến bay và hành lý.',
          },
          {
            id: 'hsk3-b1-t1-c3',
            textZh: '你怎么才来？快点儿开车吧！',
            pinyin: 'Nǐ zěnme cái lái? Kuài diǎnr kāichē ba!',
            meaningVi: 'Sao giờ anh mới tới? Mau lái xe nhanh lên đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我早就到机场等你了！刚见面别这么急躁嘛。',
            npcReplyPinyin:
              'Wǒ zǎo jiù dào jīchǎng děng nǐ le! Gāng jiànmiàn bié zhème jízào ma.',
            npcReplyVi:
              'Anh ra sân bay đợi em từ sớm rồi đấy! Mới gặp nhau đừng cộc cằn thế chứ.',
            feedbackVi:
              'Cách nói này cộc lốc và thiếu tôn trọng khi anh trai đã mất công lái xe ra đón bạn.',
          },
        ],
      },
      {
        id: 'hsk3-b1-t2',
        npcLineZh: '别着急，出发前再查一下，护照和重要的东西都带齐了吗？',
        npcLinePinyin:
          'Bié zháojí, chūfā qián zài chá yíxià, hùzhào hé zhòngyào de dōngxi dōu dài qí le ma?',
        npcLineVi:
          'Đừng vội, trước khi đi kiểm tra lại một chút, hộ chiếu và những đồ quan trọng đã mang đủ chưa?',
        contextHintVi:
          'Xác nhận đã giữ kỹ “护照” (hộ chiếu) vì nó rất “重要” (quan trọng).',
        choices: [
          {
            id: 'hsk3-b1-t2-c1',
            textZh: '都放进包里了，护照这么重要，我一直拿在手里呢。',
            pinyin:
              'Dōu fàng jìn bāo lǐ le, hùzhào zhème zhòngyào, wǒ yìzhí ná zài shǒu lǐ ne.',
            meaningVi:
              'Đều cất vào túi hết rồi ạ, hộ chiếu quan trọng như vậy nên em luôn cầm ở tay đây.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '那就放心了！出门在外，证件一定要保管好。',
            npcReplyPinyin:
              'Nà jiù fàngxīn le! Chūmén zàiwài, zhèngjiàn yídìng yào bǎoguǎn hǎo.',
            npcReplyVi:
              'Thế thì yên tâm rồi! Đi ra ngoài thì giấy tờ nhất định phải cất giữ cẩn thận.',
            feedbackVi:
              'Chuẩn ngữ cảnh! Bạn dùng tự nhiên cặp từ “护照” và “重要” kèm bổ ngữ kết quả “放进包里了”.',
          },
          {
            id: 'hsk3-b1-t2-c2',
            textZh: '护照不重要，忘在机场也没关系。',
            pinyin: 'Hùzhào bú zhòngyào, wàng zài jīchǎng yě méi guānxi.',
            meaningVi: 'Hộ chiếu không quan trọng đâu, quên ở sân bay cũng chẳng sao.',
            isCorrect: false,
            npcExpression: 'surprised',
            npcReplyZh: '什么？！护照丢了可麻烦大了，快仔细找找！',
            npcReplyPinyin:
              'Shénme?! Hùzhào diū le kě máfan dà le, kuài zǐxì zhǎozhao!',
            npcReplyVi:
              'Cái gì?! Mất hộ chiếu là rắc rối to đấy, mau kiểm tra kỹ lại xem nào!',
            feedbackVi:
              'Sai thực tế nghiêm trọng: hộ chiếu là giấy tờ tùy thân cực kỳ quan trọng khi đi máy bay.',
          },
          {
            id: 'hsk3-b1-t2-c3',
            textZh: '我刚才吃了一碗面条，很饱。',
            pinyin: 'Wǒ gāngcái chī le yì wǎn miàntiáo, hěn bǎo.',
            meaningVi: 'Lúc nãy em ăn một bát mì rồi, no lắm.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哥在提醒你检查护照呢，吃面条和护照有什么关系呀？',
            npcReplyPinyin:
              'Gē zài tíxǐng nǐ jiǎnchá hùzhào ne, chī miàntiáo hé hùzhào yǒu shénme guānxi ya?',
            npcReplyVi:
              'Anh đang nhắc em kiểm tra hộ chiếu mà, ăn mì liên quan gì tới hộ chiếu đâu?',
            feedbackVi:
              'Câu trả lời lệch hoàn toàn ngữ cảnh kiểm tra giấy tờ trước khi rời sân bay.',
          },
        ],
      },
      {
        id: 'hsk3-b1-t3',
        npcLineZh: '咱们先回家休息，还是先去吃点儿东西？',
        npcLinePinyin: 'Zánmen xiān huí jiā xiūxi, háishi xiān qù chī diǎnr dōngxi?',
        npcLineVi: 'Anh em mình về nhà nghỉ trước, hay đi ăn chút gì đó trước?',
        contextHintVi:
          'Chọn phương án ấm áp tình cảm gia đình, nhắc đến việc về cất “行李” và gặp bố mẹ.',
        choices: [
          {
            id: 'hsk3-b1-t3-c1',
            textZh: '先回家放行李吧，爸妈肯定也在家等我们呢。',
            pinyin:
              'Xiān huí jiā fàng xíngli ba, bàmā kěndìng yě zài jiā děng wǒmen ne.',
            meaningVi: 'Về nhà cất hành lý trước anh ạ, bố mẹ chắc cũng đang đợi mình ở nhà đấy.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '说得对！妈一大早就去买菜了，说要给你做顿好吃的。',
            npcReplyPinyin:
              'Shuō de duì! Mā yí dàzǎo jiù qù mǎicài le, shuō yào gěi nǐ zuò dùn hǎochī de.',
            npcReplyVi:
              'Đúng rồi đấy! Mẹ đi chợ từ sáng sớm, bảo sẽ nấu một bữa thật ngon cho em.',
            feedbackVi:
              'Ấm áp và rất khéo léo! Vừa hợp tình huống vừa thể hiện sự quan tâm tới bố mẹ ở nhà.',
          },
          {
            id: 'hsk3-b1-t3-c2',
            textZh: '你别管我，让我在这里下车吧。',
            pinyin: 'Nǐ bié guǎn wǒ, ràng wǒ zài zhèlǐ xiàchē ba.',
            meaningVi: 'Anh đừng quản em, cho em xuống xe ở đây đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '这还在机场高速路上呢，怎么能随便下车？别闹脾气了。',
            npcReplyPinyin:
              'Zhè hái zài jīchǎng gāosùlù shàng ne, zěnme néng suíbiàn xiàchē? Bié nào píqi le.',
            npcReplyVi:
              'Đang trên đường cao tốc sân bay đấy, sao tự tiện xuống xe được? Đừng dỗi vô cớ chứ.',
            feedbackVi:
              'Phản ứng vô lý và thiếu thiện chí khi anh trai đang hỏi ý kiến rất chu đáo.',
          },
          {
            id: 'hsk3-b1-t3-c3',
            textZh: '机场离这里有十个小时。',
            pinyin: 'Jīchǎng lí zhèlǐ yǒu shí gè xiǎoshí.',
            meaningVi: 'Sân bay cách đây mười tiếng đồng hồ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '咱们现在就在机场门口呀，哪有十个小时？你坐飞机坐糊涂了吧！',
            npcReplyPinyin:
              'Zánmen xiànzài jiù zài jīchǎng ménkǒu ya, nǎ yǒu shí gè xiǎoshí? Nǐ zuò fēijī zuò hútu le ba!',
            npcReplyVi:
              'Mình đang ở ngay cổng sân bay đây mà, đâu ra mười tiếng? Em đi máy bay say quá à!',
            feedbackVi:
              'Câu trả lời vô nghĩa trong ngữ cảnh chọn giữa “về nhà trước” hay “đi ăn trước”.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 2 — HSK 3 · Bài 2 (Em gái × Quán mì cay)
  // ===========================================================================
  {
    id: 'hsk3_b2_em_gai_mi_cay',
    titleVi: 'Gọi món ở quán mì cay cùng em gái',
    titleZh: '和妹妹在麻辣烫店点菜',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 2 (你们想吃什么就点什么)',
    targetVocab: [
      { hanzi: '菜单', pinyin: 'càidān', meaningVi: 'thực đơn' },
      { hanzi: '点菜', pinyin: 'diǎncài', meaningVi: 'gọi món' },
      { hanzi: '碗', pinyin: 'wǎn', meaningVi: 'bát' },
      { hanzi: '尝', pinyin: 'cháng', meaningVi: 'nếm thử' },
      { hanzi: '筷子', pinyin: 'kuàizi', meaningVi: 'đũa' },
      { hanzi: '饮料', pinyin: 'yǐnliào', meaningVi: 'đồ uống' },
      { hanzi: '渴', pinyin: 'kě', meaningVi: 'khát' },
    ],
    npcId: 'em_gai',
    locationId: 'quan_mi_cay',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Tan học, em gái hào hứng dẫn bạn tới quán mì cay quen thuộc. Hãy cùng em gọi món, nếm thử hương vị và chọn thêm đồ uống giải cay nhé!',
    turns: [
      {
        id: 'hsk3-b2-t1',
        npcLineZh: '哥，菜单在这儿！今天你想吃什么就点什么，别客气！',
        npcLinePinyin:
          'Gē, càidān zài zhèr! Jīntiān nǐ xiǎng chī shénme jiù diǎn shénme, bié kèqi!',
        npcLineVi:
          'Anh ơi, thực đơn ở đây nè! Hôm nay anh muốn ăn gì cứ gọi thoải mái, đừng khách sáo nhé!',
        contextHintVi:
          'Gọi một “碗” (bát) mì yêu thích và nhờ em lấy giúp đôi “筷子” (đũa).',
        choices: [
          {
            id: 'hsk3-b2-t1-c1',
            textZh: '我要一碗微辣的牛肉面，你帮我拿双筷子吧。',
            pinyin:
              'Wǒ yào yì wǎn wēilà de niúròumiàn, nǐ bāng wǒ ná shuāng kuàizi ba.',
            meaningVi: 'Anh lấy một bát mì bò ít cay, em lấy giúp anh đôi đũa nhé.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '好嘞！我再去点一份鱼丸和青菜，咱们一起分着吃！',
            npcReplyPinyin:
              'Hǎolei! Wǒ zài qù diǎn yí fèn yúwán hé qīngcài, zánmen yìqǐ fēnzhe chī!',
            npcReplyVi:
              'Ok luôn! Em gọi thêm một phần cá viên và rau xanh nữa, hai anh em mình ăn chung nhé!',
            feedbackVi:
              'Chính xác! Bạn gọi món rất tự nhiên và dùng chuẩn lượng từ “一碗” (một bát) cùng “双筷子” (đôi đũa).',
          },
          {
            id: 'hsk3-b2-t1-c2',
            textZh: '我不需要菜单，我要买一张飞机票。',
            pinyin: 'Wǒ bù xūyào càidān, wǒ yào mǎi yì zhāng fēijīpiào.',
            meaningVi: 'Anh không cần thực đơn, anh muốn mua một tấm vé máy bay.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哥你在说什么呀？这里是麻辣烫店，可不卖飞机票哦！',
            npcReplyPinyin:
              'Gē nǐ zài shuō shénme ya? Zhèlǐ shì málàtàng diàn, kě bú mài fēijīpiào o!',
            npcReplyVi:
              'Anh đang nói gì vậy? Đây là quán mì cay mà, đâu có bán vé máy bay đâu!',
            feedbackVi:
              'Lệch hoàn toàn địa điểm: đang ở quán mì cay gọi món, không phải nơi mua vé máy bay.',
          },
          {
            id: 'hsk3-b2-t1-c3',
            textZh: '这里的东西太难吃了，我什么都不点。',
            pinyin: 'Zhèlǐ de dōngxi tài nánchī le, wǒ shénme dōu bù diǎn.',
            meaningVi: 'Đồ ở đây dở ẹt, anh chẳng gọi món nào hết.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼，你都还没尝呢就说难吃，好不容易带你来一次！',
            npcReplyPinyin:
              'Hēng, nǐ dōu hái méi cháng ne jiù shuō nánchī, hǎobùróngyì dài nǐ lái yí cì!',
            npcReplyVi:
              'Hứ, anh còn chưa ăn thử mà đã chê dở rồi, khó khăn lắm em mới rủ anh đi một lần đấy!',
            feedbackVi:
              'Câu nói làm em gái cụt hứng. Hãy vui vẻ gọi món cùng em nhé!',
          },
        ],
      },
      {
        id: 'hsk3-b2-t2',
        npcLineZh: '面来了！你快尝一尝，这个汤是不是太辣了？',
        npcLinePinyin: 'Miàn lái le! Nǐ kuài cháng yì cháng, zhège tāng shì bu shì tài là le?',
        npcLineVi: 'Mì ra rồi! Anh mau nếm thử xem, nước dùng này có cay quá không?',
        contextHintVi:
          'Nhận xét hương vị thật tự nhiên sau khi “尝” (nếm thử) bát mì nóng hổi.',
        choices: [
          {
            id: 'hsk3-b2-t2-c1',
            textZh: '嗯，味道真不错，有点儿辣，但我挺喜欢的！',
            pinyin: 'Ng, wèidào zhēn búcuò, yǒudiǎnr là, dàn wǒ tǐng xǐhuan de!',
            meaningVi: 'Ừm, mùi vị ngon thật đấy, hơi cay một chút nhưng anh khá thích!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '我就知道你会喜欢！这家店的汤底特别香。',
            npcReplyPinyin:
              'Wǒ jiù zhīdào nǐ huì xǐhuan! Zhè jiā diàn de tāngdǐ tèbié xiāng.',
            npcReplyVi: 'Em biết ngay là anh sẽ thích mà! Nước dùng của quán này thơm cực kỳ luôn.',
            feedbackVi:
              'Phản hồi rất tự nhiên! Cấu trúc “有点儿 + Tính từ” (hơi cay) và “挺……的” (khá là...) dùng cực chuẩn.',
          },
          {
            id: 'hsk3-b2-t2-c2',
            textZh: '这双筷子太大了，我穿不上。',
            pinyin: 'Zhè shuāng kuàizi tài dà le, wǒ chuān bú shàng.',
            meaningVi: 'Đôi đũa này to quá, anh không mặc vào được.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，筷子是拿来夹菜的，怎么能“穿”呢？哥太逗了！',
            npcReplyPinyin:
              'Hāhā, kuàizi shì nálái jiā cài de, zěnme néng "chuān" ne? Gē tài dòu le!',
            npcReplyVi:
              'Haha, đũa dùng để gắp thức ăn chứ sao lại “mặc” được? Anh hài thật đấy!',
            feedbackVi:
              'Dùng sai động từ: “穿” dùng cho quần áo/giày dép, không dùng cho “筷子” (đũa).',
          },
          {
            id: 'hsk3-b2-t2-c3',
            textZh: '我不想尝，你自己全吃了吧。',
            pinyin: 'Wǒ bù xiǎng cháng, nǐ zìjǐ quán chī le ba.',
            meaningVi: 'Anh không muốn nếm đâu, em tự ăn hết đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我一个人哪吃得完两碗呀，快拿起筷子吃吧！',
            npcReplyPinyin:
              'Wǒ yígè rén nǎ chī de wán liǎng wǎn ya, kuài ná qǐ kuàizi chī ba!',
            npcReplyVi:
              'Một mình em sao ăn hết hai bát được, anh mau cầm đũa lên ăn đi chứ!',
            feedbackVi:
              'Cách đáp lời cộc lốc khiến buổi đi ăn cùng em gái kém vui.',
          },
        ],
      },
      {
        id: 'hsk3-b2-t3',
        npcLineZh: '吃了这么多辣的，我有点儿渴了，我们点两杯饮料吧？',
        npcLinePinyin:
          'Chī le zhème duō là de, wǒ yǒudiǎnr kě le, wǒmen diǎn liǎng bēi yǐnliào ba?',
        npcLineVi: 'Ăn nhiều đồ cay quá, em hơi khát rồi, mình gọi hai ly đồ uống nhé?',
        contextHintVi:
          'Đồng ý gọi “饮料” (đồ uống) mát lạnh để giải cay và giải “渴” (khát).',
        choices: [
          {
            id: 'hsk3-b2-t3-c1',
            textZh: '好啊，来两杯冰绿茶吧，喝点儿饮料就没那么辣了。',
            pinyin:
              'Hǎo a, lái liǎng bēi bīng lǜchá ba, hē diǎnr yǐnliào jiù méi nàme là le.',
            meaningVi: 'Được đấy, gọi hai ly trà xanh đá nhé, uống chút đồ uống sẽ đỡ cay ngay.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '太懂我啦！喝完冰绿茶简直太爽了，谢谢哥请客！',
            npcReplyPinyin:
              'Tài dǒng wǒ la! Hē wán bīng lǜchá jiǎnzhí tài shuǎng le, xièxie gē qǐngkè!',
            npcReplyVi:
              'Anh hiểu ý em quá đi! Uống trà xanh đá vào đúng là đã thật, cảm ơn anh khao nha!',
            feedbackVi:
              'Rất chu đáo! Cách gọi “来两杯……” và dùng từ “饮料” đúng chuẩn khẩu ngữ đời sống Trung Quốc.',
          },
          {
            id: 'hsk3-b2-t3-c2',
            textZh: '渴了就忍着，不要喝饮料。',
            pinyin: 'Kě le jiù rěnzhe, búyào hē yǐnliào.',
            meaningVi: 'Khát thì nhịn đi, đừng uống nước ngọt.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哥你也太小气了吧，吃这么辣还不让人喝水！',
            npcReplyPinyin:
              'Gē nǐ yě tài xiǎoqi le ba, chī zhème là hái bú ràng rén hēshuǐ!',
            npcReplyVi: 'Anh ki bo quá đấy, ăn cay thế này mà không cho người ta uống nước!',
            feedbackVi:
              'Câu trả lời hơi khô khan và thiếu quan tâm tới em gái đang ăn cay.',
          },
          {
            id: 'hsk3-b2-t3-c3',
            textZh: '你饿了就去打扫房间吧。',
            pinyin: 'Nǐ è le jiù qù dǎsǎo fángjiān ba.',
            meaningVi: 'Em đói thì đi dọn dẹp phòng đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '我是渴了不是饿了，而且咱们现在在饭馆里怎么打扫房间呀？',
            npcReplyPinyin:
              'Wǒ shì kě le búshì è le, érqiě zánmen xiànzài zài fànguǎn lǐ zěnme dǎsǎo fángjiān ya?',
            npcReplyVi:
              'Em khát chứ đâu có đói, với lại mình đang ở quán ăn sao dọn phòng được?',
            feedbackVi:
              'Lệch cả từ vựng (“渴” khác “饿”) lẫn bối cảnh đang ở quán mì cay.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 3 — HSK 3 · Bài 3 (Bố × Phòng khách)
  // ===========================================================================
  {
    id: 'hsk3_b3_bo_phong_khach',
    titleVi: 'Bàn với bố chuyện khu chung cư mới',
    titleZh: '在客厅和爸爸聊新小区',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 3 (这个小区挺好的)',
    targetVocab: [
      { hanzi: '小区', pinyin: 'xiǎoqū', meaningVi: 'khu chung cư, tiểu khu' },
      { hanzi: '搬家', pinyin: 'bānjiā', meaningVi: 'chuyển nhà' },
      { hanzi: '楼', pinyin: 'lóu', meaningVi: 'tòa nhà, lầu' },
      { hanzi: '层', pinyin: 'céng', meaningVi: 'tầng' },
      { hanzi: '打扫', pinyin: 'dǎsǎo', meaningVi: 'dọn dẹp' },
      { hanzi: '灯', pinyin: 'dēng', meaningVi: 'đèn' },
      { hanzi: '银行卡', pinyin: 'yínhángkǎ', meaningVi: 'thẻ ngân hàng' },
    ],
    npcId: 'bo',
    locationId: 'phong_khach',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Gia đình bạn sắp chuyển sang căn hộ mới. Buổi tối ở phòng khách, bố hỏi cảm nhận của bạn về khu chung cư và phân công chuẩn bị cho ngày chuyển nhà.',
    turns: [
      {
        id: 'hsk3-b3-t1',
        npcLineZh: '今天去看了新房子，你觉得那个小区怎么样？',
        npcLinePinyin: 'Jīntiān qù kàn le xīn fángzi, nǐ juéde nàge xiǎoqū zěnmeyàng?',
        npcLineVi: 'Hôm nay đi xem nhà mới rồi, con thấy khu chung cư đó thế nào?',
        contextHintVi:
          'Dùng mẫu câu “那个小区挺好的” (khu chung cư đó khá ổn) và nêu ưu điểm môi trường, tiện ích.',
        choices: [
          {
            id: 'hsk3-b3-t1-c1',
            textZh: '那个小区挺好的，环境很安静，离超市也很近。',
            pinyin:
              'Nàge xiǎoqū tǐng hǎo de, huánjìng hěn ānjìng, lí chāoshì yě hěn jìn.',
            meaningVi: 'Khu chung cư đó khá tốt ạ, không gian yên tĩnh và cũng rất gần siêu thị.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '我也这么觉得，楼下还有小公园，以后晚饭后可以去散步。',
            npcReplyPinyin:
              'Wǒ yě zhème juéde, lóuxià hái yǒu xiǎo gōngyuán, yǐhòu wǎnfàn hòu kěyǐ qù sànbù.',
            npcReplyVi:
              'Bố cũng thấy vậy, dưới tòa nhà còn có công viên nhỏ, sau này ăn tối xong có thể đi dạo.',
            feedbackVi:
              'Tuyệt vời! Bạn bám chuẩn mẫu câu Bài 3 “挺好的” và diễn đạt rõ ràng hai ưu điểm của “小区”.',
          },
          {
            id: 'hsk3-b3-t1-c2',
            textZh: '那个小区很好吃，我吃了两碗。',
            pinyin: 'Nàge xiǎoqū hěn hǎochī, wǒ chī le liǎng wǎn.',
            meaningVi: 'Khu chung cư đó rất ngon, con ăn tận hai bát.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '小区是住人的地方，怎么能“吃两碗”呢？',
            npcReplyPinyin: 'Xiǎoqū shì zhù rén de dìfang, zěnme néng "chī liǎng wǎn" ne?',
            npcReplyVi: 'Khu chung cư là nơi để ở, sao lại “ăn hai bát” được con?',
            feedbackVi:
              'Dùng sai từ vựng: “小区” là khu dân cư/chung cư, không đi với tính từ “好吃”.',
          },
          {
            id: 'hsk3-b3-t1-c3',
            textZh: '我没看，搬不搬家跟我没关系。',
            pinyin: 'Wǒ méi kàn, bān bu bānjiā gēn wǒ méi guānxi.',
            meaningVi: 'Con không xem, chuyển nhà hay không chẳng liên quan tới con.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '搬家是全家的事，你怎么能这么不关心呢？',
            npcReplyPinyin: 'Bānjiā shì quánjiā de shì, nǐ zěnme néng zhème bù guānxīn ne?',
            npcReplyVi: 'Chuyển nhà là chuyện chung của cả gia đình, sao con thờ ơ như vậy được?',
            feedbackVi:
              'Thái độ thiếu tôn trọng và thờ ơ với việc chung của gia đình khiến bố không vui.',
          },
        ],
      },
      {
        id: 'hsk3-b3-t2',
        npcLineZh: '新家在六层，周末搬家以后，客厅和房间都要好好打扫一下。',
        npcLinePinyin:
          'Xīn jiā zài liù céng, zhōumò bānjiā yǐhòu, kètīng hé fángjiān dōu yào hǎohāo dǎsǎo yíxià.',
        npcLineVi:
          'Nhà mới ở tầng sáu, cuối tuần chuyển nhà xong thì phòng khách và các phòng đều cần dọn dẹp cẩn thận.',
        contextHintVi:
          'Chủ động nhận việc giúp bố “打扫” (dọn dẹp) và kiểm tra hệ thống “灯” (đèn) trong nhà.',
        choices: [
          {
            id: 'hsk3-b3-t2-c1',
            textZh: '没问题，爸！周末我来帮忙打扫客厅，再检查一下家里的灯。',
            pinyin:
              'Méi wèntí, bà! Zhōumò wǒ lái bāngmáng dǎsǎo kètīng, zài jiǎnchá yíxià jiā lǐ de dēng.',
            meaningVi:
              'Không thành vấn đề bố ạ! Cuối tuần con sẽ phụ dọn phòng khách rồi kiểm tra lại đèn trong nhà.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '好小子，真有担当！有你帮忙，咱们半天就能收拾利索。',
            npcReplyPinyin:
              'Hǎo xiǎozi, zhēn yǒu dāndāng! Yǒu nǐ bāngmáng, zánmen bàntiān jiù néng shōushi lìsuo.',
            npcReplyVi:
              'Con trai giỏi lắm, rất có trách nhiệm! Có con phụ một tay thì nửa ngày là dọn gọn ngay.',
            feedbackVi:
              'Xuất sắc! Bạn dùng rất tự nhiên hai từ trọng tâm “打扫” và “灯”, đồng thời thể hiện sự chủ động giúp bố.',
          },
          {
            id: 'hsk3-b3-t2-c2',
            textZh: '我周末要玩游戏，爸爸自己打扫吧。',
            pinyin: 'Wǒ zhōumò yào wán yóuxì, bàba zìjǐ dǎsǎo ba.',
            meaningVi: 'Cuối tuần con phải chơi game, bố tự dọn dẹp đi nhé.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '游戏什么时候都能玩，搬家这么忙还不搭把手？',
            npcReplyPinyin:
              'Yóuxì shénme shíhou dōu néng wán, bānjiā zhème máng hái bù dābǎshǒu?',
            npcReplyVi: 'Game lúc nào chơi chẳng được, chuyển nhà bận rộn thế này mà không phụ một tay à?',
            feedbackVi:
              'Câu trả lời thiếu trách nhiệm và bất lịch sự với bố khi cả nhà đang chuẩn bị chuyển nhà.',
          },
          {
            id: 'hsk3-b3-t2-c3',
            textZh: '六层太矮了，咱们住机场吧。',
            pinyin: 'Liù céng tài ǎi le, zánmen zhù jīchǎng ba.',
            meaningVi: 'Tầng sáu thấp quá, nhà mình ra sân bay ở đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '机场哪是住家的地方？六层不高不矮，坐电梯挺方便的。',
            npcReplyPinyin:
              'Jīchǎng nǎ shì zhùjiā de dìfang? Liù céng bù gāo bù ǎi, zuò diàntī tǐng fāngbiàn de.',
            npcReplyVi:
              'Sân bay đâu phải chỗ để ở lâu dài? Tầng sáu không cao không thấp, đi thang máy tiện lắm.',
            feedbackVi:
              'Ý kiến vô lý, không phù hợp thực tế khi đang bàn kế hoạch dọn dẹp căn hộ tầng 6.',
          },
        ],
      },
      {
        id: 'hsk3-b3-t3',
        npcLineZh: '对了，明天去物业交费的时候，记得带上银行卡。',
        npcLinePinyin: 'Duìle, míngtiān qù wùyè jiāofèi de shíhou, jìde dài shàng yínhángkǎ.',
        npcLineVi: 'À phải rồi, ngày mai đi đóng phí ban quản lý thì nhớ mang theo thẻ ngân hàng nhé.',
        contextHintVi:
          'Xác nhận lễ phép với bố là bạn đã nhớ và biết rõ “银行卡” (thẻ ngân hàng) đang để ở đâu.',
        choices: [
          {
            id: 'hsk3-b3-t3-c1',
            textZh: '好的，我记住了，银行卡就在我钱包里。',
            pinyin: 'Hǎo de, wǒ jìzhù le, yínhángkǎ jiù zài wǒ qiánbāo lǐ.',
            meaningVi: 'Vâng ạ, con nhớ rồi, thẻ ngân hàng để ngay trong ví của con đây.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '办事仔细就好！早点儿休息，明天一早咱们一起去。',
            npcReplyPinyin:
              'Bànshì zǐxì jiù hǎo! Zǎodiǎnr xiūxi, míngtiān yìzǎo zánmen yìqǐ qù.',
            npcReplyVi: 'Làm việc cẩn thận vậy là tốt! Nghỉ sớm đi, sáng mai hai bố con mình cùng đi.',
            feedbackVi:
              'Rất lễ phép và rõ ràng! Bạn dùng tốt bổ ngữ kết quả “记住了” cùng từ mới “银行卡”.',
          },
          {
            id: 'hsk3-b3-t3-c2',
            textZh: '银行卡可以用来炒菜吗？',
            pinyin: 'Yínhángkǎ kěyǐ yòng lái chǎocài ma?',
            meaningVi: 'Thẻ ngân hàng có dùng để xào rau được không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '银行卡是用来刷卡交费的，怎么炒菜呀？别开玩笑了。',
            npcReplyPinyin:
              'Yínhángkǎ shì yòng lái shuākǎ jiāofèi de, zěnme chǎocài ya? Bié kāi wánxiào le.',
            npcReplyVi: 'Thẻ ngân hàng để quẹt thanh toán chứ sao xào rau được? Đừng đùa nữa con.',
            feedbackVi:
              'Lệch hoàn toàn ngữ cảnh thanh toán phí dịch vụ chung cư.',
          },
          {
            id: 'hsk3-b3-t3-c3',
            textZh: '别啰嗦了，我忘了就明天再说。',
            pinyin: 'Bié luōsuo le, wǒ wàng le jiù míngtiān zàishuō.',
            meaningVi: 'Bố đừng lải nhải nữa, con quên thì để mai tính.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '爸爸提醒你是怕白跑一趟，说话怎么这么没礼貌？',
            npcReplyPinyin:
              'Bàba tíxǐng nǐ shì pà bái pǎo yí tàng, shuōhuà zěnme zhème méi lǐmào?',
            npcReplyVi: 'Bố nhắc là sợ con đi mất công thôi, sao ăn nói vô lễ thế?',
            feedbackVi:
              'Cách nói “别啰嗦了” rất hỗn với bố. Hãy đáp lời nhắc nhở của bố thật lễ phép nhé!',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 4 — HSK 3 · Bài 4 & 5 (Anh trai × Khu vui chơi) — 40 EXP
  // ===========================================================================
  {
    id: 'hsk3_b4_5_anh_khu_vui_choi',
    titleVi: 'Chụp ảnh cùng anh trai ở khu vui chơi',
    titleZh: '和哥哥在游乐园拍照',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 4 & 5 (宾馆不一样 / 这样的照片才好看)',
    targetVocab: [
      { hanzi: '一样', pinyin: 'yíyàng', meaningVi: 'giống nhau' },
      { hanzi: '相机', pinyin: 'xiàngjī', meaningVi: 'máy ảnh' },
      { hanzi: '照相', pinyin: 'zhàoxiàng', meaningVi: 'chụp ảnh' },
      { hanzi: '阳光', pinyin: 'yángguāng', meaningVi: 'ánh nắng' },
      { hanzi: '旅游', pinyin: 'lǚyóu', meaningVi: 'du lịch' },
      { hanzi: '收到', pinyin: 'shōudào', meaningVi: 'nhận được' },
    ],
    npcId: 'anh',
    locationId: 'khu_vui_choi',
    unlockExpCost: 40,
    rewardExp: 50,
    introVi:
      'Cuối tuần nắng đẹp, anh trai mang chiếc máy ảnh mới mua rủ bạn đi khu vui chơi chụp ảnh kỷ niệm gửi về cho bố mẹ.',
    turns: [
      {
        id: 'hsk3-b45-t1',
        npcLineZh: '你觉得这里怎么样？我感觉这个游乐园跟别的都不一样！',
        npcLinePinyin:
          'Nǐ juéde zhèlǐ zěnmeyàng? Wǒ gǎnjué zhège yóulèyuán gēn biéde dōu bù yíyàng!',
        npcLineVi: 'Em thấy chỗ này thế nào? Anh cảm giác khu vui chơi này khác hẳn những chỗ khác!',
        contextHintVi:
          'Đồng tình bằng “不一样” và khen không gian rộng lớn, phong cảnh đẹp.',
        choices: [
          {
            id: 'hsk3-b45-t1-c1',
            textZh: '确实不一样，不仅地方大，而且风景也特别美！',
            pinyin:
              'Quèshí bù yíyàng, bùjǐn dìfang dà, érqiě fēngjǐng yě tèbié měi!',
            meaningVi: 'Đúng là khác hẳn thật, không chỉ rộng rãi mà phong cảnh còn đẹp nữa!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '对吧！走，咱们趁着天气好，赶紧多拍几张留念！',
            npcReplyPinyin:
              'Duì ba! Zǒu, zánmen chènzhe tiānqì hǎo, gǎnjǐn duō pāi jǐ zhāng liúniàn!',
            npcReplyVi: 'Chuẩn chưa! Đi thôi, tranh thủ trời đẹp chụp nhiều tấm kỷ niệm nào!',
            feedbackVi:
              'Hợp mạch và rất tự nhiên! Bạn kết hợp tốt “不一样” với cặp liên từ “不仅……而且……”.',
          },
          {
            id: 'hsk3-b45-t1-c2',
            textZh: '这里跟医院一模一样，我很害怕。',
            pinyin: 'Zhèlǐ gēn yīyuàn yìmúyíyàng, wǒ hěn hàipà.',
            meaningVi: 'Ở đây giống hệt bệnh viện, em sợ lắm.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '游乐园到处都是摩天轮和音乐，怎么会跟医院一样呢？',
            npcReplyPinyin:
              'Yóulèyuán dàochù dōu shì mótiānlún hé yīnyuè, zěnme huì gēn yīyuàn yíyàng ne?',
            npcReplyVi:
              'Khu vui chơi toàn vòng đu quay với nhạc rộn ràng, sao lại giống bệnh viện được?',
            feedbackVi:
              'So sánh lạc quẻ: khu vui chơi hoàn toàn không giống bệnh viện.',
          },
          {
            id: 'hsk3-b45-t1-c3',
            textZh: '都一样无聊，早知道不跟你来旅游了。',
            pinyin: 'Dōu yíyàng wúliáo, zǎo zhīdào bù gēn nǐ lái lǚyóu le.',
            meaningVi: 'Đều chán như nhau cả, biết thế đã chẳng đi du lịch với anh.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '唉，难得周末出来放松一下，别这么扫兴嘛！',
            npcReplyPinyin:
              'Āi, nándé zhōumò chūlái fàngsōng yíxià, bié zhème sǎoxìng ma!',
            npcReplyVi: 'Haiz, hiếm khi cuối tuần đi chơi thư giãn mà, đừng làm mất hứng thế chứ!',
            feedbackVi:
              'Lời than phiền này khiến bầu không khí đi chơi cùng anh trai trở nên nặng nề.',
          },
        ],
      },
      {
        id: 'hsk3-b45-t2',
        npcLineZh: '快站过去，我用新相机给你照张相！哎呀，那边阳光太强了，脸有点儿黑。',
        npcLinePinyin:
          'Kuài zhàn guòqù, wǒ yòng xīn xiàngjī gěi nǐ zhào zhāng xiàng! Āiyā, nàbiān yángguāng tài qiáng le, liǎn yǒudiǎnr hēi.',
        npcLineVi:
          'Mau đứng qua kia, anh dùng máy ảnh mới chụp cho một tấm! Ôi, nắng bên đó gắt quá, mặt hơi tối rồi.',
        contextHintVi:
          'Gợi ý đổi góc đứng cạnh cây để lấy “阳光” (ánh nắng) làm nền theo đúng câu Bài 5 “这样的照片才好看”.',
        choices: [
          {
            id: 'hsk3-b45-t2-c1',
            textZh: '那我站到树旁边吧，有阳光照着背景，这样的照片才好看！',
            pinyin:
              'Nà wǒ zhàn dào shù pángbiān ba, yǒu yángguāng zhàozhe bèijǐng, zhèyàng de zhàopiàn cái hǎokàn!',
            meaningVi:
              'Vậy để em đứng sang cạnh cái cây nhé, có nắng chiếu hậu cảnh, ảnh như thế mới đẹp!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哇，这个角度光线刚刚好！笑一个，三、二、一，咔嚓！',
            npcReplyPinyin:
              'Wa, zhège jiǎodù guāngxiàn gānggāng hǎo! Xiào yígè, sān, èr, yī, kāchā!',
            npcReplyVi: 'Ồ, góc này ánh sáng vừa vặn luôn! Cười lên nào, 3, 2, 1, tách!',
            feedbackVi:
              'Chuẩn Bài 5! Câu “这样的照片才好看” kết hợp với “阳光” tạo nên giải pháp chụp ảnh vừa tự nhiên vừa tinh tế.',
          },
          {
            id: 'hsk3-b45-t2-c2',
            textZh: '把相机扔掉吧，咱们去爬山。',
            pinyin: 'Bǎ xiàngjī rēng diào ba, zánmen qù páshān.',
            meaningVi: 'Vứt máy ảnh đi anh, mình đi leo núi thôi.',
            isCorrect: false,
            npcExpression: 'surprised',
            npcReplyZh: '这可是我攒了好久才买的新相机，怎么能扔掉呀！',
            npcReplyPinyin:
              'Zhè kěshì wǒ zǎn le hǎojiǔ cái mǎi de xīn xiàngjī, zěnme néng rēng diào ya!',
            npcReplyVi: 'Đây là máy ảnh mới anh tích góp mãi mới mua được đấy, sao lại vứt đi!',
            feedbackVi:
              'Phản ứng khó hiểu và vô lý khi anh trai chỉ đang chỉnh lại góc nắng cho đẹp.',
          },
          {
            id: 'hsk3-b45-t2-c3',
            textZh: '是你不会照相，别怪阳光！',
            pinyin: 'Shì nǐ bú huì zhàoxiàng, bié guài yángguāng!',
            meaningVi: 'Là do anh không biết chụp ảnh ấy, đừng đổ tại ánh nắng!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我好心帮你拍照，你还嫌我技术差？那你自己拍吧！',
            npcReplyPinyin:
              'Wǒ hǎoxīn bāng nǐ pāizhào, nǐ hái xián wǒ jìshù chà? Nà nǐ zìjǐ pāi ba!',
            npcReplyVi: 'Anh có lòng chụp giúp mà em còn chê tay nghề anh kém à? Thế tự chụp đi nhé!',
            feedbackVi:
              'Câu trách móc cộc cằn làm tổn thương anh trai thay vì phối hợp chọn góc chụp đẹp hơn.',
          },
        ],
      },
      {
        id: 'hsk3-b45-t3',
        npcLineZh: '拍得真不错！晚上回去我把照片发给爸妈看，好不好？',
        npcLinePinyin:
          'Pāi de zhēn búcuò! Wǎnshang huíqù wǒ bǎ zhàopiàn fā gěi bàmā kàn, hǎo bu hǎo?',
        npcLineVi: 'Chụp đẹp thật đấy! Tối về anh gửi ảnh cho bố mẹ xem, được không?',
        contextHintVi:
          'Đồng ý vui vẻ và dùng từ “收到” (nhận được) để nói bố mẹ nhận ảnh chắc chắn sẽ rất vui.',
        choices: [
          {
            id: 'hsk3-b45-t3-c1',
            textZh: '太好了！爸妈收到照片一定会很开心。',
            pinyin: 'Tài hǎo le! Bàmā shōudào zhàopiàn yídìng huì hěn kāixīn.',
            meaningVi: 'Tuyệt quá! Bố mẹ nhận được ảnh chắc chắn sẽ rất vui ạ.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '嗯，爸妈最喜欢看咱们兄弟俩开开心心的样子了！',
            npcReplyPinyin:
              'Ng, bàmā zuì xǐhuan kàn zánmen xiōngdì liǎ kāikāixīnxīn de yàngzi le!',
            npcReplyVi: 'Ừ, bố mẹ thích nhất là nhìn thấy hai anh em mình vui vẻ thế này đấy!',
            feedbackVi:
              'Rất ấm áp! Bạn sử dụng chuẩn từ trọng tâm “收到” trong ngữ cảnh nhận ảnh/tin nhắn.',
          },
          {
            id: 'hsk3-b45-t3-c2',
            textZh: '不行，一张都不准发给别人。',
            pinyin: 'Bù xíng, yì zhāng dōu bù zhǔn fā gěi biérén.',
            meaningVi: 'Không được, một tấm cũng không được phép gửi cho ai hết.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '爸妈又不是外人，发几张全家群里看看怎么啦？',
            npcReplyPinyin:
              'Bàmā yòu búshì wàirén, fā jǐ zhāng quánjiā qún lǐ kànkan zěnme la?',
            npcReplyVi: 'Bố mẹ có phải người ngoài đâu, gửi mấy tấm vào nhóm gia đình xem thì có sao?',
            feedbackVi:
              'Phản ứng gắt gỏng vô lý khi anh trai chỉ muốn chia sẻ ảnh đẹp với bố mẹ.',
          },
          {
            id: 'hsk3-b45-t3-c3',
            textZh: '照片能寄一封信去海边吗？',
            pinyin: 'Zhàopiàn néng jì yì fēng xìn qù hǎibiān ma?',
            meaningVi: 'Tấm ảnh có thể gửi một bức thư ra bờ biển không?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '照片自己怎么寄信呀？用手机微信发给爸妈几秒钟就到了。',
            npcReplyPinyin:
              'Zhàopiàn zìjǐ zěnme jì xìn ya? Yòng shǒujī Wēixìn fā gěi bàmā jǐ miǎozhōng jiù dào le.',
            npcReplyVi:
              'Tấm ảnh tự nó sao gửi thư được? Gửi bằng điện thoại cho bố mẹ mấy giây là tới rồi.',
            feedbackVi:
              'Sai ngữ cảnh và ghép câu vô nghĩa.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 5 — HSK 3 · Bài 6 (Bố × Trên xe) — 50 EXP
  // ===========================================================================
  {
    id: 'hsk3_b6_bo_tren_xe',
    titleVi: 'Trên đường ra ga tàu cao tốc cùng bố',
    titleZh: '和爸爸坐车去高铁站',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 6 (高铁上还可以点外卖)',
    targetVocab: [
      { hanzi: '高铁', pinyin: 'gāotiě', meaningVi: 'tàu cao tốc' },
      { hanzi: '外卖', pinyin: 'wàimài', meaningVi: 'đồ ăn giao tận nơi' },
      { hanzi: '红绿灯', pinyin: 'hónglǜdēng', meaningVi: 'đèn giao thông' },
      { hanzi: '晚点', pinyin: 'wǎndiǎn', meaningVi: 'trễ giờ' },
      { hanzi: '查', pinyin: 'chá', meaningVi: 'tra cứu' },
      { hanzi: '如果', pinyin: 'rúguǒ', meaningVi: 'nếu như' },
    ],
    npcId: 'bo',
    locationId: 'tren_xe',
    unlockExpCost: 50,
    rewardExp: 50,
    introVi:
      'Hai bố con đang ngồi xe ra ga tàu cao tốc để về thăm chú. Đường phố đông đúc khiến bố hơi lo lắng về giờ tàu chạy và bữa trưa trên tàu.',
    turns: [
      {
        id: 'hsk3-b6-t1',
        npcLineZh: '前面又遇到红绿灯了，车开得有点儿慢，咱们不会赶不上高铁吧？',
        npcLinePinyin:
          'Qiánmiàn yòu yùdào hónglǜdēng le, chē kāi de yǒudiǎnr màn, zánmen bú huì gǎn bú shàng gāotiě ba?',
        npcLineVi:
          'Phía trước lại gặp đèn đỏ rồi, xe chạy hơi chậm, bố con mình không bị lỡ tàu cao tốc chứ?',
        contextHintVi:
          'Trấn an bố thật bình tĩnh và dùng từ “查” (tra cứu) báo vẫn còn đủ thời gian lên tàu.',
        choices: [
          {
            id: 'hsk3-b6-t1-c1',
            textZh: '爸您别担心，我刚用手机查了，离发车还有四十分钟，来得及。',
            pinyin:
              'Bà nín bié dānxīn, wǒ gāng yòng shǒujī chá le, lí fāchē hái yǒu sìshí fēnzhōng, láidejí.',
            meaningVi:
              'Bố đừng lo ạ, con vừa tra trên điện thoại rồi, còn tận 40 phút nữa tàu mới chạy, kịp thoải mái.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '那就好，有你帮着查时间，爸爸心里踏实多了。',
            npcReplyPinyin:
              'Nà jiù hǎo, yǒu nǐ bāngzhe chá shíjiān, bàba xīnli tāshi duō le.',
            npcReplyVi: 'Thế thì tốt quá, có con tra giờ giúp nên bố thấy yên tâm hẳn.',
            feedbackVi:
              'Rất điềm tĩnh và có căn cứ! Bạn dùng chuẩn động từ “查” và bổ ngữ khả năng “来得及” (kịp).',
          },
          {
            id: 'hsk3-b6-t1-c2',
            textZh: '肯定赶不上了，谁让您出门这么晚。',
            pinyin: 'Kěndìng gǎn bú shàng le, shuí ràng nín chūmén zhème wǎn.',
            meaningVi: 'Chắc chắn lỡ tàu rồi, ai bảo bố ra khỏi nhà muộn thế.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '都还没到站怎么就说赶不上？遇事别急着埋怨人。',
            npcReplyPinyin:
              'Dōu hái méi dào zhàn zěnme jiù shuō gǎn bú shàng? Yùshì bié jízhe mányuàn rén.',
            npcReplyVi: 'Còn chưa tới ga sao đã nói lỡ tàu? Gặp chuyện đừng vội trách móc chứ con.',
            feedbackVi:
              'Trách móc bố không những không giải quyết được vấn đề mà còn khiến bố thêm lo lắng.',
          },
          {
            id: 'hsk3-b6-t1-c3',
            textZh: '没关系，高铁会在红绿灯前面等我们。',
            pinyin: 'Méi guānxi, gāotiě huì zài hónglǜdēng qiánmiàn děng wǒmen.',
            meaningVi: 'Không sao đâu ạ, tàu cao tốc sẽ dừng trước đèn xanh đèn đỏ đợi mình.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '高铁跑在铁轨上，哪有红绿灯，更不会等人呀！',
            npcReplyPinyin:
              'Gāotiě pǎo zài tiěguǐ shàng, nǎ yǒu hónglǜdēng, gèng bú huì děng rén ya!',
            npcReplyVi: 'Tàu cao tốc chạy trên đường ray chứ đâu có đèn giao thông, càng không chờ khách đâu!',
            feedbackVi:
              'Sai thực tế giao thông: tàu cao tốc chạy đúng giờ tại ga, không dừng ở đèn đường đợi hành khách.',
          },
        ],
      },
      {
        id: 'hsk3-b6-t2',
        npcLineZh: '这趟高铁中午才到，车上买不到热饭怎么办？',
        npcLinePinyin: 'Zhè tàng gāotiě zhōngwǔ cái dào, chē shàng mǎi bú dào rèfàn zěnme bàn?',
        npcLineVi: 'Chuyến tàu cao tốc này trưa mới tới nơi, trên tàu không mua được cơm nóng thì làm sao?',
        contextHintVi:
          'Bật mí cho bố biết trên “高铁” hiện giờ còn đặt được “外卖” (đồ ăn giao tận nơi) theo Bài 6.',
        choices: [
          {
            id: 'hsk3-b6-t2-c1',
            textZh: '您放心，现在高铁上还可以点外卖呢，我提前在手机上给您订好！',
            pinyin:
              'Nín fàngxīn, xiànzài gāotiě shàng hái kěyǐ diǎn wàimài ne, wǒ tíqián zài shǒujī shàng gěi nín dìng hǎo!',
            meaningVi:
              'Bố yên tâm, bây giờ trên tàu cao tốc còn gọi được đồ ăn giao tận nơi cơ, để con đặt trước trên điện thoại cho bố nhé!',
            isCorrect: true,
            npcExpression: 'surprised',
            npcReplyZh: '真的吗？高铁上居然还能点外卖，现在真是越来越方便了！',
            npcReplyPinyin:
              'Zhēn de ma? Gāotiě shàng jūrán hái néng diǎn wàimài, xiànzài zhēn shì yuèláiyuè fāngbiàn le!',
            npcReplyVi:
              'Thật á? Trên tàu cao tốc mà cũng đặt giao đồ ăn được cơ à, giờ đúng là ngày càng tiện lợi thật!',
            feedbackVi:
              'Chuẩn Bài 6 “高铁上还可以点外卖”! Vừa giải tỏa nỗi lo của bố vừa khiến bố bất ngờ vui vẻ.',
          },
          {
            id: 'hsk3-b6-t2-c2',
            textZh: '那就饿着吧，高铁上不能喝水也不能吃饭。',
            pinyin: 'Nà jiù èzhe ba, gāotiě shàng bù néng hēshuǐ yě bù néng chīfàn.',
            meaningVi: 'Thế thì nhịn đói thôi ạ, trên tàu cao tốc không được uống nước cũng chẳng được ăn cơm.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哪有这种规定？高铁上明明有餐车，也能带水和食物。',
            npcReplyPinyin:
              'Nǎ yǒu zhè zhǒng guīdìng? Gāotiě shàng míngmíng yǒu cānchē, yě néng dài shuǐ hé shíwù.',
            npcReplyVi: 'Đâu ra quy định đó? Trên tàu cao tốc rõ ràng có toa ăn và vẫn được ăn uống bình thường mà.',
            feedbackVi:
              'Sai thực tế: tàu cao tốc cho phép hành khách ăn uống và thậm chí đặt đồ ăn giao tới tận ghế.',
          },
          {
            id: 'hsk3-b6-t2-c3',
            textZh: '您自己去问司机，我戴着耳机不想说话。',
            pinyin: 'Nín zìjǐ qù wèn sījī, wǒ dàizhe ěrjī bù xiǎng shuōhuà.',
            meaningVi: 'Bố tự hỏi bác tài đi, con đang đeo tai nghe không muốn nói chuyện.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '出门在外连跟爸爸商量两句话都不耐烦了吗？',
            npcReplyPinyin:
              'Chūmén zàiwài lián gēn bàba shāngliang liǎng jù huà dōu bú nàifán le ma?',
            npcReplyVi: 'Đi đường mà bàn với bố đôi câu con cũng thấy phiền sao?',
            feedbackVi:
              'Thái độ lạnh nhạt, thiếu lễ phép khi đi cùng bố.',
          },
        ],
      },
      {
        id: 'hsk3-b6-t3',
        npcLineZh: '如果高铁晚点了，咱们得提前给叔叔打个电话吧？',
        npcLinePinyin:
          'Rúguǒ gāotiě wǎndiǎn le, zánmen děi tíqián gěi shūshu dǎ gè diànhuà ba?',
        npcLineVi: 'Nếu tàu cao tốc bị trễ giờ thì bố con mình phải gọi báo trước cho chú chứ nhỉ?',
        contextHintVi:
          'Dùng cấu trúc điều kiện “如果……” đồng tình và chủ động báo tin để chú không phải chờ uổng công.',
        choices: [
          {
            id: 'hsk3-b6-t3-c1',
            textZh: '对，如果晚点了，我马上发消息告诉叔叔，不让他白等。',
            pinyin:
              'Duì, rúguǒ wǎndiǎn le, wǒ mǎshàng fā xiāoxi gàosu shūshu, bú ràng tā bái děng.',
            meaningVi: 'Đúng ạ, nếu tàu trễ giờ con sẽ nhắn tin báo chú ngay để chú không phải chờ uổng công.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '想得真周到！待人接物就是要替别人着想。',
            npcReplyPinyin:
              'Xiǎng de zhēn zhōudào! Dàirén jiēwù jiùshì yào tì biérén zhuóxiǎng.',
            npcReplyVi: 'Con nghĩ chu đáo lắm! Đối nhân xử thế chính là phải biết nghĩ cho người khác.',
            feedbackVi:
              'Hoàn hảo! Bạn áp dụng mượt mà cấu trúc “如果……，就/马上……” cùng từ trọng tâm “晚点”.',
          },
          {
            id: 'hsk3-b6-t3-c2',
            textZh: '不用管叔叔，让他自己在车站等吧。',
            pinyin: 'Búyòng guǎn shūshu, ràng tā zìjǐ zài chēzhàn děng ba.',
            meaningVi: 'Không cần quan tâm chú đâu, cứ để chú tự chờ ở ga đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '叔叔大老远来接咱们，怎么能让人家干等呢？太失礼了。',
            npcReplyPinyin:
              'Shūshu dàlǎoyuǎn lái jiē zánmen, zěnme néng ràng rénjiā gān děng ne? Tài shīlǐ le.',
            npcReplyVi: 'Chú lặn lội ra đón mình, sao để chú đứng chờ suông được? Thế là thất lễ lắm.',
            feedbackVi:
              'Thiếu phép lịch sự tối thiểu với người lớn đang ra ga đón mình.',
          },
          {
            id: 'hsk3-b6-t3-c3',
            textZh: '高铁晚点就会起飞去机场。',
            pinyin: 'Gāotiě wǎndiǎn jiù huì qǐfēi qù jīchǎng.',
            meaningVi: 'Tàu cao tốc trễ giờ thì sẽ cất cánh bay ra sân bay.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '高铁是在地上跑的火车，可不会起飞呀！',
            npcReplyPinyin: 'Gāotiě shì zài dìshàng pǎo de huǒchē, kě bú huì qǐfēi ya!',
            npcReplyVi: 'Tàu cao tốc chạy trên mặt đất chứ đâu có cất cánh được con!',
            feedbackVi:
              'Nhầm lẫn giữa tàu cao tốc (“高铁”) và máy bay (“起飞”).',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 6 — HSK 3 · Bài 7 (Mẹ × Ở nhà) — 50 EXP
  // ===========================================================================
  {
    id: 'hsk3_b7_me_o_nha',
    titleVi: 'Ở nhà cùng mẹ chọn đồ & chuẩn bị đi chợ',
    titleZh: '在家陪妈妈挑衣服和准备买菜',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 7 (那条裙子比短裤更合适)',
    targetVocab: [
      { hanzi: '合适', pinyin: 'héshì', meaningVi: 'phù hợp' },
      { hanzi: '裙子', pinyin: 'qúnzi', meaningVi: 'váy' },
      { hanzi: '短裤', pinyin: 'duǎnkù', meaningVi: 'quần short' },
      { hanzi: '决定', pinyin: 'juédìng', meaningVi: 'quyết định' },
      { hanzi: '新鲜', pinyin: 'xīnxiān', meaningVi: 'tươi' },
      { hanzi: '便宜', pinyin: 'piányi', meaningVi: 'rẻ' },
      { hanzi: '而且', pinyin: 'érqiě', meaningVi: 'hơn nữa' },
    ],
    npcId: 'me',
    locationId: 'o_nha',
    unlockExpCost: 50,
    rewardExp: 50,
    introVi:
      'Chiều nay hai mẹ con chuẩn bị sang dự tiệc sinh nhật chị họ. Mẹ đang phân vân chọn trang phục và nhờ bạn góp ý mua ít trái cây mang theo làm quà.',
    turns: [
      {
        id: 'hsk3-b7-t1',
        npcLineZh: '下午要去参加你表姐的生日饭局，妈妈穿这条裙子还是穿短裤好？',
        npcLinePinyin:
          'Xiàwǔ yào qù cānjiā nǐ biǎojiě de shēngrì fànjú, māma chuān zhè tiáo qúnzi háishi chuān duǎnkù hǎo?',
        npcLineVi:
          'Chiều nay đi dự tiệc sinh nhật chị họ con, mẹ mặc chiếc váy này hay mặc quần short thì đẹp hơn?',
        contextHintVi:
          'Dùng câu so sánh “比……更合适” đúng Bài 7 và khéo léo khen chiếc váy của mẹ.',
        choices: [
          {
            id: 'hsk3-b7-t1-c1',
            textZh: '妈，那条蓝色的裙子比短裤更合适，穿起来特别大方！',
            pinyin:
              'Mā, nà tiáo lánsè de qúnzi bǐ duǎnkù gèng héshì, chuān qǐlái tèbié dàfang!',
            meaningVi: 'Mẹ ơi, chiếc váy màu xanh đó hợp hơn quần short ạ, mặc lên trông rất thanh lịch!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哎呀，小嘴真甜！妈妈也觉得穿裙子更得体一些。',
            npcReplyPinyin:
              'Āiyā, xiǎozuǐ zhēn tián! Māma yě juéde chuān qúnzi gèng détǐ yìxiē.',
            npcReplyVi: 'Ôi chao, khéo nịnh quá đi! Mẹ cũng thấy mặc váy lịch sự hơn một chút.',
            feedbackVi:
              'Chuẩn Bài 7 “那条裙子比短裤更合适”! Vừa đúng cấu trúc so sánh “A 比 B 更 + Tính từ” vừa khen mẹ rất khéo.',
          },
          {
            id: 'hsk3-b7-t1-c2',
            textZh: '您这么大年纪了，穿什么都不好看。',
            pinyin: 'Nín zhème dà niánjì le, chuān shénme dōu bù hǎokàn.',
            meaningVi: 'Mẹ lớn tuổi thế rồi, mặc gì cũng chẳng đẹp đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼，妈妈哪有那么老？说话可真不会哄人开心！',
            npcReplyPinyin:
              'Hēng, māma nǎ yǒu nàme lǎo? Shuōhuà kě zhēn bú huì hǒng rén kāixīn!',
            npcReplyVi: 'Hứ, mẹ đâu có già đến thế? Nói chuyện chẳng biết làm mẹ vui gì cả!',
            feedbackVi:
              'Lời nói vô tâm dễ làm mẹ buồn. Trong giao tiếp gia đình, hãy góp ý tinh tế và khen mẹ nhé!',
          },
          {
            id: 'hsk3-b7-t1-c3',
            textZh: '我觉得两斤苹果比短裤更合适。',
            pinyin: 'Wǒ juéde liǎng jīn píngguǒ bǐ duǎnkù gèng héshì.',
            meaningVi: 'Con thấy hai cân táo hợp hơn quần short.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '苹果是拿来吃的，怎么能跟衣服比合不合适呢？',
            npcReplyPinyin:
              'Píngguǒ shì nálái chī de, zěnme néng gēn yīfu bǐ hé bu héshì ne?',
            npcReplyVi: 'Táo để ăn chứ sao đem so sánh với quần áo xem có hợp hay không được con?',
            feedbackVi:
              'So sánh khập khiễng giữa hai đối tượng không cùng loại (“两斤苹果” và “短裤”).',
          },
        ],
      },
      {
        id: 'hsk3-b7-t2',
        npcLineZh: '那我决定穿这条裙子了。咱们顺路买点儿水果带过去吧？',
        npcLinePinyin:
          'Nà wǒ juédìng chuān zhè tiáo qúnzi le. Zánmen shùnlù mǎi diǎnr shuǐguǒ dài guòqù ba?',
        npcLineVi: 'Thế mẹ quyết định mặc chiếc váy này. Tiện đường mình mua ít hoa quả mang sang nhé?',
        contextHintVi:
          'Gợi ý cửa hàng trái cây vừa “新鲜” (tươi) vừa ngọt, “而且” (hơn nữa) giá lại “便宜” (rẻ).',
        choices: [
          {
            id: 'hsk3-b7-t2-c1',
            textZh: '好啊，小区门口那家店的水果又新鲜又甜，而且价格也便宜。',
            pinyin:
              'Hǎo a, xiǎoqū ménkǒu nà jiā diàn de shuǐguǒ yòu xīnxiān yòu tián, érqiě jiàgé yě piányi.',
            meaningVi:
              'Vâng ạ, hoa quả ở tiệm ngay cổng khu chung cư vừa tươi vừa ngọt, hơn nữa giá cũng rẻ nữa.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '太好了！你表姐最爱吃甜水果，咱们就在门口那家买。',
            npcReplyPinyin:
              'Tài hǎo le! Nǐ biǎojiě zuì ài chī tián shuǐguǒ, zánmen jiù zài ménkǒu nà jiā mǎi.',
            npcReplyVi: 'Tốt quá! Chị họ con thích ăn hoa quả ngọt nhất, mình ghé ngay tiệm ngoài cổng mua nhé.',
            feedbackVi:
              'Rất trọn vẹn! Bạn kết hợp mượt mà “又……又……” với “而且” cùng đủ từ trọng tâm “新鲜、便宜”.',
          },
          {
            id: 'hsk3-b7-t2-c2',
            textZh: '买几条旧短裤送给表姐吧。',
            pinyin: 'Mǎi jǐ tiáo jiù duǎnkù sòng gěi biǎojiě ba.',
            meaningVi: 'Mua mấy chiếc quần short cũ tặng chị họ đi mẹ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '人家过生日，哪有送旧短裤的道理呀？',
            npcReplyPinyin: 'Rénjiā guò shēngrì, nǎ yǒu sòng jiù duǎnkù de dàolǐ ya?',
            npcReplyVi: 'Sinh nhật người ta mà ai lại đi tặng quần short cũ bao giờ?',
            feedbackVi:
              'Lệch văn hóa tặng quà: đi dự sinh nhật không ai tặng đồ cũ.',
          },
          {
            id: 'hsk3-b7-t2-c3',
            textZh: '太贵了，空手去吃饭就行。',
            pinyin: 'Tài guì le, kōngshǒu qù chīfàn jiù xíng.',
            meaningVi: 'Đắt lắm, đi tay không sang ăn là được rồi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '去亲戚家过生日怎么能空手？买点儿水果是礼数。',
            npcReplyPinyin:
              'Qù qīnqi jiā guò shēngrì zěnme néng kōngshǒu? Mǎi diǎnr shuǐguǒ shì lǐshù.',
            npcReplyVi: 'Sang nhà họ hàng dự sinh nhật sao đi tay không được? Mua chút hoa quả là phép lịch sự tối thiểu.',
            feedbackVi:
              'Thiếu lễ nghĩa khi đi dự tiệc sinh nhật nhà người thân.',
          },
        ],
      },
      {
        id: 'hsk3-b7-t3',
        npcLineZh: '买几斤苹果和葡萄比较好呢？',
        npcLinePinyin: 'Mǎi jǐ jīn píngguǒ hé pútao bǐjiào hǎo ne?',
        npcLineVi: 'Mua mấy cân táo và nho thì vừa đẹp con nhỉ?',
        contextHintVi:
          'Gợi ý số lượng hợp lý bằng lượng từ “斤” (cân Trung Quốc = 500g) sao cho vừa đủ và dễ xách.',
        choices: [
          {
            id: 'hsk3-b7-t3-c1',
            textZh: '各买两斤就差不多了，拿起来也不会太重。',
            pinyin: 'Gè mǎi liǎng jīn jiù chàbuduō le, ná qǐlái yě bú huì tài zhòng.',
            meaningVi: 'Mỗi thứ mua hai cân là vừa đẹp ạ, xách đi cũng không quá nặng.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '嗯，各买两斤刚好装一个果篮，走吧，咱们出发！',
            npcReplyPinyin:
              'Ng, gè mǎi liǎng jīn gānghǎo zhuāng yígè guǒlán, zǒu ba, zánmen chūfā!',
            npcReplyVi: 'Ừ, mỗi thứ hai cân vừa vặn xếp một giỏ quả đẹp luôn, đi thôi, hai mẹ con mình xuất phát nào!',
            feedbackVi:
              'Chính xác và thực tế! Bạn dùng rất tự nhiên “各买两斤” (mỗi loại mua 2 cân) và “差不多” (vừa tầm).',
          },
          {
            id: 'hsk3-b7-t3-c2',
            textZh: '买两百公斤吧，咱们搬得动。',
            pinyin: 'Mǎi liǎngbǎi gōngjīn ba, zánmen bān de dòng.',
            meaningVi: 'Mua hai trăm ki-lô-gam đi mẹ, mình khiêng nổi mà.',
            isCorrect: false,
            npcExpression: 'surprised',
            npcReplyZh: '两百公斤？！咱们是去参加生日饭局，不是去开水果店呀！',
            npcReplyPinyin:
              'Liǎngbǎi gōngjīn?! Zánmen shì qù cānjiā shēngrì fànjú, búshì qù kāi shuǐguǒdiàn ya!',
            npcReplyVi: 'Hai trăm ký?! Nhà mình đi dự tiệc sinh nhật chứ đâu phải mở sạp trái cây!',
            feedbackVi:
              'Số lượng phi thực tế: 200kg vượt xa nhu cầu mang quà biếu thông thường.',
          },
          {
            id: 'hsk3-b7-t3-c3',
            textZh: '您自己决定，别什么都问我。',
            pinyin: 'Nín zìjǐ juédìng, bié shénme dōu wèn wǒ.',
            meaningVi: 'Mẹ tự quyết định đi, đừng chuyện gì cũng hỏi con.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '妈妈就是想听听你的意见，怎么这么不耐烦呢？',
            npcReplyPinyin:
              'Māma jiùshì xiǎng tīngting nǐ de yìjiàn, zěnme zhème bú nàifán ne?',
            npcReplyVi: 'Mẹ chỉ muốn nghe ý kiến của con thôi mà, sao con cáu kỉnh thế?',
            feedbackVi:
              'Cách trả lời cộc lốc khiến mẹ hụt hẫng. Hãy góp ý nhẹ nhàng cùng mẹ nhé!',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 7 — HSK 3 · Bài 8 (Mẹ × Ở bếp) — 70 EXP (Khó)
  // ===========================================================================
  {
    id: 'hsk3_b8_me_o_bep',
    titleVi: 'Chăm sóc sức khỏe sau khi xuất viện',
    titleZh: '出院后在厨房和妈妈聊天',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Bài 8 (今天我出院了)',
    targetVocab: [
      { hanzi: '出院', pinyin: 'chūyuàn', meaningVi: 'xuất viện' },
      { hanzi: '吃药', pinyin: 'chīyào', meaningVi: 'uống thuốc' },
      { hanzi: '习惯', pinyin: 'xíguàn', meaningVi: 'thói quen' },
      { hanzi: '担心', pinyin: 'dānxīn', meaningVi: 'lo lắng' },
      { hanzi: '其实', pinyin: 'qíshí', meaningVi: 'thực ra' },
      { hanzi: '方法', pinyin: 'fāngfǎ', meaningVi: 'phương pháp' },
      { hanzi: '照顾', pinyin: 'zhàogù', meaningVi: 'chăm sóc' },
    ],
    npcId: 'me',
    locationId: 'o_bep',
    unlockExpCost: 70,
    rewardExp: 80,
    introVi:
      'Bạn vừa xuất viện về nhà hôm nay. Mẹ đang nấu cháo dinh dưỡng trong bếp và rất lo cho sức khỏe của bạn. Hãy chọn câu trả lời tinh tế, khoa học và giúp mẹ yên tâm nhất!',
    turns: [
      {
        id: 'hsk3-b8-t1',
        npcLineZh: '你今天刚出院，怎么跑进厨房来了？快回房间躺着，别累着了！',
        npcLinePinyin:
          'Nǐ jīntiān gāng chūyuàn, zěnme pǎo jìn chúfáng lái le? Kuài huí fángjiān tǎngzhe, bié lèizháo le!',
        npcLineVi:
          'Hôm nay con mới xuất viện, sao lại chạy vào bếp thế này? Mau về phòng nằm nghỉ đi, kẻo mệt!',
        contextHintVi:
          'Trấn an mẹ dịu dàng bằng “担心” (lo lắng) và “其实” (thực ra), thể hiện sự quan tâm đúng mực.',
        choices: [
          {
            id: 'hsk3-b8-t1-c1',
            textZh: '妈，您别担心，我其实已经好多了，想帮您端碗粥而已。',
            pinyin:
              'Mā, nín bié dānxīn, wǒ qíshí yǐjīng hǎo duō le, xiǎng bāng nín duān wǎn zhōu éryǐ.',
            meaningVi: 'Mẹ đừng lo ạ, thực ra con đã đỡ nhiều rồi, chỉ muốn phụ mẹ bưng bát cháo thôi.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '你这孩子总是这么懂事，粥马上就好，我端出去，你先坐着歇会儿。',
            npcReplyPinyin:
              'Nǐ zhè háizi zǒngshì zhème dǒngshì, zhōu mǎshàng jiù hǎo, wǒ duān chūqù, nǐ xiān zuòzhe xiē huìr.',
            npcReplyVi:
              'Đứa trẻ này lúc nào cũng hiểu chuyện quá, cháo sắp chín rồi, để mẹ bưng ra, con ngồi nghỉ một lát đi.',
            feedbackVi:
              'Rất ấm áp và tinh tế! Bạn kết hợp tự nhiên “别担心”, “其实” và “而已” giúp mẹ yên lòng ngay.',
          },
          {
            id: 'hsk3-b8-t1-c2',
            textZh: '我身体好得很，您不用管我，今晚我还要出去吃辣的。',
            pinyin:
              'Wǒ shēntǐ hǎo de hěn, nín búyòng guǎn wǒ, jīnwǎn wǒ hái yào chūqù chī là de.',
            meaningVi: 'Sức khỏe con khỏe lắm rồi, mẹ khỏi quản con, tối nay con còn ra ngoài ăn đồ cay nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '刚出院就想出去吃辣的？绝对不行！你想再去医院住几天吗？',
            npcReplyPinyin:
              'Gāng chūyuàn jiù xiǎng chūqù chī là de? Juéduì bù xíng! Nǐ xiǎng zài qù yīyuàn zhù jǐ tiān ma?',
            npcReplyVi:
              'Vừa xuất viện đã đòi ra ngoài ăn cay à? Tuyệt đối không được! Con muốn nhập viện thêm mấy hôm nữa sao?',
            feedbackVi:
              'Đúng ngữ pháp nhưng rất chủ quan: vừa xuất viện mà đòi ăn đồ cay sẽ khiến mẹ cực kỳ lo lắng và không tốt cho sức khỏe.',
          },
          {
            id: 'hsk3-b8-t1-c3',
            textZh: '医生让我每天都在厨房里做两小时饭。',
            pinyin: 'Yīshēng ràng wǒ měitiān dōu zài chúfáng lǐ zuò liǎng xiǎoshí fàn.',
            meaningVi: 'Bác sĩ bảo con mỗi ngày đều phải đứng trong bếp nấu ăn hai tiếng.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哪有医生让刚出院的病人天天站着做饭的？别糊弄妈妈了！',
            npcReplyPinyin:
              'Nǎ yǒu yīshēng ràng gāng chūyuàn de bìngrén tiāntiān zhànzhe zuòfàn de? Bié hùnong māma le!',
            npcReplyVi:
              'Có bác sĩ nào bắt bệnh nhân vừa xuất viện ngày nào cũng đứng nấu cơm hai tiếng không? Đừng trêu mẹ!',
            feedbackVi:
              'Lý do vô lý sau khi vừa xuất viện; người mới ốm dậy cần được nghỉ ngơi điều độ.',
          },
        ],
      },
      {
        id: 'hsk3-b8-t2',
        npcLineZh: '医生叮嘱过，出院以后一定要按时吃药，还要改掉熬夜的习惯。',
        npcLinePinyin:
          'Yīshēng dīngzhǔ guò, chūyuàn yǐhòu yídìng yào ànshí chīyào, hái yào gǎidiào áoyè de xíguàn.',
        npcLineVi:
          'Bác sĩ dặn kỹ rồi, sau khi xuất viện nhất định phải uống thuốc đúng giờ và bỏ thói quen thức khuya.',
        contextHintVi:
          'Cho mẹ thấy kế hoạch cụ thể để “按时吃药” (uống thuốc đúng giờ) và thay đổi “习惯” (thói quen) sinh hoạt.',
        choices: [
          {
            id: 'hsk3-b8-t2-c1',
            textZh: '我都记在手机闹钟里了，按时吃药、早睡早起，绝不让您再操心。',
            pinyin:
              'Wǒ dōu jì zài shǒujī nàozhōng lǐ le, ànshí chīyào, zǎoshuì zǎoqǐ, jué bú ràng nín zài cāoxīn.',
            meaningVi:
              'Con đã cài báo thức hết trên điện thoại rồi ạ, uống thuốc đúng giờ, ngủ sớm dậy sớm, tuyệt đối không để mẹ lo nữa.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '这样妈妈就放心了！把生活习惯调理好，身体才不容易再生病。',
            npcReplyPinyin:
              'Zhèyàng māma jiù fàngxīn le! Bǎ shēnghuó xíguàn tiáolǐ hǎo, shēntǐ cái bù róngyì zài shēngbìng.',
            npcReplyVi:
              'Như vậy mẹ mới yên tâm được! Điều chỉnh thói quen sinh hoạt tốt thì cơ thể mới ít ốm lại.',
            feedbackVi:
              'Trưởng thành và đầy thuyết phục! Có hành động cụ thể (“记在手机闹钟里”) giúp mẹ hoàn toàn tin tưởng.',
          },
          {
            id: 'hsk3-b8-t2-c2',
            textZh: '既然出院了，药就不用吃了，反正我都好了。',
            pinyin: 'Jìrán chūyuàn le, yào jiù búyòng chī le, fǎnzhèng wǒ dōu hǎo le.',
            meaningVi: 'Đã xuất viện rồi thì khỏi cần uống thuốc nữa, đằng nào con cũng khỏi rồi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '可不能自己停药！医生开的巩固药必须按疗程吃完。',
            npcReplyPinyin:
              'Kě bù néng zìjǐ tíngyào! Yīshēng kāi de gǒnggù yào bìxū àn liáochéng chī wán.',
            npcReplyVi: 'Tuyệt đối không được tự ý bỏ thuốc! Thuốc bác sĩ kê phải uống hết liệu trình mới khỏi hẳn.',
            feedbackVi:
              'Dù đúng ngữ pháp “既然……就……”, nội dung trái với lời dặn quan trọng của bác sĩ sau xuất viện.',
          },
          {
            id: 'hsk3-b8-t2-c3',
            textZh: '熬夜是我的好习惯，我打算继续坚持下去。',
            pinyin: 'Áoyè shì wǒ de hǎo xíguàn, wǒ dǎsuàn jìxù jiānchí xiàqù.',
            meaningVi: 'Thức khuya là thói quen tốt của con, con định tiếp tục duy trì.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '熬夜最伤身体了，怎么能叫“好习惯”呢？必须马上改掉！',
            npcReplyPinyin:
              'Áoyè zuì shāng shēntǐ le, zěnme néng jiào "hǎo xíguàn" ne? Bìxū mǎshàng gǎidiào!',
            npcReplyVi: 'Thức khuya hại sức khỏe nhất mà sao gọi là “thói quen tốt” được? Phải bỏ ngay đi!',
            feedbackVi:
              'Trái ngược hoàn toàn với mục tiêu bảo vệ sức khỏe và lời nhắc “改掉熬夜的习惯”.',
          },
        ],
      },
      {
        id: 'hsk3-b8-t3',
        npcLineZh: '这段时间得多注意休息，你觉得还有什么恢复健康的好方法吗？',
        npcLinePinyin:
          'Zhè duàn shíjiān děi duō zhùyì xiūxi, nǐ juéde hái yǒu shénme huīfù jiànkāng de hǎo fāngfǎ ma?',
        npcLineVi: 'Thời gian này phải chú ý nghỉ ngơi nhiều, con thấy còn phương pháp nào tốt để hồi phục sức khỏe không?',
        contextHintVi:
          'Chia sẻ một “方法” (phương pháp) hồi phục khoa học, nhẹ nhàng như ăn uống điều độ và đi bộ sau bữa ăn.',
        choices: [
          {
            id: 'hsk3-b8-t3-c1',
            textZh: '医生说除了好好吃饭、多喝水，每天饭后散步十五分钟也是很好的方法。',
            pinyin:
              'Yīshēng shuō chúle hǎohāo chīfàn, duō hēshuǐ, měitiān fànhòu sànbù shíwǔ fēnzhōng yě shì hěn hǎo de fāngfǎ.',
            meaningVi:
              'Bác sĩ bảo ngoài ăn uống đầy đủ và uống nhiều nước, mỗi ngày đi bộ 15 phút sau bữa ăn cũng là cách rất tốt ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '这个方法真科学！以后每天晚饭后，妈妈陪你一起下楼散散步。',
            npcReplyPinyin:
              'Zhège fāngfǎ zhēn kēxué! Yǐhòu měitiān wǎnfàn hòu, māma péi nǐ yìqǐ xiàlóu sànsanbù.',
            npcReplyVi:
              'Cách này khoa học thật đấy! Từ nay tối nào ăn xong mẹ cũng xuống sân đi dạo cùng con nhé.',
            feedbackVi:
              'Rất chuẩn mực! Cấu trúc “除了……也……” kết hợp từ “方法” thể hiện kiến thức chăm sóc sức khỏe khoa học.',
          },
          {
            id: 'hsk3-b8-t3-c2',
            textZh: '我觉得明天直接去参加十公里跑步比赛最快。',
            pinyin: 'Wǒ juéde míngtiān zhíjiē qù cānjiā shí gōnglǐ pǎobù bǐsài zuì kuài.',
            meaningVi: 'Con thấy ngày mai đi thi chạy bộ 10 km luôn là hồi phục nhanh nhất.',
            isCorrect: false,
            npcExpression: 'surprised',
            npcReplyZh: '刚出院就跑十公里？那不是恢复健康，是要把身体累垮呀！',
            npcReplyPinyin:
              'Gāng chūyuàn jiù pǎo shí gōnglǐ? Nà búshì huīfù jiànkāng, shì yào bǎ shēntǐ lèikuǎ ya!',
            npcReplyVi: 'Vừa xuất viện đã chạy 10 cây số á? Đó không phải hồi phục mà là làm kiệt sức mất!',
            feedbackVi:
              'Quá sức và nguy hiểm đối với người vừa xuất viện; vận động hồi phục cần nhẹ nhàng tăng dần.',
          },
          {
            id: 'hsk3-b8-t3-c3',
            textZh: '最好的方法就是每天洗五次冷水澡。',
            pinyin: 'Zuì hǎo de fāngfǎ jiùshì měitiān xǐ wǔ cì lěngshuǐzǎo.',
            meaningVi: 'Phương pháp tốt nhất là mỗi ngày tắm nước lạnh năm lần.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '洗五次冷水澡肯定会着凉感冒的，这可一点儿也不科学！',
            npcReplyPinyin:
              'Xǐ wǔ cì lěngshuǐzǎo kěndìng huì zháoliáng gǎnmào de, zhè kě yìdiǎnr yě bù kēxué!',
            npcReplyVi: 'Tắm nước lạnh năm lần một ngày chắc chắn bị nhiễm lạnh ngay, phản khoa học quá!',
            feedbackVi:
              'Phản khoa học và dễ khiến cơ thể suy yếu sau khi vừa xuất viện.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 8 — HSK 3 · Bài 9 (Em gái × Ở trường) — 70 EXP (Khó)
  // ===========================================================================
  {
    id: 'hsk3_b9_em_gai_o_truong',
    titleVi: 'An ủi em gái sau trận thi đấu ở trường',
    titleZh: '在学校安慰比赛后的妹妹',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Bài 9 (打不好没关系)',
    targetVocab: [
      { hanzi: '比赛', pinyin: 'bǐsài', meaningVi: 'thi đấu, trận đấu' },
      { hanzi: '得分', pinyin: 'défēn', meaningVi: 'ghi điểm' },
      { hanzi: '成绩', pinyin: 'chéngjì', meaningVi: 'thành tích' },
      { hanzi: '运动员', pinyin: 'yùndòngyuán', meaningVi: 'vận động viên' },
      { hanzi: '练', pinyin: 'liàn', meaningVi: 'luyện tập' },
      { hanzi: '参加', pinyin: 'cānjiā', meaningVi: 'tham gia' },
      { hanzi: '没关系', pinyin: 'méi guānxi', meaningVi: 'không sao đâu' },
    ],
    npcId: 'em_gai',
    locationId: 'o_truong',
    unlockExpCost: 70,
    rewardExp: 80,
    introVi:
      'Em gái vừa thi đấu cầu lông ở trường nhưng kết quả chưa như ý nên đang rất buồn bã và tự ti. Hãy dùng lời động viên thật tinh tế để tiếp thêm tự tin cho em!',
    turns: [
      {
        id: 'hsk3-b9-t1',
        npcLineZh: '哥，今天的羽毛球比赛我得分太少了，成绩一点儿也不好，真丢人……',
        npcLinePinyin:
          'Gē, jīntiān de yǔmáoqiú bǐsài wǒ défēn tài shǎo le, chéngjì yìdiǎnr yě bù hǎo, zhēn diūrén……',
        npcLineVi:
          'Anh ơi, trận cầu lông hôm nay em ghi ít điểm quá, thành tích chẳng tốt chút nào, xấu hổ quá đi……',
        contextHintVi:
          'An ủi theo đúng tinh thần Bài 9 “打不好没关系”, ghi nhận sự dũng cảm của em khi lần đầu tham gia thi đấu.',
        choices: [
          {
            id: 'hsk3-b9-t1-c1',
            textZh: '打不好没关系，你第一次参加正式比赛，能坚持打完已经很棒了！',
            pinyin:
              'Dǎ bù hǎo méi guānxi, nǐ dì-yī cì cānjiā zhèngshì bǐsài, néng jiānchí dǎ wán yǐjīng hěn bàng le!',
            meaningVi:
              'Đánh chưa tốt cũng không sao đâu, em mới lần đầu tham gia thi đấu chính thức, kiên trì đánh hết trận đã giỏi lắm rồi!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '真的吗？我刚才一直觉得自己表现得特别差呢……',
            npcReplyPinyin:
              'Zhēn de ma? Wǒ gāngcái yìzhí juéde zìjǐ biǎoxiàn de tèbié chà ne……',
            npcReplyVi: 'Thật không anh? Lúc nãy giờ em cứ nghĩ mình thi đấu tệ lắm cơ……',
            feedbackVi:
              'Rất tinh tế và đúng tinh thần Bài 9 “打不好没关系”! Ghi nhận nỗ lực giúp em gái vơi hẳn cảm giác tự ti.',
          },
          {
            id: 'hsk3-b9-t1-c2',
            textZh: '谁让你平时不认真练，输了也是活该。',
            pinyin: 'Shuí ràng nǐ píngshí bù rènzhēn liàn, shū le yě shì huógāi.',
            meaningVi: 'Ai bảo bình thường không chịu tập nghiêm túc, thua là đáng đời thôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我平时明明练得很辛苦了！哥你怎么不安慰我反而说这种话！',
            npcReplyPinyin:
              'Wǒ píngshí míngmíng liàn de hěn xīnkǔ le! Gē nǐ zěnme bù ānwèi wǒ fǎn’ér shuō zhè zhǒng huà!',
            npcReplyVi: 'Bình thường em tập vất vả lắm mà! Anh không an ủi thì thôi sao lại nói thế!',
            feedbackVi:
              'Lời trách nặng nề khi em đang buồn sẽ làm em tổn thương sâu sắc.',
          },
          {
            id: 'hsk3-b9-t1-c3',
            textZh: '那你以后别去学校了，直接在家睡觉吧。',
            pinyin: 'Nà nǐ yǐhòu bié qù xuéxiào le, zhíjiē zài jiā shuìjiào ba.',
            meaningVi: 'Thế sau này em đừng đi học nữa, cứ ở nhà ngủ luôn đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '比赛输了一次就不用去上学了吗？哥你这建议也太奇怪了吧！',
            npcReplyPinyin:
              'Bǐsài shū le yí cì jiù búyòng qù shàngxué le ma? Gē nǐ zhè jiànyì yě tài qíguài le ba!',
            npcReplyVi: 'Thua một trận đấu mà bỏ học luôn à? Lời khuyên của anh kỳ cục quá!',
            feedbackVi:
              'Lời khuyên tiêu cực và phi lý, không giúp em lấy lại tinh thần.',
          },
        ],
      },
      {
        id: 'hsk3-b9-t2',
        npcLineZh: '可是别的同学打得像专业运动员一样，我觉得我怎么练都追不上他们。',
        npcLinePinyin:
          'Kěshì biéde tóngxué dǎ de xiàng zhuānyè yùndòngyuán yíyàng, wǒ juéde wǒ zěnme liàn dōu zhuī bú shàng tāmen.',
        npcLineVi:
          'Nhưng các bạn khác đánh giỏi như vận động viên chuyên nghiệp ấy, em thấy mình tập cỡ nào cũng không đuổi kịp họ.',
        contextHintVi:
          'Truyền cảm hứng bằng “运动员” (vận động viên) và “练” (luyện tập) để em hiểu thành công đến từ sự kiên trì.',
        choices: [
          {
            id: 'hsk3-b9-t2-c1',
            textZh: '那些运动员也是从小一点一点练出来的，主要看你愿不愿意继续坚持。',
            pinyin:
              'Nàxiē yùndòngyuán yě shì cóngxiǎo yìdiǎn yìdiǎn liàn chūlái de, zhǔyào kàn nǐ yuàn bu yuànyì jìxù jiānchí.',
            meaningVi:
              'Những vận động viên đó cũng tập dần từng chút từ nhỏ mới giỏi lên được, chủ yếu là xem em có muốn kiên trì tiếp không.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '你说得有道理！别人练得久，我只要肯坚持，肯定也能越打越好！',
            npcReplyPinyin:
              'Nǐ shuō de yǒu dàolǐ! Biérén liàn de jiǔ, wǒ zhǐyào kěn jiānchí, kěndìng yě néng yuè dǎ yuè hǎo!',
            npcReplyVi:
              'Anh nói đúng quá! Các bạn tập lâu hơn mình, chỉ cần em chịu kiên trì chắc chắn cũng sẽ đánh ngày càng giỏi!',
            feedbackVi:
              'Truyền cảm hứng tuyệt vời! Bạn sử dụng chuẩn “运动员”, “练出来” và “主要” giúp em gái lấy lại niềm tin.',
          },
          {
            id: 'hsk3-b9-t2-c2',
            textZh: '对呀，你本来就没有体育天赋，早点放弃也好。',
            pinyin: 'Duì ya, nǐ běnlái jiù méiyǒu tǐyù tiānfù, zǎodiǎn fàngqì yě hǎo.',
            meaningVi: 'Đúng rồi, vốn dĩ em đâu có năng khiếu thể thao, bỏ sớm cho khỏe.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼，我才不信呢！我明明很喜欢打羽毛球，干嘛要放弃！',
            npcReplyPinyin:
              'Hēng, wǒ cái bú xìn ne! Wǒ míngmíng hěn xǐhuan dǎ yǔmáoqiú, gànmá yào fàngqì!',
            npcReplyVi: 'Hứ, em chẳng tin đâu! Em thích đánh cầu lông lắm, việc gì phải bỏ cuộc!',
            feedbackVi:
              'Câu nói dập tắt động lực của em gái thay vì khuyến khích sự cố gắng.',
          },
          {
            id: 'hsk3-b9-t2-c3',
            textZh: '比赛主要靠运气，根本不用练。',
            pinyin: 'Bǐsài zhǔyào kào yùnqì, gēnběn búyòng liàn.',
            meaningVi: 'Thi đấu chủ yếu dựa vào may mắn thôi, hoàn toàn không cần luyện tập.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '羽毛球靠的是技术和体力，怎么可能光靠运气赢呢？',
            npcReplyPinyin:
              'Yǔmáoqiú kào de shì jìshù hé tǐlì, zěnme kěnéng guāng kào yùnqì yíng ne?',
            npcReplyVi: 'Cầu lông dựa vào kỹ thuật và thể lực chứ sao chỉ trông chờ may mắn mà thắng được?',
            feedbackVi:
              'Sai tinh thần thể thao: luyện tập bền bỉ mới là nền tảng tạo nên thành tích.',
          },
        ],
      },
      {
        id: 'hsk3-b9-t3',
        npcLineZh: '听你这么说我心里舒服多了。那周末你能陪我去公园再练一会儿吗？',
        npcLinePinyin:
          'Tīng nǐ zhème shuō wǒ xīnli shūfu duō le. Nà zhōumò nǐ néng péi wǒ qù gōngyuán zài liàn yíhuìr ma?',
        npcLineVi:
          'Nghe anh nói vậy lòng em nhẹ nhõm hẳn. Thế cuối tuần anh ra công viên tập thêm một lát với em được không?',
        contextHintVi:
          'Nhiệt tình đồng ý đi tập cùng em và tin tưởng lần “参加比赛” sau em sẽ tiến bộ rõ rệt.',
        choices: [
          {
            id: 'hsk3-b9-t3-c1',
            textZh: '当然可以！周末我陪你好好练，下次参加比赛肯定会有进步！',
            pinyin:
              'Dāngrán kěyǐ! Zhōumò wǒ péi nǐ hǎohāo liàn, xiàcì cānjiā bǐsài kěndìng huì yǒu jìnbù!',
            meaningVi:
              'Đương nhiên rồi! Cuối tuần anh tập thật chăm cùng em, lần tới đi thi đấu chắc chắn sẽ tiến bộ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '耶！哥你最好啦！那咱们拉钩，周六早上八点公园见！',
            npcReplyPinyin:
              'Yē! Gē nǐ zuì hǎo la! Nà zánmen lāgōu, zhōuliù zǎoshang bā diǎn gōngyuán jiàn!',
            npcReplyVi:
              'Yeah! Anh là tuyệt nhất! Mình ngoéo tay nhé, 8 giờ sáng thứ Bảy gặp ở công viên nha!',
            feedbackVi:
              'Tuyệt vời! Sự đồng hành nhiệt tình của người anh là món quà tinh thần lớn nhất giúp em gái tự tin hơn.',
          },
          {
            id: 'hsk3-b9-t3-c2',
            textZh: '周末我很忙，你自己找别人练吧，别烦我。',
            pinyin: 'Zhōumò wǒ hěn máng, nǐ zìjǐ zhǎo biérén liàn ba, bié fán wǒ.',
            meaningVi: 'Cuối tuần anh bận lắm, em tự tìm người khác tập đi, đừng làm phiền anh.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '刚刚还说得那么好听，一到真要帮忙就嫌烦了！',
            npcReplyPinyin:
              'Gānggāng hái shuō de nàme hǎotīng, yí dào zhēn yào bāngmáng jiù xián fán le!',
            npcReplyVi: 'Mới nãy còn nói hay thế mà vừa nhờ thật đã bảo phiền rồi!',
            feedbackVi:
              'Từ chối lạnh lùng khiến lời động viên trước đó mất đi sự chân thành.',
          },
          {
            id: 'hsk3-b9-t3-c3',
            textZh: '不行，公园里只准吃饭，不准打羽毛球。',
            pinyin: 'Bù xíng, gōngyuán lǐ zhǐ zhǔn chīfàn, bù zhǔn dǎ yǔmáoqiú.',
            meaningVi: 'Không được, trong công viên chỉ cho phép ăn cơm, cấm đánh cầu lông.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哪有只准吃饭不准运动的公园呀？大家都在公园打球锻炼呢！',
            npcReplyPinyin:
              'Nǎ yǒu zhǐ zhǔn chīfàn bù zhǔn yùndòng de gōngyuán ya? Dàjiā dōu zài gōngyuán dǎqiú duànliàn ne!',
            npcReplyVi: 'Có công viên nào chỉ cho ăn mà cấm thể thao đâu? Mọi người toàn ra đó đánh cầu rèn luyện mà!',
            feedbackVi:
              'Lý do vô lý và không đúng thực tế sinh hoạt ở công viên.',
          },
        ],
      },
    ],
  },
];
