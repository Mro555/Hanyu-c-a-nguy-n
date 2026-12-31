import { RoleplayScenario } from '../../types/roleplayGame';

/**
 * Đợt 3/6 — Kho truyện HSK 3 (Bài 10–18), Nhóm Xã giao & Ra ngoài (8 kịch bản hoàn chỉnh).
 * Bám sát bài khóa, từ vựng và cấu trúc ngữ pháp HSK 3 (3.0).
 */
export const HSK3_PART2_SCENARIOS: RoleplayScenario[] = [
  // ===========================================================================
  // KỊCH BẢN 1 — HSK 3 · Bài 12 (Bạn gái × Công viên)
  // ===========================================================================
  {
    id: 'hsk3_b12_ban_gai_cong_vien',
    titleVi: 'Dạo công viên ngắm hoa chuyển mùa',
    titleZh: '和女朋友在公园看花',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 12 (这个季节天气变化很快)',
    targetVocab: [
      { hanzi: '季节', pinyin: 'jìjié', meaningVi: 'mùa' },
      { hanzi: '变化', pinyin: 'biànhuà', meaningVi: 'thay đổi' },
      { hanzi: '开花', pinyin: 'kāihuā', meaningVi: 'nở hoa' },
      { hanzi: '四季', pinyin: 'sìjì', meaningVi: 'bốn mùa' },
      { hanzi: '地方', pinyin: 'dìfang', meaningVi: 'nơi chốn' },
      { hanzi: '街', pinyin: 'jiē', meaningVi: 'con phố' },
    ],
    npcId: 'ban_gai',
    locationId: 'cong_vien',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Buổi chiều chuyển mùa, bạn cùng bạn gái đi dạo công viên ngắm hoa nở rộ. Thời tiết bất chợt trở gió se lạnh — hãy thể hiện sự tinh tế và quan tâm nhé!',
    turns: [
      {
        id: 'hsk3-b12-t1',
        npcLineZh: '你看公园里的树都开花了，这个地方真漂亮！',
        npcLinePinyin:
          'Nǐ kàn gōngyuán lǐ de shù dōu kāihuā le, zhège dìfang zhēn piàoliang!',
        npcLineVi: 'Anh nhìn kìa, cây trong công viên đều nở hoa rồi, nơi này đẹp thật đấy!',
        contextHintVi:
          'Hưởng ứng niềm vui ngắm hoa của bạn gái và dành một lời khen ngọt ngào, tự nhiên.',
        choices: [
          {
            id: 'hsk3-b12-t1-c1',
            textZh: '是啊，这里的花开得真美，不过我觉得你比花更好看！',
            pinyin:
              'Shì a, zhèlǐ de huā kāi de zhēn měi, búguò wǒ juéde nǐ bǐ huā gèng hǎokàn!',
            meaningVi: 'Đúng vậy, hoa ở đây nở đẹp thật, nhưng anh thấy em còn đẹp hơn cả hoa!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哎呀，你今天怎么这么会说话！快帮我在花树下拍张照吧！',
            npcReplyPinyin:
              'Āiyā, nǐ jīntiān zěnme zhème huì shuōhuà! Kuài bāng wǒ zài huāshù xià pāi zhāng zhào ba!',
            npcReplyVi:
              'Ôi chao, hôm nay anh khéo nói thế! Mau chụp giúp em một tấm dưới gốc cây hoa đi!',
            feedbackVi:
              'Rất ngọt ngào và tự nhiên! Bạn dùng mượt mà bổ ngữ trình độ “开得真美” và câu so sánh “比花更好看”.',
          },
          {
            id: 'hsk3-b12-t1-c2',
            textZh: '我不想吃花，我们去买菜吧。',
            pinyin: 'Wǒ bù xiǎng chī huā, wǒmen qù mǎicài ba.',
            meaningVi: 'Anh không muốn ăn hoa đâu, mình đi mua rau đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '谁让你吃花啦？我只是说树上的花开得很好看呀！',
            npcReplyPinyin:
              'Shuí ràng nǐ chī huā la? Wǒ zhǐshì shuō shù shàng de huā kāi de hěn hǎokàn ya!',
            npcReplyVi: 'Ai bảo anh ăn hoa đâu? Em chỉ bảo hoa trên cây nở đẹp thôi mà!',
            feedbackVi:
              'Lệch hoàn toàn ngữ cảnh ngắm hoa trong công viên.',
          },
          {
            id: 'hsk3-b12-t1-c3',
            textZh: '花有什么好看的，走路累死了。',
            pinyin: 'Huā yǒu shénme hǎokàn de, zǒulù lèi sǐ le.',
            meaningVi: 'Hoa có gì mà đẹp chứ, đi bộ mệt muốn chết.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '好不容易出来散步，你这么说真是太扫兴了！',
            npcReplyPinyin:
              'Hǎobùróngyì chūlái sànbù, nǐ zhème shuō zhēn shì tài sǎoxìng le!',
            npcReplyVi: 'Khó khăn lắm mới ra ngoài đi dạo cùng nhau, anh nói vậy cụt hứng quá đi!',
            feedbackVi:
              'Lời than vãn này phá hỏng bầu không khí lãng mạn khi đi dạo cùng bạn gái.',
          },
        ],
      },
      {
        id: 'hsk3-b12-t2',
        npcLineZh: '哎呀，突然刮风了，刚才还挺暖和的，现在有点儿冷。',
        npcLinePinyin:
          'Āiyā, tūrán guāfēng le, gāngcái hái tǐng nuǎnhuo de, xiànzài yǒudiǎnr lěng.',
        npcLineVi: 'Ôi, tự nhiên nổi gió rồi, lúc nãy còn khá ấm mà giờ hơi lạnh rồi.',
        contextHintVi:
          'Nhắc đúng câu Bài 12 “这个季节天气变化很快” và chủ động đưa áo khoác cho bạn gái.',
        choices: [
          {
            id: 'hsk3-b12-t2-c1',
            textZh: '这个季节天气变化很快，把我的外套穿上吧，别感冒了！',
            pinyin:
              'Zhège jìjié tiānqì biànhuà hěn kuài, bǎ wǒ de wàitào chuān shàng ba, bié gǎnmào le!',
            meaningVi:
              'Mùa này thời tiết thay đổi nhanh lắm, em mặc áo khoác của anh vào đi, kẻo bị cảm lạnh đấy!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哇，你的外套好暖和！有你在身边真安心。',
            npcReplyPinyin:
              'Wa, nǐ de wàitào hǎo nuǎnhuo! Yǒu nǐ zài shēnbiān zhēn ānxīn.',
            npcReplyVi: 'Oa, áo khoác của anh ấm quá đi! Có anh bên cạnh em thấy yên tâm thật.',
            feedbackVi:
              'Chuẩn Bài 12 “这个季节天气变化很快” kết hợp câu chữ “把” cực tinh tế và ghi điểm tuyệt đối!',
          },
          {
            id: 'hsk3-b12-t2-c2',
            textZh: '谁让你出门穿这么少的？冷就忍着吧。',
            pinyin: 'Shuí ràng nǐ chūmén chuān zhème shǎo de? Lěng jiù rěnzhe ba.',
            meaningVi: 'Ai bảo ra đường mặc ít thế? Lạnh thì chịu đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼，我不理你了！一点儿都不知道关心人！',
            npcReplyPinyin:
              'Hēng, wǒ bù lǐ nǐ le! Yìdiǎnr dōu bù zhīdào guānxīn rén!',
            npcReplyVi: 'Hứ, em chẳng thèm nói chuyện với anh nữa! Chẳng biết quan tâm người khác gì cả!',
            feedbackVi:
              'Cách nói trách móc quá vô tâm khiến bạn gái giận dỗi ngay.',
          },
          {
            id: 'hsk3-b12-t2-c3',
            textZh: '四季一共有八个月，今天是冬天。',
            pinyin: 'Sìjì yígòng yǒu bā gè yuè, jīntiān shì dōngtiān.',
            meaningVi: 'Bốn mùa tổng cộng có tám tháng, hôm nay là mùa đông.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '一年四季明明有十二个月，而且现在树都开花了哪是冬天呀？',
            npcReplyPinyin:
              'Yìnián sìjì míngmíng yǒu shí’èr gè yuè, érqiě xiànzài shù dōu kāihuā le nǎ shì dōngtiān ya?',
            npcReplyVi:
              'Một năm bốn mùa rõ ràng có 12 tháng, với lại cây đang nở hoa sao lại là mùa đông được?',
            feedbackVi:
              'Sai cả kiến thức thường thức (“四季” = 12 tháng) lẫn lạc đề khi bạn gái đang thấy lạnh.',
          },
        ],
      },
      {
        id: 'hsk3-b12-t3',
        npcLineZh: '谢谢你！前面的街上新开了一家奶茶店，咱们去喝杯热的吧？',
        npcLinePinyin:
          'Xièxie nǐ! Qiánmiàn de jiē shàng xīn kāi le yì jiā nǎichádiàn, zánmen qù hē bēi rè de ba?',
        npcLineVi: 'Cảm ơn anh! Con phố phía trước mới mở một tiệm trà sữa, mình qua uống ly nóng nhé?',
        contextHintVi:
          'Hưởng ứng nhiệt tình và dùng từ “街” (con phố) cùng ý làm ấm tay trong gió lạnh.',
        choices: [
          {
            id: 'hsk3-b12-t3-c1',
            textZh: '好主意！去街上买两杯热奶茶，顺便暖暖手。',
            pinyin: 'Hǎo zhǔyi! Qù jiē shàng mǎi liǎng bēi rè nǎichá, shùnbiàn nuǎnnuan shǒu.',
            meaningVi: 'Ý hay đấy! Ra phố mua hai ly trà sữa nóng, tiện thể sưởi ấm tay luôn.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '走吧走吧！听说他们家的珍珠热奶茶超级好喝！',
            npcReplyPinyin:
              'Zǒu ba zǒu ba! Tīngshuō tāmen jiā de zhēnzhū rè nǎichá chāojí hǎohē!',
            npcReplyVi: 'Đi thôi đi thôi! Nghe nói trà sữa trân châu nóng của quán đó siêu ngon luôn!',
            feedbackVi:
              'Rất hào hứng và tinh tế! Bạn dùng chuẩn danh từ “街” cùng động từ lặp lại “暖暖手” (sưởi ấm tay).',
          },
          {
            id: 'hsk3-b12-t3-c2',
            textZh: '太远了，你自己走过去买吧。',
            pinyin: 'Tài yuǎn le, nǐ zìjǐ zǒu guòqù mǎi ba.',
            meaningVi: 'Xa quá, em tự đi bộ qua đó mà mua đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '就在前面拐角而已，你连陪我走几步都不愿意吗？',
            npcReplyPinyin:
              'Jiù zài qiánmiàn guǎijiǎo éryǐ, nǐ lián péi wǒ zǒu jǐ bù dōu bú yuànyì ma?',
            npcReplyVi: 'Ở ngay góc phố phía trước thôi mà, đi cùng em mấy bước anh cũng không chịu à?',
            feedbackVi:
              'Phản hồi lạnh lùng làm mất điểm hoàn toàn trong buổi hẹn hò.',
          },
          {
            id: 'hsk3-b12-t3-c3',
            textZh: '奶茶店里可以买火车票吗？',
            pinyin: 'Nǎichádiàn lǐ kěyǐ mǎi huǒchēpiào ma?',
            meaningVi: 'Trong tiệm trà sữa có mua được vé tàu hỏa không?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '奶茶店只卖饮料和甜点，怎么可能卖火车票呀！',
            npcReplyPinyin:
              'Nǎichádiàn zhǐ mài yǐnliào hé tiándiǎn, zěnme kěnéng mài huǒchēpiào ya!',
            npcReplyVi: 'Tiệm trà sữa chỉ bán đồ uống và bánh ngọt thôi, làm gì có bán vé tàu hỏa!',
            feedbackVi:
              'Câu hỏi lạc đề hoàn toàn so với lời rủ đi uống trà sữa nóng.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 2 — HSK 3 · Bài 13 (Bà hàng xóm × Ở nhà)
  // ===========================================================================
  {
    id: 'hsk3_b13_hang_xom_o_nha',
    titleVi: 'Trò chuyện với bà hàng xóm trước cổng nhà',
    titleZh: '在家门口和邻居阿姨聊天儿',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 13 (我的新邻居来自英国)',
    targetVocab: [
      { hanzi: '邻居', pinyin: 'línjū', meaningVi: 'hàng xóm' },
      { hanzi: '聊天儿', pinyin: 'liáotiānr', meaningVi: 'trò chuyện' },
      { hanzi: '做客', pinyin: 'zuòkè', meaningVi: 'đến chơi nhà' },
      { hanzi: '来自', pinyin: 'láizì', meaningVi: 'đến từ' },
      { hanzi: '北方', pinyin: 'běifāng', meaningVi: 'phương Bắc' },
      { hanzi: '请客', pinyin: 'qǐngkè', meaningVi: 'mời khách' },
    ],
    npcId: 'hang_xom',
    locationId: 'o_nha',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Vừa về đến trước cổng nhà, bạn gặp bà hàng xóm thân thiện đang hỏi thăm chuyện người hàng xóm mới chuyển đến và mời sang nhà chơi.',
    turns: [
      {
        id: 'hsk3-b13-t1',
        npcLineZh: '小原回来啦！听说楼上搬来一位新邻居，你知道他来自哪里吗？',
        npcLinePinyin:
          'Xiǎo Yuán huílai la! Tīngshuō lóushàng bān lái yí wèi xīn línjū, nǐ zhīdào tā láizì nǎlǐ ma?',
        npcLineVi:
          'Nguyên về rồi à! Nghe nói tầng trên mới chuyển tới một người hàng xóm mới, cháu có biết anh ấy đến từ đâu không?',
        contextHintVi:
          'Chào lễ phép “阿姨好”, dùng “聊天儿”, “来自” và “北方” kể lại ấn tượng tốt về hàng xóm mới.',
        choices: [
          {
            id: 'hsk3-b13-t1-c1',
            textZh: '阿姨好！我昨天和他聊天儿了，他来自北方，人非常热情。',
            pinyin:
              'Āyí hǎo! Wǒ zuótiān hé tā liáotiānr le, tā láizì běifāng, rén fēicháng rèqíng.',
            meaningVi:
              'Cháu chào cô ạ! Hôm qua cháu có trò chuyện với anh ấy rồi, anh ấy đến từ phương Bắc, người rất nhiệt tình.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哎哟，北方人最爽快了！有好邻居住楼上真让人高兴。',
            npcReplyPinyin:
              'Āiyō, běifāngrén zuì shuǎngkuai le! Yǒu hǎo línjū zhù lóushàng zhēn ràng rén gāoxìng.',
            npcReplyVi:
              'Ôi chao, người phương Bắc xởi lởi lắm! Có hàng xóm tốt ở tầng trên thật là đáng mừng.',
            feedbackVi:
              'Lễ phép và trôi chảy! Bạn đã dùng chuẩn các từ trọng tâm Bài 13: “聊天儿、来自、北方”.',
          },
          {
            id: 'hsk3-b13-t1-c2',
            textZh: '我不管别人来自哪里，别问我。',
            pinyin: 'Wǒ bù guǎn biérén láizì nǎlǐ, bié wèn wǒ.',
            meaningVi: 'Cháu chẳng quan tâm người khác đến từ đâu, đừng hỏi cháu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '这孩子今天怎么火气这么大？阿姨也就随口问一句嘛。',
            npcReplyPinyin:
              'Zhè háizi jīntiān zěnme huǒqì zhème dà? Āyí yě jiù suíkǒu wèn yí jù ma.',
            npcReplyVi: 'Đứa trẻ này hôm nay sao nóng tính thế? Cô chỉ tiện miệng hỏi một câu thôi mà.',
            feedbackVi:
              'Cách trả lời bất lịch sự với người lớn tuổi trong khu phố.',
          },
          {
            id: 'hsk3-b13-t1-c3',
            textZh: '新邻居是一只大熊猫。',
            pinyin: 'Xīn línjū shì yì zhī dàxióngmāo.',
            meaningVi: 'Hàng xóm mới là một con gấu trúc khổng lồ ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '大熊猫住在动物园里，怎么会搬到咱们小区来住呀？',
            npcReplyPinyin:
              'Dàxióngmāo zhù zài dòngwùyuán lǐ, zěnme huì bān dào zánmen xiǎoqū lái zhù ya?',
            npcReplyVi: 'Gấu trúc sống ở sở thú chứ sao lại chuyển vào khu chung cư mình ở được cháu?',
            feedbackVi:
              'Nói đùa vô lý khi đang trò chuyện hỏi thăm nghiêm túc với bà hàng xóm.',
          },
        ],
      },
      {
        id: 'hsk3-b13-t2',
        npcLineZh: '真巧啊！我刚煮了绿豆汤，等会儿有空来阿姨家做客吧！',
        npcLinePinyin:
          'Zhēn qiǎo a! Wǒ gāng zhǔ le lǜdòutāng, děng huìr yǒukòng lái āyí jiā zuòkè ba!',
        npcLineVi: 'Trùng hợp quá! Cô vừa nấu chè đậu xanh xong, lát rảnh sang nhà cô chơi nhé!',
        contextHintVi:
          'Cảm ơn sự hiếu khách của cô và nhận lời sang nhà “做客” (đến chơi nhà) thật lễ nghĩa.',
        choices: [
          {
            id: 'hsk3-b13-t2-c1',
            textZh: '谢谢阿姨！您太客气了，我放好东西一会儿就过去做客！',
            pinyin:
              'Xièxie āyí! Nín tài kèqi le, wǒ fàng hǎo dōngxi yíhuìr jiù guòqù zuòkè!',
            meaningVi: 'Cháu cảm ơn cô ạ! Cô khách sáo quá, cháu cất đồ xong lát sang nhà cô chơi ngay!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '好嘞！阿姨给你盛一大碗冰镇的，消消暑！',
            npcReplyPinyin:
              'Hǎolei! Āyí gěi nǐ chéng yí dà wǎn bīngzhèn de, xiāoxiaoshǔ!',
            npcReplyVi: 'Được luôn! Cô múc cho cháu một bát lớn ướp lạnh ăn cho mát nhé!',
            feedbackVi:
              'Chuẩn mực lễ nghĩa xã giao! Cụm “您太客气了” và “过去做客” rất tự nhiên, gây thiện cảm ngay.',
          },
          {
            id: 'hsk3-b13-t2-c2',
            textZh: '我不爱喝您煮的汤，别叫我了。',
            pinyin: 'Wǒ bú ài hē nín zhǔ de tāng, bié jiào wǒ le.',
            meaningVi: 'Cháu không thích uống chè cô nấu đâu, đừng gọi cháu nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '不爱喝也没关系，不过这么直白地拒绝可有点儿伤阿姨的心哦。',
            npcReplyPinyin:
              'Bú ài hē yě méi guānxi, búguò zhème zhíbái de jùjué kě yǒudiǎnr shāng āyí de xīn o.',
            npcReplyVi: 'Không thích uống cũng không sao, nhưng từ chối thẳng thừng thế làm cô hơi buồn đấy.',
            feedbackVi:
              'Từ chối thô lỗ dễ làm phật lòng tình làng nghĩa xóm.',
          },
          {
            id: 'hsk3-b13-t2-c3',
            textZh: '绿豆汤可以用来洗衣服吗？',
            pinyin: 'Lǜdòutāng kěyǐ yòng lái xǐ yīfu ma?',
            meaningVi: 'Chè đậu xanh có dùng để giặt quần áo được không cô?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '绿豆汤是夏天喝的甜汤，洗衣服岂不是越洗越黏？',
            npcReplyPinyin:
              'Lǜdòutāng shì xiàtiān hē de tiántāng, xǐ yīfu qǐ búshì yuè xǐ yuè nián?',
            npcReplyVi: 'Chè đậu xanh để uống giải nhiệt mùa hè mà, giặt áo quần thì chỉ có dính thêm thôi!',
            feedbackVi:
              'Câu hỏi lạc đề hoàn toàn so với lời mời sang chơi.',
          },
        ],
      },
      {
        id: 'hsk3-b13-t3',
        npcLineZh: '周末小区还有邻居晚会，你们全家都去参加吧？',
        npcLinePinyin:
          'Zhōumò xiǎoqū hái yǒu línjū wǎnhuì, nǐmen quánjiā dōu qù cānjiā ba?',
        npcLineVi: 'Cuối tuần khu chung cư mình còn có buổi giao lưu hàng xóm, cả nhà cháu cùng đi nhé?',
        contextHintVi:
          'Vui vẻ nhận lời tham gia và dùng “聊天儿” thể hiện không khí gần gũi, hòa đồng.',
        choices: [
          {
            id: 'hsk3-b13-t3-c1',
            textZh: '一定去！到时候大家一起聊天儿，肯定特别热闹。',
            pinyin: 'Yídìng qù! Dàoshíhou dàjiā yìqǐ liáotiānr, kěndìng tèbié rènao.',
            meaningVi: 'Nhất định đi ạ! Lúc đó mọi người cùng trò chuyện chắc chắn sẽ vui và rộn ràng lắm.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '太好了！我还打算请客带一盘拿手菜过去给大家尝尝呢！',
            npcReplyPinyin:
              'Tài hǎo le! Wǒ hái dǎsuàn qǐngkè dài yì pán náshǒucài guòqù gěi dàjiā chángchang ne!',
            npcReplyVi: 'Tuyệt quá! Cô còn định mang một đĩa món tủ sang chiêu đãi mọi người nếm thử đấy!',
            feedbackVi:
              'Thân thiện và hòa đồng! Bạn dùng rất tự nhiên “到时候” (đến lúc đó) và “热闹” (náo nhiệt, vui vẻ).',
          },
          {
            id: 'hsk3-b13-t3-c2',
            textZh: '晚会太吵了，我最讨厌跟邻居见面。',
            pinyin: 'Wǎnhuì tài chǎo le, wǒ zuì tǎoyàn gēn línjū jiànmiàn.',
            meaningVi: 'Buổi tiệc ồn lắm, cháu ghét nhất là gặp mặt hàng xóm.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '远亲不如近邻，邻里之间互相照应才好呀。',
            npcReplyPinyin:
              'Yuǎnqīn bùrú jìnlín, línlǐ zhījiān hùxiāng zhàoyìng cái hǎo ya.',
            npcReplyVi: 'Bán anh em xa mua láng giềng gần, hàng xóm láng giềng qua lại với nhau mới quý chứ.',
            feedbackVi:
              'Câu trả lời thiếu thiện chí khi đang nói chuyện với chính bà hàng xóm.',
          },
          {
            id: 'hsk3-b13-t3-c3',
            textZh: '周末我要去办公室开会。',
            pinyin: 'Zhōumò wǒ yào qù bàngōngshì kāihuì.',
            meaningVi: 'Cuối tuần cháu phải đến văn phòng họp.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哎呀，小原你不是还在读书吗？周末哪来的办公室开会呀？',
            npcReplyPinyin:
              'Āiyā, Xiǎo Yuán nǐ búshì hái zài dúshū ma? Zhōumò nǎ lái de bàngōngshì kāihuì ya?',
            npcReplyVi: 'Ủa, Nguyên vẫn đang đi học mà, cuối tuần đâu ra văn phòng họp thế cháu?',
            feedbackVi:
              'Lệch mạch trò chuyện thân mật về buổi liên hoan hàng xóm cuối tuần.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 3 — HSK 3 · Bài 15 (Tài xế Taxi × Ở trên xe)
  // ===========================================================================
  {
    id: 'hsk3_b15_taxi_tren_xe',
    titleVi: 'Hỏi bác tài xế địa điểm nổi tiếng',
    titleZh: '在出租车上问司机附近景点',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 15 (我是半个南京人)',
    targetVocab: [
      { hanzi: '有名', pinyin: 'yǒumíng', meaningVi: 'nổi tiếng' },
      { hanzi: '马路', pinyin: 'mǎlù', meaningVi: 'đường phố' },
      { hanzi: '景点', pinyin: 'jǐngdiǎn', meaningVi: 'điểm tham quan' },
      { hanzi: '附近', pinyin: 'fùjìn', meaningVi: 'gần đây' },
      { hanzi: '草地', pinyin: 'cǎodì', meaningVi: 'bãi cỏ' },
    ],
    npcId: 'tai_xe_taxi',
    locationId: 'tren_xe',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Bạn vừa lên xe taxi đi tham quan thành phố. Bác tài xế rất am hiểu đường sá và nhiệt tình giới thiệu các danh thắng, quán ngon gần đó.',
    turns: [
      {
        id: 'hsk3-b15-t1',
        npcLineZh: '小伙子，去哪儿啊？我看你像是来玩的，要去哪几个景点？',
        npcLinePinyin:
          'Xiǎohuǒzi, qù nǎr a? Wǒ kàn nǐ xiàng shì lái wán de, yào qù nǎ jǐ gè jǐngdiǎn?',
        npcLineVi: 'Chàng trai đi đâu thế? Bác nhìn cháu giống đi chơi, định đi những điểm tham quan nào?',
        contextHintVi:
          'Gọi lễ phép “师傅” (bác tài) và báo rõ điểm đến bằng từ “有名” (nổi tiếng) và “景点” (điểm tham quan).',
        choices: [
          {
            id: 'hsk3-b15-t1-c1',
            textZh: '师傅您好！麻烦去市中心最有名的那个公园景点。',
            pinyin: 'Shīfu nín hǎo! Máfan qù shìzhōngxīn zuì yǒumíng de nàge gōngyuán jǐngdiǎn.',
            meaningVi: 'Cháu chào bác tài ạ! Phiền bác chở tới điểm tham quan công viên nổi tiếng nhất trung tâm thành phố.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '好嘞，坐稳啦！那儿可是咱们这儿的招牌景点，一准儿让你满意！',
            npcReplyPinyin:
              'Hǎolei, zuòwěn la! Nàr kěshì zánmen zhèr de zhāopái jǐngdiǎn, yìzhǔnr ràng nǐ mǎnyì!',
            npcReplyVi: 'Ok luôn, ngồi vững nhé! Chỗ đó là thắng cảnh trứ danh ở đây đấy, đảm bảo cháu mê ngay!',
            feedbackVi:
              'Rất chuẩn khẩu ngữ Trung Quốc! Gọi tài xế là “师傅” kèm “麻烦” rất lịch sự, dùng đúng “有名、景点”.',
          },
          {
            id: 'hsk3-b15-t1-c2',
            textZh: '师傅，给我来两斤新鲜的猪肉。',
            pinyin: 'Shīfu, gěi wǒ lái liǎng jīn xīnxiān de zhūròu.',
            meaningVi: 'Bác tài ơi, cho cháu hai cân thịt lợn tươi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，我这是出租车，可不是菜市场肉摊儿呀！',
            npcReplyPinyin:
              'Hāhā, wǒ zhè shì chūzūchē, kě búshì càishìchǎng ròutānr ya!',
            npcReplyVi: 'Haha, đây là xe taxi chứ đâu phải sạp thịt ngoài chợ đâu cháu!',
            feedbackVi:
              'Nhầm ngữ cảnh tài xế taxi với cô bán thịt ở chợ.',
          },
          {
            id: 'hsk3-b15-t1-c3',
            textZh: '你别多问，随便往哪儿开都行。',
            pinyin: 'Nǐ bié duō wèn, suíbiàn wǎng nǎr kāi dōu xíng.',
            meaningVi: 'Ông đừng hỏi nhiều, thích lái đi đâu thì lái.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '你不说地址，我怎么知道往哪条马路开呀？',
            npcReplyPinyin: 'Nǐ bù shuō dìzhǐ, wǒ zěnme zhīdào wǎng nǎ tiáo mǎlù kāi ya?',
            npcReplyVi: 'Cháu không nói địa chỉ thì bác biết chạy đường nào được?',
            feedbackVi:
              'Vừa thô lỗ vừa không cung cấp điểm đến cho bác tài.',
          },
        ],
      },
      {
        id: 'hsk3-b15-t2',
        npcLineZh: '没问题！我在这座城市开了二十年车，算半个本地人了，前面的马路风景可美了！',
        npcLinePinyin:
          'Méi wèntí! Wǒ zài zhè zuò chéngshì kāi le èrshí nián chē, suàn bàn gè běndìrén le, qiánmiàn de mǎlù fēngjǐng kě měi le!',
        npcLineVi:
          'Không vấn đề! Bác lái xe ở thành phố này hai mươi năm rồi, cũng coi như nửa người bản địa, con đường phía trước cảnh đẹp lắm!',
        contextHintVi:
          'Khen khéo sự rành đường của bác tài và tranh thủ hỏi quán ăn ngon ở “附近” (gần đó).',
        choices: [
          {
            id: 'hsk3-b15-t2-c1',
            textZh: '哇，那太好了！师傅，请问那个景点附近有什么好吃的饭馆吗？',
            pinyin:
              'Wa, nà tài hǎo le! Shīfu, qǐngwèn nàge jǐngdiǎn fùjìn yǒu shénme hǎochī de fànguǎn ma?',
            meaningVi: 'Ồ, tuyệt quá! Bác tài ơi, cho cháu hỏi gần điểm tham quan đó có quán ăn nào ngon không ạ?',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '有！公园西门马路旁边有家老字号面馆，汤鲜面劲道，本地人都爱去！',
            npcReplyPinyin:
              'Yǒu! Gōngyuán xīmén mǎlù pángbiān yǒu jiā lǎozìhào miànguǎn, tāng xiān miàn jìndào, běndìrén dōu ài qù!',
            npcReplyVi:
              'Có chứ! Cạnh đường cổng Tây công viên có tiệm mì lâu đời, nước dùng ngọt mì dai, dân bản địa ai cũng mê!',
            feedbackVi:
              'Giao tiếp rất duyên! Hỏi kinh nghiệm quán ngon “附近” từ bác tài địa phương là cách bắt chuyện cực tự nhiên.',
          },
          {
            id: 'hsk3-b15-t2-c2',
            textZh: '你开车别说话，吵死了。',
            pinyin: 'Nǐ kāichē bié shuōhuà, chǎo sǐ le.',
            meaningVi: 'Ông lái xe thì im đi, ồn chết được.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '行行行，我不说了，好心给你介绍景点还嫌吵。',
            npcReplyPinyin:
              'Xíng xíng xíng, wǒ bù shuō le, hǎoxīn gěi nǐ jièshào jǐngdiǎn hái xián chǎo.',
            npcReplyVi: 'Được rồi, tôi không nói nữa, có lòng giới thiệu cảnh đẹp mà còn chê ồn.',
            feedbackVi:
              'Quá cộc cằn với bác tài đang nhiệt tình giới thiệu thành phố.',
          },
          {
            id: 'hsk3-b15-t2-c3',
            textZh: '马路上可以种西瓜吗？',
            pinyin: 'Mǎlù shàng kěyǐ zhòng xīguā ma?',
            meaningVi: 'Trên đường phố có trồng dưa hấu được không bác?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '马路是柏油路，车来车往的，怎么能种西瓜呢？',
            npcReplyPinyin:
              'Mǎlù shì bǎiyóulù, chēlái-chēwǎng de, zěnme néng zhòng xīguā ne?',
            npcReplyVi: 'Đường nhựa xe cộ chạy tấp nập thế này sao trồng dưa hấu được cháu?',
            feedbackVi:
              'Câu hỏi vô nghĩa, lệch mạch trò chuyện về du lịch.',
          },
        ],
      },
      {
        id: 'hsk3-b15-t3',
        npcLineZh: '到了！就在马路对面，进去能看到一大片绿色的草地，祝你玩得开心！',
        npcLinePinyin:
          'Dào le! Jiù zài mǎlù duìmiàn, jìnqù néng kàndào yí dà piàn lǜsè de cǎodì, zhù nǐ wán de kāixīn!',
        npcLineVi: 'Tới nơi rồi! Ngay bên kia đường đấy, bước vào sẽ thấy một bãi cỏ xanh mướt, chúc cháu chơi vui nhé!',
        contextHintVi:
          'Cảm ơn bác tài, xác nhận đã thanh toán tiền xe và chúc bác lái xe an toàn trước khi xuống xe.',
        choices: [
          {
            id: 'hsk3-b15-t3-c1',
            textZh: '谢谢师傅，车费我扫码付好了，您路上慢点儿开！',
            pinyin:
              'Xièxie shīfu, chēfèi wǒ sǎomǎ fù hǎo le, nín lùshang màn diǎnr kāi!',
            meaningVi: 'Cảm ơn bác tài ạ, tiền xe cháu quét mã thanh toán xong rồi, bác đi đường cẩn thận nhé!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '收到啦！小伙子真懂礼貌，欢迎下次再来咱们城市玩！',
            npcReplyPinyin:
              'Shōudào la! Xiǎohuǒzi zhēn dǒng lǐmào, huānyíng xiàcì zài lái zánmen chéngshì wán!',
            npcReplyVi: 'Bác nhận được tiền rồi! Chàng trai lịch sự quá, lần sau nhớ ghé thành phố bác chơi nữa nhé!',
            feedbackVi:
              'Trọn vẹn chuẩn mực! Câu “车费我扫码付好了” và lời chúc “慢点儿开” rất thực tế tại Trung Quốc.',
          },
          {
            id: 'hsk3-b15-t3-c2',
            textZh: '我不付钱，你自己走吧。',
            pinyin: 'Wǒ bú fùqián, nǐ zìjǐ zǒu ba.',
            meaningVi: 'Cháu không trả tiền đâu, bác tự đi đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '坐车怎么能不付车费呢？小伙子别开这种玩笑！',
            npcReplyPinyin: 'Zuòchē zěnme néng bú fù chēfèi ne? Xiǎohuǒzi bié kāi zhè zhǒng wánxiào!',
            npcReplyVi: 'Đi xe sao lại không trả tiền? Chàng trai đừng đùa kiểu đó nhé!',
            feedbackVi:
              'Sai chuẩn mực ứng xử: đi taxi cần thanh toán cước đầy đủ và lịch sự.',
          },
          {
            id: 'hsk3-b15-t3-c3',
            textZh: '草地是红色的，我不想下车。',
            pinyin: 'Cǎodì shì hóngsè de, wǒ bù xiǎng xiàchē.',
            meaningVi: 'Bãi cỏ màu đỏ cơ, cháu không muốn xuống xe đâu.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '草地明明绿油油的，哪是红色的？到站啦快下车吧！',
            npcReplyPinyin:
              'Cǎodì míngmíng lǜyóuyóu de, nǎ shì hóngsè de? Dàozhàn la kuài xiàchē ba!',
            npcReplyVi: 'Bãi cỏ rõ ràng xanh mướt mà sao lại màu đỏ? Tới nơi rồi xuống xe thôi cháu!',
            feedbackVi:
              'Lạc đề và trái thực tế khi đã đến đúng điểm tham quan.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 4 — HSK 3 · Bài 16 & 18 (Cô bán thịt × Ở chợ)
  // ===========================================================================
  {
    id: 'hsk3_b16_18_co_ban_thit_o_cho',
    titleVi: 'Mua thịt ở chợ về gói sủi cảo',
    titleZh: '在菜市场买肉包饺子',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 16 & 18 (牛羊 / 我学会了包饺子)',
    targetVocab: [
      { hanzi: '牛', pinyin: 'niú', meaningVi: 'bò' },
      { hanzi: '羊', pinyin: 'yáng', meaningVi: 'dê, cừu' },
      { hanzi: '新鲜', pinyin: 'xīnxiān', meaningVi: 'tươi' },
      { hanzi: '包饺子', pinyin: 'bāo jiǎozi', meaningVi: 'gói sủi cảo' },
      { hanzi: '过节', pinyin: 'guòjié', meaningVi: 'đón lễ' },
      { hanzi: '学会', pinyin: 'xuéhuì', meaningVi: 'học được' },
    ],
    npcId: 'co_ban_thit',
    locationId: 'o_cho',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Sắp đến dịp lễ, bạn vừa học được cách gói sủi cảo nên ra chợ sáng chọn mua thịt tươi ngon tại sạp quen của cô bán thịt.',
    turns: [
      {
        id: 'hsk3-b1618-t1',
        npcLineZh: '小帅哥，今天菜市场有新鲜的猪肉，还有牛肉和羊肉，你想买哪一种？',
        npcLinePinyin:
          'Xiǎoshuàigē, jīntiān càishìchǎng yǒu xīnxiān de zhūròu, hái yǒu niúròu hé yángròu, nǐ xiǎng mǎi nǎ yì zhǒng?',
        npcLineVi: 'Cháu trai đẹp trai ơi, hôm nay chợ có thịt lợn tươi, còn có cả thịt bò và thịt cừu, cháu muốn mua loại nào?',
        contextHintVi:
          'Khoe với cô bạn vừa “学会了包饺子” (học được gói sủi cảo) và hỏi mua hai cân thịt lợn “新鲜” (tươi).',
        choices: [
          {
            id: 'hsk3-b1618-t1-c1',
            textZh: '阿姨好！我刚学会了包饺子，想买两斤新鲜的猪肉做馅儿。',
            pinyin:
              'Āyí hǎo! Wǒ gāng xuéhuì le bāo jiǎozi, xiǎng mǎi liǎng jīn xīnxiān de zhūròu zuò xiànr.',
            meaningVi: 'Cháu chào cô ạ! Cháu mới học được cách gói sủi cảo, muốn mua hai cân thịt lợn tươi về làm nhân.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哎哟，现在的年轻人会包饺子可真能干！这块前腿肉最嫩了！',
            npcReplyPinyin:
              'Āiyō, xiànzài de niánqīngrén huì bāo jiǎozi kě zhēn nénggàn! Zhè kuài qiántuǐròu zuì nèn le!',
            npcReplyVi: 'Chà, thanh niên bây giờ mà biết gói sủi cảo là khéo lắm đấy! Miếng thịt chân giò trước này mềm nhất luôn!',
            feedbackVi:
              'Chuẩn Bài 18 “我学会了包饺子” kết hợp từ vựng đi chợ “两斤新鲜的猪肉” cực tự nhiên!',
          },
          {
            id: 'hsk3-b1618-t1-c2',
            textZh: '阿姨，我想买一只大熊猫回家养。',
            pinyin: 'Āyí, wǒ xiǎng mǎi yì zhī dàxióngmāo huí jiā yǎng.',
            meaningVi: 'Cô ơi, cháu muốn mua một con gấu trúc mang về nhà nuôi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，大熊猫可是国宝，不能随便买，阿姨这儿只卖猪肉牛肉和羊肉！',
            npcReplyPinyin:
              'Hāhā, dàxióngmāo kěshì guóbǎo, bù néng suíbiàn mǎi, āyí zhèr zhǐ mài zhūròu niúròu hé yángròu!',
            npcReplyVi: 'Haha, gấu trúc là quốc bảo sao mua bán tùy tiện được, sạp cô chỉ bán thịt lợn, bò, cừu thôi!',
            feedbackVi:
              'Lệch hoàn toàn ngữ cảnh mua thịt ở chợ.',
          },
          {
            id: 'hsk3-b1618-t1-c3',
            textZh: '你这里的肉肯定不新鲜，我不买。',
            pinyin: 'Nǐ zhèlǐ de ròu kěndìng bù xīnxiān, wǒ bù mǎi.',
            meaningVi: 'Thịt ở chỗ cô chắc chắn không tươi đâu, cháu không mua.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我今早五点刚进的鲜肉，你看都没看怎么就说不新鲜呢？',
            npcReplyPinyin:
              'Wǒ jīnzǎo wǔ diǎn gāng jìn de xiānròu, nǐ kàn dōu méi kàn zěnme jiù shuō bù xīnxiān ne?',
            npcReplyVi: 'Thịt tươi cô mới nhập lúc 5 giờ sáng nay đấy, cháu còn chưa nhìn mà sao đã chê không tươi?',
            feedbackVi:
              'Vô cớ chê hàng khi chưa xem kỹ làm người bán hàng phật ý.',
          },
        ],
      },
      {
        id: 'hsk3-b1618-t2',
        npcLineZh: '哟，这么厉害，都会包饺子啦！那阿姨帮你把肉切好，要不要稍微带点儿肥的？',
        npcLinePinyin:
          'Yō, zhème lìhai, dōu huì bāo jiǎozi la! Nà āyí bāng nǐ bǎ ròu qiē hǎo, yào bu yào shāowēi dài diǎnr féi de?',
        npcLineVi: 'Ồ, giỏi thế, biết gói sủi cảo rồi cơ à! Để cô thái giúp thịt nhé, có cần dính chút mỡ không?',
        contextHintVi:
          'Cảm ơn cô nhiệt tình, chọn tỷ lệ nạc mỡ hài hòa cho nhân sủi cảo thơm ngon và nhờ cô băm nhỏ hơn chút.',
        choices: [
          {
            id: 'hsk3-b1618-t2-c1',
            textZh: '太谢谢阿姨了！肥瘦搭配包饺子最香，麻烦您帮我切碎一点儿。',
            pinyin:
              'Tài xièxie āyí le! Féishòu dāpèi bāo jiǎozi zuì xiāng, máfan nín bāng wǒ qiē suì yìdiǎnr.',
            meaningVi: 'Cảm ơn cô nhiều ạ! Có nạc có mỡ gói sủi cảo là thơm nhất, phiền cô băm nhỏ giúp cháu một chút.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '行家呀！三分肥七分瘦最香，马上给你剁得细细的！',
            npcReplyPinyin:
              'Hángjiā ya! Sān fēn féi qī fēn shòu zuì xiāng, mǎshàng gěi nǐ duò de xìxì de!',
            npcReplyVi: 'Đúng là người sành ăn! Ba phần mỡ bảy phần nạc thơm hết ý, cô băm nhuyễn cho ngay đây!',
            feedbackVi:
              'Rất am hiểu ẩm thực và giao tiếp lịch sự! Cách nhờ “麻烦您帮我切碎一点儿” rất tự nhiên.',
          },
          {
            id: 'hsk3-b1618-t2-c2',
            textZh: '不用你管，把整块扔进袋子就行。',
            pinyin: 'Búyòng nǐ guǎn, bǎ zhěng kuài rēng jìn dàizi jiù xíng.',
            meaningVi: 'Không cần cô lo, cứ quẳng nguyên tảng vào túi là được.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '阿姨好心帮你省工夫，说话这么冲干嘛呀？',
            npcReplyPinyin:
              'Āyí hǎoxīn bāng nǐ shěng gōngfu, shuōhuà zhème chòng gànmá ya?',
            npcReplyVi: 'Cô có lòng thái giúp cho đỡ mất công, sao ăn nói gay gắt thế cháu?',
            feedbackVi:
              'Cách đáp lời thô lỗ khiến người bán hàng mất thiện cảm.',
          },
          {
            id: 'hsk3-b1618-t2-c3',
            textZh: '我要把肉拿去学校交作业。',
            pinyin: 'Wǒ yào bǎ ròu ná qù xuéxiào jiāo zuòyè.',
            meaningVi: 'Cháu định mang thịt tới trường nộp bài tập.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '啊？拿生猪肉去学校交作业？你们老师可真特别！',
            npcReplyPinyin:
              'A? Ná shēng zhūròu qù xuéxiào jiāo zuòyè? Nǐmen lǎoshī kě zhēn tèbié!',
            npcReplyVi: 'Ủa? Mang thịt lợn sống tới trường nộp bài tập á? Thầy cô cháu độc lạ quá!',
            feedbackVi:
              'Câu trả lời vô nghĩa, không khớp với mục đích mua thịt về gói sủi cảo.',
          },
        ],
      },
      {
        id: 'hsk3-b1618-t3',
        npcLineZh: '切好啦，一共四十块，快过节了，多送你一根小葱！',
        npcLinePinyin:
          'Qiē hǎo la, yígòng sìshí kuài, kuài guòjié le, duō sòng nǐ yì gēn xiǎocōng!',
        npcLineVi: 'Băm xong rồi đây, tổng cộng bốn mươi tệ, sắp đến lễ rồi cô tặng thêm cháu nhánh hành lá nè!',
        contextHintVi:
          'Cảm ơn cô hào phóng, chúc cô “过节快乐” và hẹn lần sau lại ghé ủng hộ.',
        choices: [
          {
            id: 'hsk3-b1618-t3-c1',
            textZh: '谢谢阿姨，您真大方！提前祝您过节快乐，下次再来买！',
            pinyin:
              'Xièxie āyí, nín zhēn dàfang! Tíqián zhù nín guòjié kuàilè, xiàcì zài lái mǎi!',
            meaningVi: 'Cháu cảm ơn cô, cô hào phóng quá! Cháu chúc cô đón lễ vui vẻ trước nhé, lần sau cháu lại ghé mua!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '好孩子真会说话！也祝你们全家过节团圆，饺子包得香喷喷的！',
            npcReplyPinyin:
              'Hǎo háizi zhēn huì shuōhuà! Yě zhù nǐmen quánjiā guòjié tuányuán, jiǎozi bāo de xiāngpēnpēn de!',
            npcReplyVi: 'Cháu ngoan khéo nói quá! Cô cũng chúc cả nhà cháu đón lễ sum vầy, gói sủi cảo thật thơm ngon nhé!',
            feedbackVi:
              'Thân thiện và khéo léo! Dùng chuẩn “过节快乐” và câu chào giữ chân khách quen “下次再来买”.',
          },
          {
            id: 'hsk3-b1618-t3-c2',
            textZh: '才送一根葱太少了，四十块太贵我不给了。',
            pinyin: 'Cái sòng yì gēn cōng tài shǎo le, sìshí kuài tài guì wǒ bù gěi le.',
            meaningVi: 'Tặng có mỗi cọng hành ít quá, bốn mươi tệ đắt quá cháu không trả đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '肉都按你的要求切碎了，怎么还能反悔不给钱呢？',
            npcReplyPinyin:
              'Ròu dōu àn nǐ de yāoqiú qiē suì le, zěnme hái néng fǎnhuǐ bù gěi qián ne?',
            npcReplyVi: 'Thịt cô đã băm nhỏ theo đúng ý cháu rồi, sao lại lật lọng không trả tiền được?',
            feedbackVi:
              'Gắt gỏng vô lý khi cô bán thịt đã nhiệt tình băm thịt và tặng thêm hành.',
          },
          {
            id: 'hsk3-b1618-t3-c3',
            textZh: '我不认识小葱，这是电子书吗？',
            pinyin: 'Wǒ bú rènshi xiǎocōng, zhè shì diànzǐshū ma?',
            meaningVi: 'Cháu không biết hành lá, đây là sách điện tử à?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，小葱是炒菜调味的青菜，跟电子书差得远啦！',
            npcReplyPinyin:
              'Hāhā, xiǎocōng shì chǎocài tiáowèi de qīngcài, gēn diànzǐshū chà de yuǎn la!',
            npcReplyVi: 'Haha, hành lá là rau gia vị nấu ăn chứ đâu liên quan gì tới sách điện tử đâu cháu!',
            feedbackVi:
              'Lạc đề hoàn toàn giữa nguyên liệu nấu ăn và thiết bị đọc sách.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 5 — HSK 3 · Bài 10 & 14 (Bạn gái × Quán ăn) — 50 EXP
  // ===========================================================================
  {
    id: 'hsk3_b10_14_ban_gai_quan_an',
    titleVi: 'Hẹn bạn gái ở quán ăn bàn chuyện sách hay',
    titleZh: '在饭馆和女朋友聊借书',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 10 & 14 (把书还给我 / 这本书被别人借走了)',
    targetVocab: [
      { hanzi: '把', pinyin: 'bǎ', meaningVi: 'giới từ xử lý (đem, lấy)' },
      { hanzi: '还', pinyin: 'huán', meaningVi: 'trả lại' },
      { hanzi: '被', pinyin: 'bèi', meaningVi: 'bị, được (câu bị động)' },
      { hanzi: '借', pinyin: 'jiè', meaningVi: 'mượn, cho mượn' },
      { hanzi: '故事', pinyin: 'gùshi', meaningVi: 'câu chuyện' },
      { hanzi: '电子书', pinyin: 'diànzǐshū', meaningVi: 'sách điện tử' },
      { hanzi: '遍', pinyin: 'biàn', meaningVi: 'lượt, lần (từ đầu đến cuối)' },
    ],
    npcId: 'ban_gai',
    locationId: 'quan_an',
    unlockExpCost: 50,
    rewardExp: 50,
    introVi:
      'Hai bạn hẹn nhau ăn tối ở quán ăn nhỏ ấm cúng. Bạn gái hỏi thăm cuốn sách truyện danh nhân cô ấy cho mượn tuần trước và kể chuyện cuốn tập hai ở thư viện.',
    turns: [
      {
        id: 'hsk3-b1014-t1',
        npcLineZh: '对了，上次借给你的那本名人故事书，你看完没有呀？',
        npcLinePinyin:
          'Duìle, shàngcì jiè gěi nǐ de nà běn míngrén gùshishū, nǐ kànwán méiyǒu ya?',
        npcLineVi: 'À phải rồi, cuốn sách kể chuyện danh nhân lần trước em cho anh mượn, anh đọc xong chưa thế?',
        contextHintVi:
          'Dùng “遍” nói đã đọc kỹ hai lượt và dùng câu chữ “把” đúng Bài 10 hẹn ngày mai trả sách.',
        choices: [
          {
            id: 'hsk3-b1014-t1-c1',
            textZh: '我早就看完了，而且看了两遍！本来想今天带出来，忘在桌上了，我明天再把书还给你。',
            pinyin:
              'Wǒ zǎo jiù kànwán le, érqiě kàn le liǎng biàn! Běnlái xiǎng jīntiān dài chūlái, wàng zài zhuō shàng le, wǒ míngtiān zài bǎ shū huán gěi nǐ.',
            meaningVi:
              'Anh đọc xong lâu rồi, còn đọc tận hai lượt cơ! Vốn định hôm nay mang theo nhưng lại để quên trên bàn, mai anh trả sách lại cho em nhé.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '竟然看了两遍呀！我就知道里面的故事你一定会喜欢！',
            npcReplyPinyin:
              'Jìngrán kàn le liǎng biàn ya! Wǒ jiù zhīdào lǐmiàn de gùshi nǐ yídìng huì xǐhuan!',
            npcReplyVi: 'Đọc tận hai lượt luôn á! Em biết ngay là mấy câu chuyện trong đó anh sẽ thích mê mà!',
            feedbackVi:
              'Chuẩn Bài 10 “把书还给你”! Bạn kết hợp rất chuẩn lượng từ động lượng “两遍” (đọc trọn vẹn hai lần).',
          },
          {
            id: 'hsk3-b1014-t1-c2',
            textZh: '那本书太无聊了，我一页没看直接丢了。',
            pinyin: 'Nà běn shū tài wúliáo le, wǒ yí yè méi kàn zhíjiē diū le.',
            meaningVi: 'Cuốn sách đó chán ngắt, anh chẳng đọc trang nào, vứt thẳng đi rồi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '那是我的最爱！你怎么能把别人借给你的书随便丢掉呢？',
            npcReplyPinyin:
              'Nà shì wǒ de zuì’ài! Nǐ zěnme néng bǎ biérén jiè gěi nǐ de shū suíbiàn diūdiào ne?',
            npcReplyVi: 'Đó là cuốn em yêu thích nhất đấy! Sao anh có thể vứt bừa sách người khác cho mượn vậy?',
            feedbackVi:
              'Làm mất sách bạn gái yêu quý và nói chuyện thiếu tôn trọng sẽ khiến cô ấy rất giận.',
          },
          {
            id: 'hsk3-b1014-t1-c3',
            textZh: '我已经把那本书炒成菜吃了。',
            pinyin: 'Wǒ yǐjīng bǎ nà běn shū chǎo chéng cài chī le.',
            meaningVi: 'Anh đã xào cuốn sách đó thành món ăn và ăn hết rồi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '纸做的书怎么炒菜吃呀？快别逗我了，到底看完没？',
            npcReplyPinyin:
              'Zhǐ zuò de shū zěnme chǎocài chī ya? Kuài bié dòu wǒ le, dàodǐ kànwán méi?',
            npcReplyVi: 'Sách bằng giấy sao xào ăn được? Đừng trêu em nữa, rốt cuộc anh đọc xong chưa?',
            feedbackVi:
              'Câu đùa vô nghĩa, không trả lời đúng câu hỏi về việc đọc và trả sách.',
          },
        ],
      },
      {
        id: 'hsk3-b1014-t2',
        npcLineZh: '没关系，明天再还也行。我本来还想去图书馆借第二本，结果那本书被别人借走了！',
        npcLinePinyin:
          'Méi guānxi, míngtiān zài huán yě xíng. Wǒ běnlái hái xiǎng qù túshūguǎn jiè dì-èr běn, jiéguǒ nà běn shū bèi biérén jiè zǒu le!',
        npcLineVi:
          'Không sao, mai trả cũng được. Em vốn định qua thư viện mượn tập hai, ai ngờ cuốn sách đó bị người khác mượn mất rồi!',
        contextHintVi:
          'Gỡ rối tinh tế cho bạn gái bằng phiên bản “电子书” (sách điện tử) có sẵn trong điện thoại.',
        choices: [
          {
            id: 'hsk3-b1014-t2-c1',
            textZh: '别着急，我手机里有那本书的电子书版本，吃完饭我马上发给你看！',
            pinyin:
              'Bié zháojí, wǒ shǒujī lǐ yǒu nà běn shū de diànzǐshū bǎnběn, chīwán fàn wǒ mǎshàng fā gěi nǐ kàn!',
            meaningVi:
              'Đừng lo, trong điện thoại anh có bản sách điện tử của cuốn đó đấy, ăn xong anh gửi ngay cho em đọc!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哇，真的吗？那我今晚就能接着看后面的故事啦，你太棒了！',
            npcReplyPinyin:
              'Wa, zhēn de ma? Nà wǒ jīnwǎn jiù néng jiēzhe kàn hòumiàn de gùshi la, nǐ tài bàng le!',
            npcReplyVi: 'Oa, thật á? Thế tối nay em đọc tiếp được diễn biến sau rồi, anh tuyệt quá đi!',
            feedbackVi:
              'Xử lý cực kỳ tinh tế! Bám trọn Bài 14 (“被别人借走了” & “电子书”) lại vừa chiều lòng bạn gái.',
          },
          {
            id: 'hsk3-b1014-t2-c2',
            textZh: '被借走了就别看了，看书有什么用。',
            pinyin: 'Bèi jiè zǒu le jiù bié kàn le, kànshū yǒu shénme yòng.',
            meaningVi: 'Bị mượn mất thì khỏi đọc nữa, đọc sách có ích gì đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '读书能增长见识，你干嘛泼我冷水呀！',
            npcReplyPinyin: 'Dúshū néng zēngzhǎng jiànshi, nǐ gànmá pō wǒ lěngshuǐ ya!',
            npcReplyVi: 'Đọc sách giúp mở mang kiến thức mà, sao anh lại dội gáo nước lạnh vào em thế!',
            feedbackVi:
              'Thiếu tinh tế và phủ nhận sở thích đọc sách của bạn gái.',
          },
          {
            id: 'hsk3-b1014-t2-c3',
            textZh: '那咱们去菜市场借电子书吧。',
            pinyin: 'Nà zánmen qù càishìchǎng jiè diànzǐshū ba.',
            meaningVi: 'Thế mình ra chợ rau mượn sách điện tử đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '菜市场卖的是青菜和肉，哪有电子书可以借呀？',
            npcReplyPinyin:
              'Càishìchǎng mài de shì qīngcài hé ròu, nǎ yǒu diànzǐshū kěyǐ jiè ya?',
            npcReplyVi: 'Chợ bán rau với thịt chứ làm gì có sách điện tử cho mượn đâu anh?',
            feedbackVi:
              'Lạc đề hoàn toàn về địa điểm và cách sử dụng sách điện tử.',
          },
        ],
      },
      {
        id: 'hsk3-b1014-t3',
        npcLineZh: '太贴心了！不过你可别忘了，明天见面记得把纸质书还给我哦。',
        npcLinePinyin:
          'Tài tiēxīn le! Búguò nǐ kě bié wàng le, míngtiān jiànmiàn jìde bǎ zhǐzhìshū huán gěi wǒ o.',
        npcLineVi: 'Chu đáo quá đi! Nhưng anh đừng quên đấy, mai gặp nhớ trả cuốn sách giấy lại cho em nha.',
        contextHintVi:
          'Khẳng định chắc chắn, ghi chú cẩn thận vào điện thoại và dùng lại cấu trúc “把书还给你”.',
        choices: [
          {
            id: 'hsk3-b1014-t3-c1',
            textZh: '放心吧，我现在就写在手机备忘录里，明天一定准时把书还给你！',
            pinyin:
              'Fàngxīn ba, wǒ xiànzài jiù xiě zài shǒujī bèiwànglù lǐ, míngtiān yídìng zhǔnshí bǎ shū huán gěi nǐ!',
            meaningVi:
              'Yên tâm đi, anh ghi ngay vào ghi chú điện thoại đây, mai nhất định trả sách đúng hẹn cho em!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '一言为定！来，菜上齐了，咱们赶紧趁热吃饭吧！',
            npcReplyPinyin:
              'Yìyán-wéidìng! Lái, cài shàng qí le, zánmen gǎnjǐn chènrè chīfàn ba!',
            npcReplyVi: 'Chốt vậy nhé! Nào, món lên đủ rồi, mình mau ăn lúc còn nóng thôi!',
            feedbackVi:
              'Đáng tin cậy và gọn gàng! Cấu trúc “把书还给你” đi cùng “准时” thể hiện sự chu đáo.',
          },
          {
            id: 'hsk3-b1014-t3-c2',
            textZh: '你天天催我，真烦人！',
            pinyin: 'Nǐ tiāntiān cuī wǒ, zhēn fánrén!',
            meaningVi: 'Em ngày nào cũng giục anh, phiền thật đấy!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我也就提醒了一句，你怎么还发脾气了？',
            npcReplyPinyin: 'Wǒ yě jiù tíxǐng le yí jù, nǐ zěnme hái fā píqi le?',
            npcReplyVi: 'Em mới nhắc có một câu thôi mà, sao anh lại nổi cáu thế?',
            feedbackVi:
              'Gây cãi nhau không đáng có khi chính mình là người quên mang sách.',
          },
          {
            id: 'hsk3-b1014-t3-c3',
            textZh: '明天我要复习五百张报纸。',
            pinyin: 'Míngtiān wǒ yào fùxí wǔbǎi zhāng bàozhǐ.',
            meaningVi: 'Ngày mai anh phải ôn tập năm trăm tờ báo.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '谁会复习五百张报纸呀？你别岔开话题啦！',
            npcReplyPinyin:
              'Shuí huì fùxí wǔbǎi zhāng bàozhǐ ya? Nǐ bié chàkāi huàtí la!',
            npcReplyVi: 'Ai mà đi ôn tập năm trăm tờ báo chứ? Anh đừng đánh trống lảng nữa!',
            feedbackVi:
              'Lạc đề và vô nghĩa trong ngữ cảnh hẹn trả sách.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 6 — HSK 3 · Bài 11 (Tài xế Taxi × Ở trên xe) — 50 EXP
  // ===========================================================================
  {
    id: 'hsk3_b11_taxi_tren_xe',
    titleVi: 'Xử lý sự cố tắc đường trên taxi trước giờ họp',
    titleZh: '坐出租车遇堵车想办法解决',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 11 (看来我没办法解决这个问题)',
    targetVocab: [
      { hanzi: '办公室', pinyin: 'bàngōngshì', meaningVi: 'văn phòng' },
      { hanzi: '开会', pinyin: 'kāihuì', meaningVi: 'họp' },
      { hanzi: '解决', pinyin: 'jiějué', meaningVi: 'giải quyết' },
      { hanzi: '办法', pinyin: 'bànfǎ', meaningVi: 'cách, biện pháp' },
      { hanzi: '看来', pinyin: 'kànlái', meaningVi: 'xem ra' },
      { hanzi: '声音', pinyin: 'shēngyīn', meaningVi: 'âm thanh' },
    ],
    npcId: 'tai_xe_taxi',
    locationId: 'tren_xe',
    unlockExpCost: 50,
    rewardExp: 50,
    introVi:
      'Bạn đang bắt taxi gấp về văn phòng để kịp buổi họp quan trọng thì tuyến đường phía trước bất ngờ sửa đường tắc nghẽn. Hãy bình tĩnh phối hợp cùng bác tài tìm hướng giải quyết!',
    turns: [
      {
        id: 'hsk3-b11-t1',
        npcLineZh: '哎呀，前面修路堵车了，你不是急着回办公室开会吗？看来这条路一时半会儿走不动了。',
        npcLinePinyin:
          'Āiyā, qiánmiàn xiūlù dǔchē le, nǐ búshì jízhe huí bàngōngshì kāihuì ma? Kànlái zhè tiáo lù yìshí-bànhuìr zǒu bú dòng le.',
        npcLineVi:
          'Ôi, phía trước sửa đường tắc xe rồi, cháu đang vội về văn phòng họp đúng không? Xem ra đường này một lúc nữa cũng chưa đi được đâu.',
        contextHintVi:
          'Giữ bình tĩnh, hỏi bác tài xem có đường nhánh gần đây không và dùng cụm “想办法解决”.',
        choices: [
          {
            id: 'hsk3-b11-t1-c1',
            textZh: '师傅您别急，请问附近还有没有别的小路？咱们一起想想办法解决。',
            pinyin:
              'Shīfu nín bié jí, qǐngwèn fùjìn hái yǒu méiyǒu biéde xiǎolù? Zánmen yìqǐ xiǎngxiang bànfǎ jiějué.',
            meaningVi:
              'Bác tài đừng vội ạ, cho cháu hỏi gần đây còn đường nhỏ nào khác không? Hai bác cháu mình cùng nghĩ cách giải quyết nhé.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '小伙子心态真稳！我这就看看导航，帮你想个最快的办法。',
            npcReplyPinyin:
              'Xiǎohuǒzi xīntài zhēn wěn! Wǒ zhè jiù kànkan dǎoháng, bāng nǐ xiǎng gè zuì kuài de bànfǎ.',
            npcReplyVi: 'Chàng trai bình tĩnh thật đấy! Để bác xem bản đồ tìm cách nhanh nhất cho cháu ngay.',
            feedbackVi:
              'Ứng xử bản lĩnh và lịch sự! Bạn dùng chuẩn cặp từ trọng tâm Bài 11 “办法” và “解决”.',
          },
          {
            id: 'hsk3-b11-t1-c2',
            textZh: '都怪你走这条路！我要迟到了，你赔我工资！',
            pinyin: 'Dōu guài nǐ zǒu zhè tiáo lù! Wǒ yào chídào le, nǐ péi wǒ gōngzī!',
            meaningVi: 'Tại ông đi đường này cả đấy! Tôi sắp trễ rồi, ông đền lương cho tôi đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '前面临时修路谁也没料到，你冲我发火也解决不了堵车呀！',
            npcReplyPinyin:
              'Qiánmiàn línshí xiūlù shuí yě méi liàodào, nǐ chòng wǒ fāhuǒ yě jiějué bù liǎo dǔchē ya!',
            npcReplyVi: 'Phía trước đột ngột sửa đường ai mà lường trước được, cháu nổi nóng với bác cũng đâu hết tắc đường!',
            feedbackVi:
              'Trách móc vô lý bác tài không giúp giải quyết sự cố tắc đường.',
          },
          {
            id: 'hsk3-b11-t1-c3',
            textZh: '没关系，我在办公室里养了两头牛。',
            pinyin: 'Méi guānxi, wǒ zài bàngōngshì lǐ yǎng le liǎng tóu niú.',
            meaningVi: 'Không sao đâu, cháu nuôi hai con bò trong văn phòng cơ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '办公室里怎么养牛？你急糊涂了吧，还是赶紧想怎么绕路吧！',
            npcReplyPinyin:
              'Bàngōngshì lǐ zěnme yǎng niú? Nǐ jí hútu le ba, háishi gǎnjǐn xiǎng zěnme ràolù ba!',
            npcReplyVi: 'Trong văn phòng sao nuôi bò được? Cháu vội quá hóa cuống rồi à, mau tính đường vòng đi!',
            feedbackVi:
              'Lạc đề hoàn toàn khi đang cần xử lý tình huống kẹt xe.',
          },
        ],
      },
      {
        id: 'hsk3-b11-t2',
        npcLineZh: '前面右转有一条小路可以绕过去，就是路稍微窄一点儿，你看走不走？',
        npcLinePinyin:
          'Qiánmiàn yòuzhuǎn yǒu yì tiáo xiǎolù kěyǐ rào guòqù, jiùshì lù shāowēi zhǎi yìdiǎnr, nǐ kàn zǒu bu zǒu?',
        npcLineVi:
          'Phía trước rẽ phải có một con đường nhỏ vòng qua được, chỉ hơi hẹp một chút, cháu xem có đi không?',
        contextHintVi:
          'Quyết đoán đồng ý đi đường vòng theo gợi ý của bác tài để sớm tới “办公室” (văn phòng).',
        choices: [
          {
            id: 'hsk3-b11-t2-c1',
            textZh: '太好了，就听您的绕小路吧！只要能早点儿到办公室就行。',
            pinyin:
              'Tài hǎo le, jiù tīng nín de rào xiǎolù ba! Zhǐyào néng zǎodiǎnr dào bàngōngshì jiù xíng.',
            meaningVi: 'Tuyệt quá, cứ theo ý bác đi đường nhỏ đi ạ! Miễn sao tới văn phòng sớm hơn là được.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '行！我车技稳着呢，绕过这个路口前面就畅通啦！',
            npcReplyPinyin:
              'Xíng! Wǒ chējì wěnzhe ne, ràoguò zhège lùkǒu qiánmiàn jiù chàngtōng la!',
            npcReplyVi: 'Ok luôn! Tay lái bác vững lắm, qua ngã rẽ này là phía trước thông thoáng ngay!',
            feedbackVi:
              'Quyết đoán và tôn trọng kinh nghiệm của bác tài! Mẫu câu điều kiện “只要……就行” dùng cực chuẩn.',
          },
          {
            id: 'hsk3-b11-t2-c2',
            textZh: '我也不知道，你自己猜吧，别问我。',
            pinyin: 'Wǒ yě bù zhīdào, nǐ zìjǐ cāi ba, bié wèn wǒ.',
            meaningVi: 'Cháu cũng chẳng biết, bác tự đoán đi, đừng hỏi cháu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '绕路要征求乘客同意，你都不给个准话我怎么拐弯？',
            npcReplyPinyin:
              'Ràolù yào zhēngqiú chéngkè tóngyì, nǐ dōu bù gěi gè zhǔnhuà wǒ zěnme guǎiwān?',
            npcReplyVi: 'Đi đường vòng phải hỏi ý hành khách chứ, cháu không chốt thì bác rẽ kiểu gì?',
            feedbackVi:
              'Thiếu hợp tác khi bác tài đang hỏi ý kiến để giúp bạn kịp giờ họp.',
          },
          {
            id: 'hsk3-b11-t2-c3',
            textZh: '看来我没办法解决这个问题，咱们在这里休假三天吧。',
            pinyin:
              'Kànlái wǒ méi bànfǎ jiějué zhège wèntí, zánmen zài zhèlǐ xiūjià sān tiān ba.',
            meaningVi: 'Xem ra cháu hết cách giải quyết vấn đề này rồi, mình nghỉ phép ba ngày ngay tại đây đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，在马路中间休假三天？你不是马上就要开会了吗！',
            npcReplyPinyin:
              'Hāhā, zài mǎlù zhōngjiān xiūjià sān tiān? Nǐ búshì mǎshàng jiù yào kāihuì le ma!',
            npcReplyVi: 'Haha, nghỉ phép ba ngày ngay giữa lòng đường á? Cháu sắp họp rồi cơ mà!',
            feedbackVi:
              'Dù chứa câu Bài 11 “看来我没办法解决这个问题”, nhưng cách đùa bỏ cuộc lại không phù hợp khi bác tài vừa đưa ra giải pháp khả thi.',
          },
        ],
      },
      {
        id: 'hsk3-b11-t3',
        npcLineZh: '刚才你手机响了好几声，要不要先给同事打个电话说明一下？',
        npcLinePinyin:
          'Gāngcái nǐ shǒujī xiǎng le hǎo jǐ shēng, yào bu yào xiān gěi tóngshì dǎ gè diànhuà shuōmíng yíxià?',
        npcLineVi: 'Lúc nãy điện thoại cháu kêu mấy tiếng liền, có cần gọi báo đồng nghiệp một tiếng trước không?',
        contextHintVi:
          'Cảm ơn bác tài đã nhắc, dùng từ “声音” (âm thanh) và chủ động gọi điện báo đồng nghiệp.',
        choices: [
          {
            id: 'hsk3-b11-t3-c1',
            textZh: '谢谢师傅提醒！我刚才没注意手机的声音，我马上给同事打个电话。',
            pinyin:
              'Xièxie shīfu tíxǐng! Wǒ gāngcái méi zhùyì shǒujī de shēngyīn, wǒ mǎshàng gěi tóngshì dǎ gè diànhuà.',
            meaningVi: 'Cảm ơn bác tài nhắc ạ! Lúc nãy cháu không để ý tiếng điện thoại, cháu gọi ngay cho đồng nghiệp đây.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '不客气！你跟同事说一声，再有十分钟肯定能到公司楼下！',
            npcReplyPinyin:
              'Bú kèqi! Nǐ gēn tóngshì shuō yìshēng, zài yǒu shí fēnzhōng kěndìng néng dào gōngsī lóuxià!',
            npcReplyVi: 'Không có gì! Cháu nhắn đồng nghiệp yên tâm, 10 phút nữa chắc chắn tới dưới sảnh công ty!',
            feedbackVi:
              'Rất lịch sự và chuyên nghiệp! Bạn dùng chuẩn danh từ “声音” (âm thanh) và phản ứng kịp thời.',
          },
          {
            id: 'hsk3-b11-t3-c2',
            textZh: '我的手机响关你什么事！',
            pinyin: 'Wǒ de shǒujī xiǎng guān nǐ shénme shì!',
            meaningVi: 'Điện thoại tôi kêu thì liên quan gì tới ông!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我好心怕你漏接重要电话，真是好心当成驴肝肺！',
            npcReplyPinyin:
              'Wǒ hǎoxīn pà nǐ lòujiē zhòngyào diànhuà, zhēn shì hǎoxīn dāngchéng lǘgānfèi!',
            npcReplyVi: 'Tôi có lòng sợ cháu lỡ cuộc gọi quan trọng thôi, đúng là làm ơn mắc oán!',
            feedbackVi:
              'Cục súc với người vừa giúp mình tìm đường vòng tránh tắc.',
          },
          {
            id: 'hsk3-b11-t3-c3',
            textZh: '同事的声音像一碗牛肉面。',
            pinyin: 'Tóngshì de shēngyīn xiàng yì wǎn niúròumiàn.',
            meaningVi: 'Giọng nói của đồng nghiệp giống một bát mì bò.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '声音怎么能像牛肉面呢？你是不是还没吃早饭饿晕了？',
            npcReplyPinyin:
              'Shēngyīn zěnme néng xiàng niúròumiàn ne? Nǐ shì bu shì hái méi chī zǎofàn è yūn le?',
            npcReplyVi: 'Âm thanh sao lại giống bát mì bò được? Hay cháu chưa ăn sáng nên đói hoa mắt rồi?',
            feedbackVi:
              'So sánh vô nghĩa giữa “声音” và đồ ăn.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 7 — HSK 3 · Bài 17 (Bạn gái × Khu vui chơi) — 70 EXP (Khó)
  // ===========================================================================
  {
    id: 'hsk3_b17_ban_gai_khu_vui_choi',
    titleVi: 'An ủi bạn gái đang áp lực ở khu vui chơi',
    titleZh: '在游乐园安慰有压力的女朋友',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Bài 17 (我要多向认真的人学习)',
    targetVocab: [
      { hanzi: '害怕', pinyin: 'hàipà', meaningVi: 'sợ hãi' },
      { hanzi: '哭', pinyin: 'kū', meaningVi: 'khóc' },
      { hanzi: '难题', pinyin: 'nántí', meaningVi: 'vấn đề khó, bài khó' },
      { hanzi: '容易', pinyin: 'róngyì', meaningVi: 'dễ dàng' },
      { hanzi: '生气', pinyin: 'shēngqì', meaningVi: 'tức giận' },
      { hanzi: '认真', pinyin: 'rènzhēn', meaningVi: 'chăm chỉ, nghiêm túc' },
    ],
    npcId: 'ban_gai',
    locationId: 'khu_vui_choi',
    unlockExpCost: 70,
    rewardExp: 80,
    introVi:
      'Bạn đưa bạn gái tới khu vui chơi xả stress trước tuần thi, nhưng cô ấy vẫn quá lo lắng vì nhiều bài khó chưa giải được. Hãy chọn lời an ủi tinh tế và thấu hiểu tâm lý nhất!',
    turns: [
      {
        id: 'hsk3-b17-t1',
        npcLineZh: '今天本来想来游乐园放松一下，可一想到下周考试还有好多难题不会，我就害怕得想哭……',
        npcLinePinyin:
          'Jīntiān běnlái xiǎng lái yóulèyuán fàngsōng yíxià, kě yì xiǎngdào xiàzhōu kǎoshì hái yǒu hǎoduō nántí bú huì, wǒ jiù hàipà de xiǎng kū……',
        npcLineVi:
          'Hôm nay vốn định ra khu vui chơi thư giãn một chút, nhưng cứ nghĩ đến tuần sau thi còn bao nhiêu bài khó chưa làm được là em lại sợ đến muốn khóc……',
        contextHintVi:
          'Vỗ về bạn gái đừng “害怕”, ghi nhận sự “认真” (chăm chỉ) và hứa cùng giải từng “难题” (bài khó).',
        choices: [
          {
            id: 'hsk3-b17-t1-c1',
            textZh: '别害怕，你平时学习那么认真，遇到难题很正常，今天先好好玩，回去我陪你一道一道解决。',
            pinyin:
              'Bié hàipà, nǐ píngshí xuéxí nàme rènzhēn, yùdào nántí hěn zhèngcháng, jīntiān xiān hǎohāo wán, huíqù wǒ péi nǐ yí dào yí dào jiějué.',
            meaningVi:
              'Đừng sợ, bình thường em học chăm chỉ như vậy, gặp bài khó là chuyện bình thường thôi; hôm nay cứ chơi thật vui đã, về anh ngồi giải từng câu một cùng em.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '呜呜，听你这么一说我心里踏实多了，谢谢你总是这么耐心陪着我！',
            npcReplyPinyin:
              'Wūwū, tīng nǐ zhème yì shuō wǒ xīnli tāshi duō le, xièxie nǐ zǒngshì zhème nàixīn péizhe wǒ!',
            npcReplyVi: 'Huhu, nghe anh nói thế em thấy yên tâm hơn nhiều rồi, cảm ơn anh lúc nào cũng kiên nhẫn bên em!',
            feedbackVi:
              'Cực kỳ tinh tế và đúng tâm lý! Bạn kết hợp trọn vẹn “害怕、认真、难题” cùng hành động đồng hành thiết thực.',
          },
          {
            id: 'hsk3-b17-t1-c2',
            textZh: '考试本来就很容易，你自己平时不努力，哭有什么用？',
            pinyin: 'Kǎoshì běnlái jiù hěn róngyì, nǐ zìjǐ píngshí bù nǔlì, kū yǒu shénme yòng?',
            meaningVi: 'Thi cử vốn dĩ rất dễ, tại bình thường em không chịu cố gắng, khóc có ích gì?',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我每天复习到半夜，你怎么能说我不努力？你太让人失望了！',
            npcReplyPinyin:
              'Wǒ měitiān fùxí dào bànyè, nǐ zěnme néng shuō wǒ bù nǔlì? Nǐ tài ràng rén shīwàng le!',
            npcReplyVi: 'Ngày nào em cũng ôn bài tới nửa đêm mà sao anh bảo em không cố gắng? Anh làm em thất vọng quá!',
            feedbackVi:
              'Đúng ngữ pháp nhưng phủ nhận nỗ lực của bạn gái lúc cô ấy đang áp lực, gây tổn thương nặng.',
          },
          {
            id: 'hsk3-b17-t1-c3',
            textZh: '既然这么难，那你以后永远别参加考试了。',
            pinyin: 'Jìrán zhème nán, nà nǐ yǐhòu yǒngyuǎn bié cānjiā kǎoshì le.',
            meaningVi: 'Đã khó thế thì sau này em đừng bao giờ đi thi nữa.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '不参加考试怎么毕业呀？我只是想让你安慰我一下嘛……',
            npcReplyPinyin:
              'Bù cānjiā kǎoshì zěnme bìyè ya? Wǒ zhǐshì xiǎng ràng nǐ ānwèi wǒ yíxià ma……',
            npcReplyVi: 'Không đi thi sao tốt nghiệp được? Em chỉ muốn anh an ủi một chút thôi mà……',
            feedbackVi:
              'Lời khuyên cực đoan, thiếu thực tế và không giúp bạn gái giảm căng thẳng.',
          },
        ],
      },
      {
        id: 'hsk3-b17-t2',
        npcLineZh: '你不会觉得我太笨、太容易生气了吗？刚才我还对你态度不好……',
        npcLinePinyin:
          'Nǐ bú huì juéde wǒ tài bèn, tài róngyì shēngqì le ma? Gāngcái wǒ hái duì nǐ tàidù bù hǎo……',
        npcLineVi: 'Anh không thấy em ngốc quá, lại hay nổi nóng quá à? Lúc nãy em còn thái độ không tốt với anh nữa……',
        contextHintVi:
          'Bám sát câu tiêu đề Bài 17 “我要多向认真的人学习” để hóa giải mặc cảm và khẳng định bạn không “生气” chút nào.',
        choices: [
          {
            id: 'hsk3-b17-t2-c1',
            textZh: '怎么会呢！你只是压力太大了，我还要多向你这么认真的人学习呢，我一点儿也没生气。',
            pinyin:
              'Zěnme huì ne! Nǐ zhǐshì yālì tài dà le, wǒ hái yào duō xiàng nǐ zhème rènzhēn de rén xuéxí ne, wǒ yìdiǎnr yě méi shēngqì.',
            meaningVi:
              'Làm sao có chuyện đó được! Em chỉ áp lực quá thôi, anh còn phải học hỏi nhiều từ người chăm chỉ như em ấy chứ, anh chẳng giận chút nào đâu.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哈哈，被你夸得我都不好意思了！你对我真好。',
            npcReplyPinyin:
              'Hāhā, bèi nǐ kuā de wǒ dōu bù hǎoyìsi le! Nǐ duì wǒ zhēn hǎo.',
            npcReplyVi: 'Haha, được anh khen làm em ngại quá đi! Anh tốt với em thật đấy.',
            feedbackVi:
              'Xuất sắc! Bám chuẩn cấu trúc Bài 17 “向 + Đối tượng + 学习” và hóa giải hoàn toàn cảm giác áy náy của bạn gái.',
          },
          {
            id: 'hsk3-b17-t2-c2',
            textZh: '确实有点儿容易生气，以后你必须立刻改掉。',
            pinyin: 'Quèshí yǒudiǎnr róngyì shēngqì, yǐhòu nǐ bìxū lìkè gǎidiào.',
            meaningVi: 'Đúng là hơi dễ nổi cáu thật, sau này em phải sửa ngay lập tức đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我都跟你道歉了，你还在这儿教训我！不玩了！',
            npcReplyPinyin:
              'Wǒ dōu gēn nǐ dàoqiàn le, nǐ hái zài zhèr jiàoxun wǒ! Bù wán le!',
            npcReplyVi: 'Em đã xin lỗi anh rồi mà anh còn lên lớp dạy đời em nữa! Không chơi nữa!',
            feedbackVi:
              'Đổ thêm dầu vào lửa lúc bạn gái đang nhạy cảm và vừa mở lòng xin lỗi.',
          },
          {
            id: 'hsk3-b17-t2-c3',
            textZh: '我觉得摩天轮比考试题更大。',
            pinyin: 'Wǒ juéde mótiānlún bǐ kǎoshìtí gèng dà.',
            meaningVi: 'Anh thấy vòng đu quay to hơn đề thi đấy.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '你这是什么奇怪的比喻呀？能不能认真回答我的问题！',
            npcReplyPinyin:
              'Nǐ zhè shì shénme qíguài de bǐyù ya? Néng bu néng rènzhēn huídá wǒ de wèntí!',
            npcReplyVi: 'Anh ví von kiểu gì kỳ cục thế? Anh trả lời nghiêm túc câu hỏi của em được không!',
            feedbackVi:
              'Lảng tránh vô duyên khi đối phương đang cần sự thấu hiểu chân thành.',
          },
        ],
      },
      {
        id: 'hsk3-b17-t3',
        npcLineZh: '听你这么说我放心多了！那咱们先去坐摩天轮，晚上再一起复习，好不好？',
        npcLinePinyin:
          'Tīng nǐ zhème shuō wǒ fàngxīn duō le! Nà zánmen xiān qù zuò mótiānlún, wǎnshang zài yìqǐ fùxí, hǎo bu hǎo?',
        npcLineVi: 'Nghe anh nói thế em yên tâm hẳn! Vậy mình đi vòng đu quay trước, tối về cùng nhau ôn bài nhé?',
        contextHintVi:
          'Hưởng ứng tràn đầy năng lượng tích cực: vừa đi chơi thư giãn, vừa ăn ngon lấy sức rồi cùng “认真复习”.',
        choices: [
          {
            id: 'hsk3-b17-t3-c1',
            textZh: '好啊！先坐摩天轮看风景，晚上我请你吃顿好的，然后一起认真复习！',
            pinyin:
              'Hǎo a! Xiān zuò mótiānlún kàn fēngjǐng, wǎnshang wǒ qǐng nǐ chī dùn hǎo de, ránhòu yìqǐ rènzhēn fùxí!',
            meaningVi:
              'Được chứ! Đi vòng đu quay ngắm cảnh trước, tối anh mời em một bữa thật ngon rồi cùng nhau ôn bài nghiêm túc!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '太好了！这下我又有满满的动力了，快走，摩天轮快排到咱们啦！',
            npcReplyPinyin:
              'Tài hǎo le! Zhèxià wǒ yòu yǒu mǎnmǎn de dònglì le, kuài zǒu, mótiānlún kuài pái dào zánmen la!',
            npcReplyVi: 'Tuyệt quá! Giờ em lại tràn đầy động lực rồi, đi nhanh thôi, sắp tới lượt mình lên đu quay rồi!',
            feedbackVi:
              'Tuyệt vời! Cân bằng hoàn hảo giữa nghỉ ngơi và học tập nghiêm túc (“先……然后……”).',
          },
          {
            id: 'hsk3-b17-t3-c2',
            textZh: '算了吧，现在就直接回家写作业，别玩了。',
            pinyin: 'Suànle ba, xiànzài jiù zhíjiē huí jiā xiě zuòyè, bié wán le.',
            meaningVi: 'Thôi bỏ đi, giờ về thẳng nhà làm bài tập luôn, đừng chơi nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '门票都买了，我心情才刚好一点儿，干嘛突然扫兴回家呀？',
            npcReplyPinyin:
              'Ménpiào dōu mǎi le, wǒ xīnqíng cái gāng hǎo yìdiǎnr, gànmá tūrán sǎoxìng huí jiā ya?',
            npcReplyVi: 'Vé cũng mua rồi, tâm trạng em mới khá lên được chút mà sao tự nhiên cụt hứng đòi về thế?',
            feedbackVi:
              'Làm mất hứng đột ngột khi bạn gái vừa mới vui trở lại.',
          },
          {
            id: 'hsk3-b17-t3-c3',
            textZh: '晚上我们要去菜市场买两本电子书。',
            pinyin: 'Wǎnshang wǒmen yào qù càishìchǎng mǎi liǎng běn diànzǐshū.',
            meaningVi: 'Tối nay mình sẽ ra chợ rau mua hai cuốn sách điện tử.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '菜市场哪卖电子书呀？你是不是坐过山车坐晕啦！',
            npcReplyPinyin:
              'Càishìchǎng nǎ mài diànzǐshū ya? Nǐ shì bu shì zuò guòshānchē zuò yūn la!',
            npcReplyVi: 'Chợ rau đâu có bán sách điện tử? Hay anh đi tàu lượn bị chóng mặt rồi!',
            feedbackVi:
              'Lạc đề hoàn toàn so với kế hoạch chơi và ôn thi buổi tối.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 8 — HSK 3 · Bài 18 (Bà hàng xóm × Ở chợ) — 70 EXP (Khó)
  // ===========================================================================
  {
    id: 'hsk3_b18_hang_xom_o_cho',
    titleVi: 'Gặp bà hàng xóm ở chợ dịp gần Tết',
    titleZh: '春节前在菜市场遇见邻居阿姨',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Bài 18 (我学会了包饺子)',
    targetVocab: [
      { hanzi: '春节', pinyin: 'Chūnjié', meaningVi: 'Tết Nguyên Đán' },
      { hanzi: '过节', pinyin: 'guòjié', meaningVi: 'đón Tết, đón lễ' },
      { hanzi: '包饺子', pinyin: 'bāo jiǎozi', meaningVi: 'gói sủi cảo' },
      { hanzi: '见面', pinyin: 'jiànmiàn', meaningVi: 'gặp mặt' },
      { hanzi: '收', pinyin: 'shōu', meaningVi: 'nhận' },
      { hanzi: '以下', pinyin: 'yǐxià', meaningVi: 'dưới, sau đây' },
    ],
    npcId: 'hang_xom',
    locationId: 'o_cho',
    unlockExpCost: 70,
    rewardExp: 80,
    introVi:
      'Những ngày giáp Tết Nguyên Đán, bạn đi chợ sắm đồ giúp bố mẹ thì tình cờ gặp bà hàng xóm. Hãy ứng xử thật lễ phép, khách sáo tinh tế đúng chuẩn văn hóa Á Đông!',
    turns: [
      {
        id: 'hsk3-b18-t1',
        npcLineZh: '哟，这不是小原吗！快过春节了，你怎么一个人来菜市场买这么多东西呀？',
        npcLinePinyin:
          'Yō, zhè búshì Xiǎo Yuán ma! Kuài guò Chūnjié le, nǐ zěnme yígè rén lái càishìchǎng mǎi zhème duō dōngxi ya?',
        npcLineVi: 'Ồ, chẳng phải Nguyên đây sao! Sắp Tết Nguyên Đán rồi, sao cháu đi chợ một mình mua nhiều đồ thế?',
        contextHintVi:
          'Chào hỏi lễ phép, giải thích đi chợ phụ bố mẹ chuẩn bị “过节” và “包饺子” (gói sủi cảo).',
        choices: [
          {
            id: 'hsk3-b18-t1-c1',
            textZh: '阿姨好！爸妈今天忙，我帮家里买点儿菜和肉，准备过节一起包饺子。',
            pinyin:
              'Āyí hǎo! Bàmā jīntiān máng, wǒ bāng jiā lǐ mǎi diǎnr cài hé ròu, zhǔnbèi guòjié yìqǐ bāo jiǎozi.',
            meaningVi:
              'Cháu chào cô ạ! Hôm nay bố mẹ bận nên cháu đi mua chút rau thịt giúp gia đình, chuẩn bị đón Tết cả nhà cùng gói sủi cảo.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哎呀，小原真是长大了，过春节还知道帮爸妈分担家务！',
            npcReplyPinyin:
              'Āiyā, Xiǎo Yuán zhēn shì zhǎngdà le, guò Chūnjié hái zhīdào bāng bàmā fēndān jiāwù!',
            npcReplyVi: 'Ôi chao, Nguyên lớn thật rồi, giáp Tết biết san sẻ việc nhà giúp bố mẹ thế này!',
            feedbackVi:
              'Lễ phép và hiếu thảo! Rất hợp không khí chuẩn bị đón “春节” (Tết) và gói “饺子”.',
          },
          {
            id: 'hsk3-b18-t1-c2',
            textZh: '我买什么不需要向您汇报吧？',
            pinyin: 'Wǒ mǎi shénme bù xūyào xiàng nín huìbào ba?',
            meaningVi: 'Cháu mua gì chắc không cần phải báo cáo với cô chứ?',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '阿姨就是热情跟你打个招呼，怎么说话这么夹枪带棒的？',
            npcReplyPinyin:
              'Āyí jiùshì rèqíng gēn nǐ dǎ gè zhāohu, zěnme shuōhuà zhème jiāqiāng-dàibàng de?',
            npcReplyVi: 'Cô chỉ hỏi thăm thân mật thôi mà, sao cháu ăn nói gay gắt thế?',
            feedbackVi:
              'Đúng ngữ pháp nhưng cực kỳ bất lịch sự với người lớn tuổi đang hỏi thăm thân tình.',
          },
          {
            id: 'hsk3-b18-t1-c3',
            textZh: '春节在七月份，我提前半年来买菜。',
            pinyin: 'Chūnjié zài qīyuèfèn, wǒ tíqián bànnián lái mǎicài.',
            meaningVi: 'Tết Nguyên Đán vào tháng Bảy, cháu đi mua rau trước nửa năm ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '春节哪在七月份呀？而且菜买早半年不都放坏了吗！',
            npcReplyPinyin:
              'Chūnjié nǎ zài qīyuèfèn ya? Érqiě cài mǎi zǎo bànnián bù dōu fàng huài le ma!',
            npcReplyVi: 'Tết Nguyên Đán đâu có ở tháng Bảy? Với lại mua rau trước nửa năm thì hỏng hết còn gì!',
            feedbackVi:
              'Sai thực tế văn hóa (Tết Nguyên Đán thường rơi vào tháng 1–2 dương lịch) và phi lý.',
          },
        ],
      },
      {
        id: 'hsk3-b18-t2',
        npcLineZh: '这孩子真懂事！我刚买了两袋特别甜的橘子，阿姨送你一袋带回去给爸妈尝尝！',
        npcLinePinyin:
          'Zhè háizi zhēn dǒngshì! Wǒ gāng mǎi le liǎng dài tèbié tián de júzi, āyí sòng nǐ yí dài dài huíqù gěi bàmā chángchang!',
        npcLineVi: 'Đứa trẻ này ngoan quá! Cô vừa mua hai túi quýt ngọt lắm, cô biếu cháu một túi mang về bố mẹ ăn thử!',
        contextHintVi:
          'Thể hiện nét khách sáo tinh tế (“怎么好意思白收呢”), thay mặt bố mẹ cảm ơn và hẹn ngày “过节” sang chúc Tết.',
        choices: [
          {
            id: 'hsk3-b18-t2-c1',
            textZh: '阿姨您太客气了，我怎么好意思白收呢？那我先替爸妈谢谢您，过节一定去您家拜年！',
            pinyin:
              'Āyí nín tài kèqi le, wǒ zěnme hǎoyìsi bái shōu ne? Nà wǒ xiān tì bàmā xièxie nín, guòjié yídìng qù nín jiā bàinián!',
            meaningVi:
              'Cô khách sáo quá, cháu đâu dám nhận không như vậy ạ? Thế cháu xin phép thay bố mẹ cảm ơn cô trước, Tết nhất định sang nhà cô chúc Tết ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '收下收下！一家人不说两家话，橘子寓意大吉大利，讨个好彩头！',
            npcReplyPinyin:
              'Shōuxià shōuxià! Yìjiārén bù shuō liǎngjiāhuà, júzi yùyì dàjí-dàlì, tǎo gè hǎocǎitóu!',
            npcReplyVi: 'Cứ nhận đi cứ nhận đi! Hàng xóm như người nhà, quýt tượng trưng đại cát đại lợi lấy may đầu năm đấy!',
            feedbackVi:
              'Ứng xử chuẩn văn hóa Á Đông! Câu khách sáo “怎么好意思白收呢” kết hợp lời hẹn “拜年” cực kỳ ghi điểm.',
          },
          {
            id: 'hsk3-b18-t2-c2',
            textZh: '才一袋橘子不够吃，把您手里另一袋也给我吧。',
            pinyin: 'Cái yí dài júzi búgòu chī, bǎ nín shǒu lǐ lìng yí dài yě gěi wǒ ba.',
            meaningVi: 'Mới có một túi quýt không đủ ăn đâu, cô đưa nốt túi còn lại trên tay cho cháu đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哎呀，另一袋是我留给自家孙子吃的，你怎么这么不客气呀？',
            npcReplyPinyin:
              'Āiyā, lìng yí dài shì wǒ liú gěi zìjiā sūnzi chī de, nǐ zěnme zhème bú kèqi ya?',
            npcReplyVi: 'Ôi, túi kia cô để phần cho cháu nội ở nhà mà, sao cháu lại đòi thẳng thừng thế?',
            feedbackVi:
              'Đòi hỏi tham lam khi được người lớn tặng quà là điều tối kỵ trong phép lịch sự.',
          },
          {
            id: 'hsk3-b18-t2-c3',
            textZh: '我们家十岁以下的人才能吃橘子。',
            pinyin: 'Wǒmen jiā shí suì yǐxià de rén cái néng chī júzi.',
            meaningVi: 'Nhà cháu chỉ người dưới mười tuổi mới được ăn quýt thôi ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，哪有十岁以下才能吃橘子的家规呀？你这孩子真爱开玩笑！',
            npcReplyPinyin:
              'Hāhā, nǎ yǒu shí suì yǐxià cái néng chī júzi de jiāguī ya? Nǐ zhè háizi zhēn ài kāi wánxiào!',
            npcReplyVi: 'Haha, đâu ra gia quy dưới mười tuổi mới được ăn quýt thế? Cháu hay đùa thật đấy!',
            feedbackVi:
              'Dùng “以下” đúng ngữ pháp nhưng tạo ra lý do từ chối rất kỳ quặc.',
          },
        ],
      },
      {
        id: 'hsk3-b18-t3',
        npcLineZh: '好呀，大年初一咱们两家一定见面热闹热闹！你东西重不重，要不要一起走回去？',
        npcLinePinyin:
          'Hǎo ya, dànián chūyī zánmen liǎng jiā yídìng jiànmiàn rènao rènao! Nǐ dōngxi zhòng bu zhòng, yào bu yào yìqǐ zǒu huíqù?',
        npcLineVi: 'Được đấy, mùng một Tết hai nhà mình nhất định gặp mặt cho vui nhé! Đồ cháu xách có nặng không, đi bộ về cùng nhau nhé?',
        contextHintVi:
          'Chủ động đề nghị xách giúp đồ cho người lớn tuổi và vừa đi vừa trò chuyện về nhà cùng cô.',
        choices: [
          {
            id: 'hsk3-b18-t3-c1',
            textZh: '太好了！您提着菜也重，我顺便帮您提一袋，咱们边走边聊天儿一起回去！',
            pinyin:
              'Tài hǎo le! Nín tízhe cài yě zhòng, wǒ shùnbiàn bāng nín tí yí dài, zánmen biān zǒu biān liáotiānr yìqǐ huíqù!',
            meaningVi:
              'Tuyệt quá! Cô xách rau cũng nặng rồi, tiện thể để cháu xách giúp cô một túi, cô cháu mình vừa đi vừa nói chuyện về cùng nhau ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哎呀，小原真贴心！能有你这样的好邻居，阿姨心里暖洋洋的！',
            npcReplyPinyin:
              'Āiyā, Xiǎo Yuán zhēn tiēxīn! Néng yǒu nǐ zhèyàng de hǎo línjū, āyí xīnli nuǎnyángyáng de!',
            npcReplyVi: 'Ôi, Nguyên chu đáo quá đi! Có người hàng xóm tốt như cháu lòng cô thấy ấm áp hẳn lên!',
            feedbackVi:
              'Rất ấm áp và đúng đạo lý kính lão! Cấu trúc “边……边……” kết hợp cử chỉ giúp xách đồ hoàn hảo.',
          },
          {
            id: 'hsk3-b18-t3-c2',
            textZh: '我走得很快，您慢吞吞的自己走回去吧。',
            pinyin: 'Wǒ zǒu de hěn kuài, nín màntūntūn de zìjǐ zǒu huíqù ba.',
            meaningVi: 'Cháu đi nhanh lắm, cô lề mề thì tự đi bộ về một mình nhé.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '年纪大了腿脚是慢点儿，你怎么能这么说长辈呢？',
            npcReplyPinyin:
              'Niánjì dà le tuǐjiǎo shì màn diǎnr, nǐ zěnme néng zhème shuō zhǎngbèi ne?',
            npcReplyVi: 'Lớn tuổi rồi chân tay có chậm thật, nhưng sao cháu lại nói bậc bề trên như thế?',
            feedbackVi:
              'Vô lễ và thiếu tôn trọng người lớn tuổi.',
          },
          {
            id: 'hsk3-b18-t3-c3',
            textZh: '不行，大年初一大家不能见面，只能发电子邮件。',
            pinyin: 'Bù xíng, dànián chūyī dàjiā bù néng jiànmiàn, zhǐ néng fā diànzǐ yóujiàn.',
            meaningVi: 'Không được, mùng một Tết mọi người không được gặp mặt, chỉ được gửi email thôi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '大年初一最讲究登门拜年见面讨喜气，哪有只发邮件的道理？',
            npcReplyPinyin:
              'Dànián chūyī zuì jiǎngjiu dēngmén bàinián jiànmiàn tǎo xǐqi, nǎ yǒu zhǐ fā yóujiàn de dàolǐ?',
            npcReplyVi: 'Mùng một Tết quý nhất là sang nhà gặp mặt chúc Tết lấy may, ai lại cấm gặp chỉ gửi email bao giờ?',
            feedbackVi:
              'Trái với phong tục chúc Tết sum họp truyền thống ngày mùng 1.',
          },
        ],
      },
    ],
  },
];
