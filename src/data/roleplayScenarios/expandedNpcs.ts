import { RoleplayScenario } from '../../types/roleplayGame';

/**
 * Đợt 6/6 (Chặng cuối) — Kho truyện 6 Nhân vật Mở rộng VIP
 * (Tài xế Grab, Tài xế Maxim, Cô bán rau, Tài xế Xanh SM, Cô bán sách, Chú bán xe ô tô).
 * Tất cả đều đặt unlockExpCost: 0 vì người chơi đã dùng EXP Tự tin mở khóa chính nhân vật sau khi đạt 8/8 nhân vật gốc.
 */
export const EXPANDED_NPC_SCENARIOS: RoleplayScenario[] = [
  // ===========================================================================
  // KỊCH BẢN 1 — Tài xế Grab × Ở trên xe (HSK 3 · Mở rộng VIP)
  // ===========================================================================
  {
    id: 'exp_grab_tren_xe_hsk3',
    titleVi: 'Đặt xe Grab giờ cao điểm & đánh giá 5 sao',
    titleZh: '坐Grab网约车聊路线与五星好评',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Mở rộng VIP (Đặt xe công nghệ Grab)',
    targetVocab: [
      { hanzi: '定位', pinyin: 'dìngwèi', meaningVi: 'định vị' },
      { hanzi: '高峰期', pinyin: 'gāofēngqī', meaningVi: 'giờ cao điểm' },
      { hanzi: '绕路', pinyin: 'ràolù', meaningVi: 'đi đường vòng' },
      { hanzi: '五星好评', pinyin: 'wǔxīng hǎopíng', meaningVi: 'đánh giá 5 sao' },
      { hanzi: '准时', pinyin: 'zhǔnshí', meaningVi: 'đúng giờ' },
    ],
    npcId: 'tai_xe_grab',
    locationId: 'tren_xe',
    unlockExpCost: 0,
    rewardExp: 65,
    introVi:
      'Tan học đúng giờ cao điểm, bạn đặt xe Grab đi thư viện trung tâm. Hãy phối hợp xác nhận điểm đón, trao đổi phương án tránh tắc đường và gửi đánh giá 5 sao thật văn minh nhé!',
    turns: [
      {
        id: 'exp-grab-t1',
        npcLineZh:
          '你好！你是尾号8899的乘客小原吧？我在软件上看到你的定位，请问目的地是市中心图书馆吗？',
        npcLinePinyin:
          'Nǐ hǎo! Nǐ shì wěihào bābā-jiǔjiǔ de chéngkè Xiǎo Yuán ba? Wǒ zài ruǎnjiàn shàng kàndào nǐ de dìngwèi, qǐngwèn mùdìdì shì shìzhōngxīn túshūguǎn ma?',
        npcLineVi:
          'Xin chào! Bạn là hành khách Nguyên có số đuôi 8899 đúng không? Tôi thấy định vị của bạn trên ứng dụng, xin hỏi điểm đến là thư viện trung tâm thành phố phải không?',
        contextHintVi:
          'Xác nhận rõ ràng thông tin hành khách, cảm ơn bác tài đến đón nhanh và nhờ đi theo bản đồ định vị tới thư viện.',
        choices: [
          {
            id: 'exp-grab-t1-c1',
            textZh: '对，是我！谢谢师傅这么快就来接我，麻烦您按导航开去图书馆就行。',
            pinyin:
              'Duì, shì wǒ! Xièxie shīfu zhème kuài jiù lái jiē wǒ, máfan nín àn dǎoháng kāiqù túshūguǎn jiù xíng.',
            meaningVi:
              'Vâng, đúng là cháu ạ! Cảm ơn bác tài đã tới đón nhanh thế, phiền bác cứ chạy theo định vị tới thư viện là được ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '好嘞，确认无误！请系好安全带，咱们马上出发去市中心图书馆！',
            npcReplyPinyin:
              'Hǎolei, quèrèn wúwù! Qǐng jìhǎo ānquándài, zánmen mǎshàng chūfā qù shìzhōngxīn túshūguǎn!',
            npcReplyVi:
              'Được luôn, xác nhận chuẩn xác! Mời bạn thắt dây an toàn, mình xuất phát tới thư viện trung tâm ngay nhé!',
            feedbackVi:
              'Xác nhận rõ ràng, lịch sự và rất chuyên nghiệp khi đi xe công nghệ!',
          },
          {
            id: 'exp-grab-t1-c2',
            textZh: '我不是乘客，我是来给汽车洗澡的。',
            pinyin: 'Wǒ búshì chéngkè, wǒ shì lái gěi qìchē xǐzǎo de.',
            meaningVi: 'Tôi không phải hành khách, tôi tới tắm cho ô tô.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '啊？你尾号明明是8899呀，别开玩笑啦，快确认一下目的地吧！',
            npcReplyPinyin:
              'A? Nǐ wěihào míngmíng shì bābā-jiǔjiǔ ya, bié kāi wánxiào la, kuài quèrèn yíxià mùdìdì ba!',
            npcReplyVi:
              'Ủa? Đuôi số điện thoại của bạn rõ ràng là 8899 mà, đừng đùa nữa, mau xác nhận điểm đến đi nhé!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi bước xác nhận chuyến xe.',
          },
          {
            id: 'exp-grab-t1-c3',
            textZh: '手机上不是写清楚了吗，还问什么问！',
            pinyin: 'Shǒujī shàng búshì xiě qīngchu le ma, hái wèn shénme wèn!',
            meaningVi:
              'Trên điện thoại chẳng ghi rõ rồi sao, còn hỏi làm gì nữa!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '核对尾号和目的地是为了防止接错人呀，大家互相体谅一下嘛。',
            npcReplyPinyin:
              'Héduì wěihào hé mùdìdì shì wèile fángzhǐ jiēcuò rén ya, dàjiā hùxiāng tǐliàng yíxià ma.',
            npcReplyVi:
              'Đối chiếu số đuôi và điểm đến là để tránh đón nhầm khách mà bạn, thông cảm cho nhau chút nhé.',
            feedbackVi:
              'Cộc lốc khi tài xế chỉ đang làm đúng quy trình xác nhận an toàn.',
          },
        ],
      },
      {
        id: 'exp-grab-t2',
        npcLineZh:
          '现在正好是下班高峰期，主路红绿灯多有点儿堵，如果绕一下旁边的小路能快十分钟，而且车费不变，你看行吗？',
        npcLinePinyin:
          'Xiànzài zhènghǎo shì xiàbān gāofēngqī, zhǔlù hónglǜdēng duō yǒudiǎnr dǔ, rúguǒ rào yíxià pángbiān de xiǎolù néng kuài shí fēnzhōng, érqiě chēfèi búbiàn, nǐ kàn xíng ma?',
        npcLineVi:
          'Bây giờ đúng giờ cao điểm tan tầm, đường chính nhiều đèn đỏ nên hơi tắc, nếu đi vòng sang con đường nhỏ bên cạnh có thể nhanh hơn 10 phút mà tiền cước không đổi, bạn thấy được không?',
        contextHintVi:
          'Đồng tình với phương án tránh tắc giờ cao điểm để đến nơi đúng giờ (“准时”) và nhắc nhẹ “安全第一” (an toàn là trên hết).',
        choices: [
          {
            id: 'exp-grab-t2-c1',
            textZh:
              '太好了，只要能准时到又不加钱，麻烦师傅绕小路吧，安全第一！',
            pinyin:
              'Tài hǎo le, zhǐyào néng zhǔnshí dào yòu bù jiāqián, máfan shīfu rào xiǎolù ba, ānquán dì-yī!',
            meaningVi:
              'Tuyệt quá ạ, chỉ cần tới đúng giờ mà không tăng tiền thì phiền bác đi đường vòng nhỏ nhé, an toàn là trên hết!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '没问题！这条小路我天天跑，既顺畅又安全，保证让你准时赶到图书馆！',
            npcReplyPinyin:
              'Méi wèntí! Zhè tiáo xiǎolù wǒ tiāntiān pǎo, jì shùnchàng yòu ānquán, bǎozhèng ràng nǐ zhǔnshí gǎndào túshūguǎn!',
            npcReplyVi:
              'Không vấn đề! Đường nhỏ này tôi chạy hàng ngày, vừa thông thoáng vừa an toàn, đảm bảo bạn tới thư viện đúng giờ!',
            feedbackVi:
              'Rất thấu hiểu và tinh tế! Bạn dùng chuẩn “准时、绕小路” và ưu tiên sự an toàn.',
          },
          {
            id: 'exp-grab-t2-c2',
            textZh: '不准绕路！堵死在主路上我也要走主路！',
            pinyin: 'Bù zhǔn ràolù! Dǔsǐ zài zhǔlù shàng wǒ yě yào zǒu zhǔlù!',
            meaningVi:
              'Cấm đi đường vòng! Có tắc cứng trên đường chính tôi cũng phải đi đường chính!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '行，那听你的走主路，不过可能会晚到十五分钟哦。',
            npcReplyPinyin:
              'Xíng, nà tīng nǐ de zǒu zhǔlù, búguò kěnéng huì wǎndào shíwǔ fēnzhōng o.',
            npcReplyVi:
              'Được, vậy nghe bạn đi đường chính, nhưng có thể sẽ đến trễ 15 phút đấy nhé.',
            feedbackVi:
              'Cứng nhắc vô lý dù tài xế đã chủ động hỏi ý kiến và cam kết không tăng giá.',
          },
          {
            id: 'exp-grab-t2-c3',
            textZh: '高峰期的时候我们可以把车停在餐馆厨房里。',
            pinyin:
              'Gāofēngqī de shíhou wǒmen kěyǐ bǎ chē tíng zài cānguǎn chúfáng lǐ.',
            meaningVi:
              'Giờ cao điểm chúng ta có thể đỗ ô tô trong bếp nhà hàng.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '把汽车开进餐馆厨房？那厨师还不吓坏了呀！',
            npcReplyPinyin:
              'Bǎ qìchē kāijìn cānguǎn chúfáng? Nà chúshī hái bù xiàhuài le ya!',
            npcReplyVi:
              'Lái ô tô vào bếp nhà hàng á? Đầu bếp chẳng hoảng hồn chạy mất sao!',
            feedbackVi:
              'Câu nói vô nghĩa, không giải quyết được vấn đề kẹt xe.',
          },
        ],
      },
      {
        id: 'exp-grab-t3',
        npcLineZh:
          '安全到达！下车记得检查手机和背包，如果觉得服务满意，别忘了在软件上给师傅点个五星好评哦！',
        npcLinePinyin:
          'Ānquán dàodá! Xiàchē jìde jiǎnchá shǒujī hé bēibāo, rúguǒ juéde fúwù mǎnyì, bié wàngle zài ruǎnjiàn shàng gěi shīfu diǎn ge wǔxīng hǎopíng o!',
        npcLineVi:
          'Đến nơi an toàn rồi! Xuống xe nhớ kiểm tra điện thoại và ba lô, nếu thấy hài lòng về dịch vụ thì đừng quên bấm đánh giá 5 sao trên ứng dụng cho bác nhé!',
        contextHintVi:
          'Khen bác tài lái xe êm, đúng giờ (“准时”) và vui vẻ gửi ngay “五星好评” (đánh giá 5 sao).',
        choices: [
          {
            id: 'exp-grab-t3-c1',
            textZh: '车开得又稳又准时，我一定给您五星好评！谢谢师傅，辛苦了！',
            pinyin:
              'Chē kāi de yòu wěn yòu zhǔnshí, wǒ yídìng gěi nín wǔxīng hǎopíng! Xièxie shīfu, xīnkǔ le!',
            meaningVi:
              'Bác lái xe vừa êm vừa đúng giờ, cháu nhất định đánh giá 5 sao cho bác! Cảm ơn bác tài, bác vất vả rồi ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '太感谢你的认可啦！有五星好评我今天干活更有劲儿了，祝你学习顺利！',
            npcReplyPinyin:
              'Tài gǎnxiè nǐ de rènkě la! Yǒu wǔxīng hǎopíng wǒ jīntiān gànhuó gèng yǒujìnr le, zhù nǐ xuéxí shùnlì!',
            npcReplyVi:
              'Cảm ơn sự ghi nhận của bạn nhiều nhé! Có 5 sao hôm nay tôi chạy xe càng thêm phấn khởi, chúc bạn học tập thuận lợi!',
            feedbackVi:
              'Chốt chuyến đi hoàn hảo! Cấu trúc “又稳又准时” cùng “五星好评” và lời cảm ơn “辛苦了” cực chuẩn văn hóa Trung Quốc.',
          },
          {
            id: 'exp-grab-t3-c2',
            textZh: '我从来不给别人好评，再见！',
            pinyin: 'Wǒ cónglái bù gěi biérén hǎopíng, zàijiàn!',
            meaningVi: 'Tôi chưa bao giờ đánh giá tốt cho ai cả, tạm biệt!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哎，一路顺顺利利送你准时到了，给个好评也不花钱嘛……',
            npcReplyPinyin:
              'Āi, yílù shùnshùnlìlì sòng nǐ zhǔnshí dào le, gěi ge hǎopíng yě bù huāqián ma……',
            npcReplyVi:
              'Chà, chở bạn êm ru đến đúng giờ thế mà, bấm đánh giá tốt cũng đâu mất tiền đâu…',
            feedbackVi:
              'Quá lạnh lùng dù tài xế đã phục vụ chu đáo và tận tâm.',
          },
          {
            id: 'exp-grab-t3-c3',
            textZh: '五星好评需要用现金买吗？',
            pinyin: 'Wǔxīng hǎopíng xūyào yòng xiànjīn mǎi ma?',
            meaningVi: 'Đánh giá 5 sao có cần dùng tiền mặt để mua không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈不用花钱！在订单页面点亮五颗小星星就行啦！',
            npcReplyPinyin:
              'Hāhā búyòng huāqián! Zài dìngdān yèmiàn diǎnliàng wǔ kē xiǎo xīngxing jiù xíng la!',
            npcReplyVi:
              'Haha không tốn tiền đâu! Chỉ cần bấm sáng năm ngôi sao nhỏ trên trang chuyến đi là được!',
            feedbackVi:
              'Hiểu nhầm ý nghĩa cụm từ “五星好评” (đánh giá 5 sao trên ứng dụng).',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 2 — Tài xế Maxim × Ở trên xe (HSK 3 · Mở rộng VIP)
  // ===========================================================================
  {
    id: 'exp_maxim_tren_xe_hsk3',
    titleVi: 'Đi xe Maxim giá tiết kiệm & ghé điểm dừng ngắn',
    titleZh: '坐Maxim聊实惠车费与顺路停靠',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Mở rộng VIP (Đi xe Maxim tiết kiệm)',
    targetVocab: [
      { hanzi: '实惠', pinyin: 'shíhuì', meaningVi: 'tiết kiệm / hời' },
      { hanzi: '顺路', pinyin: 'shùnlù', meaningVi: 'tiện đường' },
      { hanzi: '停靠', pinyin: 'tíngkào', meaningVi: 'dừng đỗ' },
      { hanzi: '转账', pinyin: 'zhuǎnzhàng', meaningVi: 'chuyển khoản' },
      { hanzi: '零钱', pinyin: 'língqián', meaningVi: 'tiền lẻ' },
    ],
    npcId: 'tai_xe_maxim',
    locationId: 'tren_xe',
    unlockExpCost: 0,
    rewardExp: 65,
    introVi:
      'Bạn đặt một chuyến xe Maxim giá phải chăng ra ga tàu hỏa và muốn xin ghé nhanh cửa hàng tiện lợi mua chai nước. Hãy giao tiếp thật lịch sự và rõ ràng với bác tài nhé!',
    turns: [
      {
        id: 'exp-maxim-t1',
        npcLineZh:
          '欢迎上车！好多学生都喜欢用Maxim，觉得价格挺实惠的。今天咱们先去火车站对吧？',
        npcLinePinyin:
          'Huānyíng shàngchē! Hǎoduō xuésheng dōu xǐhuan yòng Maxim, juéde jiàgé tǐng shíhuì de. Jīntiān zánmen xiān qù huǒchēzhàn duì ba?',
        npcLineVi:
          'Chào mừng lên xe! Nhiều sinh viên rất thích dùng Maxim vì thấy giá khá tiết kiệm. Hôm nay mình đi ga tàu hỏa trước đúng không?',
        contextHintVi:
          'Xác nhận điểm đến và chia sẻ tự nhiên rằng sinh viên ngân sách có hạn nên mức giá “实惠” (tiết kiệm) rất phù hợp.',
        choices: [
          {
            id: 'exp-maxim-t1-c1',
            textZh: '是的师傅，学生预算有限，价格实惠又方便最适合我们了！',
            pinyin:
              'Shì de shīfu, xuésheng yùsuàn yǒuxiàn, jiàgé shíhuì yòu fāngbiàn zuì shìhé wǒmen le!',
            meaningVi:
              'Đúng rồi bác tài, sinh viên ngân sách có hạn nên giá tiết kiệm mà tiện lợi là hợp nhất với tụi cháu rồi ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '没错！物美价廉大家都喜欢，你坐稳了，今天路况不错，二十分钟就能到火车站！',
            npcReplyPinyin:
              'Méicuò! Wùměi-jiàlián dàjiā dōu xǐhuan, nǐ zuòwěn le, jīntiān lùkuàng búcuò, èrshí fēnzhōng jiù néng dào huǒchēzhàn!',
            npcReplyVi:
              'Chuẩn luôn! Ngon bổ rẻ ai cũng thích, cháu ngồi vững nhé, hôm nay đường thoáng, 20 phút là tới ga tàu!',
            feedbackVi:
              'Rất tự nhiên và thân thiện! Dùng chính xác từ khóa “实惠” trong ngữ cảnh đời sống sinh viên.',
          },
          {
            id: 'exp-maxim-t1-c2',
            textZh: '便宜没好货，我只是迫不得已才坐你的车。',
            pinyin:
              'Piányi méi hǎohuò, wǒ zhǐshì pòbùdéyǐ cái zuò nǐ de chē.',
            meaningVi:
              'Của rẻ là của ôi, tôi chỉ bất đắc dĩ mới đi xe của ông thôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哎，我们虽然定价实惠，但服务和车况都很认真负责的，别看不起人嘛！',
            npcReplyPinyin:
              'Āi, wǒmen suīrán dìngjià shíhuì, dàn fúwù hé chēkuàng dōu hěn rènzhēn fùzé de, bié kànbuqǐ rén ma!',
            npcReplyVi:
              'Chà, giá cước bình dân nhưng dịch vụ với chất lượng xe tụi tôi đều rất chỉn chu, đừng coi thường nhau thế chứ!',
            feedbackVi:
              'Câu nói xúc phạm trực tiếp đến tài xế và dịch vụ họ đang cung cấp.',
          },
          {
            id: 'exp-maxim-t1-c3',
            textZh: '我今天要去月球，不去火车站。',
            pinyin: 'Wǒ jīntiān yào qù yuèqiú, bú qù huǒchēzhàn.',
            meaningVi: 'Hôm nay tôi định lên mặt trăng chứ không đi ga tàu hỏa.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '去月球得坐火箭呀，我的小汽车可飞不上去，哈哈！',
            npcReplyPinyin:
              'Qù yuèqiú děi zuò huǒjiàn ya, wǒ de xiǎoqìchē kě fēi bu shàngqù, hāhā!',
            npcReplyVi:
              'Lên mặt trăng phải đi tên lửa chứ ô tô nhỏ của tôi bay sao nổi, haha!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi lộ trình ra ga tàu hỏa.',
          },
        ],
      },
      {
        id: 'exp-maxim-t2',
        npcLineZh:
          '前面路过便利店，你刚才说想顺路停靠一分钟买瓶水，还停不停呀？',
        npcLinePinyin:
          'Qiánmiàn lùguò biànlìdiàn, nǐ gāngcái shuō xiǎng shùnlù tíngkào yì fēnzhōng mǎi píng shuǐ, hái tíng bu tíng ya?',
        npcLineVi:
          'Phía trước đi ngang cửa hàng tiện lợi, lúc nãy cháu nói muốn tiện đường dừng một phút mua chai nước, còn cần dừng không?',
        contextHintVi:
          'Tôn trọng quy định giao thông: hỏi nếu tiện chỗ đỗ thì phiền bác tấp lề một phút, mua xong quay lại ngay và xin lỗi vì làm phiền.',
        choices: [
          {
            id: 'exp-maxim-t2-c1',
            textZh:
              '如果方便停车的话，麻烦您靠边停一分钟，我买完马上回来，耽误您真不好意思！',
            pinyin:
              'Rúguǒ fāngbiàn tíngchē de huà, máfan nín kàobiān tíng yì fēnzhōng, wǒ mǎiwán mǎshàng huílai, dānwù nín zhēn bù hǎoyìsi!',
            meaningVi:
              'Nếu tiện đỗ xe thì phiền bác tấp vào lề một phút nhé, cháu mua xong quay lại ngay, làm mất thời gian của bác thật ngại quá ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '没事没事，前面正好有个临时停靠点！你快去快回，我打着双闪等你！',
            npcReplyPinyin:
              'Méishì méishì, qiánmiàn zhènghǎo yǒu ge línshí tíngkàodiǎn! Nǐ kuàiqù-kuàihuí, wǒ dǎzhe shuāngshǎn děng nǐ!',
            npcReplyVi:
              'Không sao đâu, phía trước vừa hay có điểm dừng tạm! Cháu đi nhanh về nhanh, bác bật đèn cảnh báo chờ nhé!',
            feedbackVi:
              'Rất biết điều và lịch sự khi nhờ tài xế dừng dọc đường!',
          },
          {
            id: 'exp-maxim-t2-c2',
            textZh: '你给我停在马路正中间等我半小时！',
            pinyin: 'Nǐ gěi wǒ tíng zài mǎlù zhèng zhōngjiān děng wǒ bàn xiǎoshí!',
            meaningVi: 'Ông đỗ ngay giữa lòng đường chờ tôi nửa tiếng đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '停马路正中间不仅违章罚款，还特别危险，这可绝对不行！',
            npcReplyPinyin:
              'Tíng mǎlù zhèng zhōngjiān bùjǐn wéizhāng fákuǎn, hái tèbié wēixiǎn, zhè kě juéduì bù xíng!',
            npcReplyVi:
              'Đỗ giữa lòng đường không những bị phạt mà còn cực kỳ nguy hiểm, tuyệt đối không được đâu!',
            feedbackVi:
              'Yêu cầu vi phạm luật giao thông và vô lý với tài xế.',
          },
          {
            id: 'exp-maxim-t2-c3',
            textZh: '便利店是专门用来修理飞机的。',
            pinyin: 'Biànlìdiàn shì zhuānmén yònglái xiūlǐ fēijī de.',
            meaningVi: 'Cửa hàng tiện lợi là nơi chuyên dùng để sửa máy bay.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '便利店卖零食饮料的啦，哪能修飞机呀？你到底还买不买水呢？',
            npcReplyPinyin:
              'Biànlìdiàn mài língshí yǐnliào de la, nǎ néng xiū fēijī ya? Nǐ dàodǐ hái mǎi bu mǎi shuǐ ne?',
            npcReplyVi:
              'Cửa hàng tiện lợi bán đồ ăn vặt nước uống chứ sửa máy bay sao được? Rốt cuộc cháu có mua nước không đấy?',
            feedbackVi:
              'Câu nói vô nghĩa, không trả lời đúng câu hỏi của tài xế.',
          },
        ],
      },
      {
        id: 'exp-maxim-t3',
        npcLineZh: '到了火车站入口！一共二十五块，你用现金还是手机转账？',
        npcLinePinyin:
          'Dàole huǒchēzhàn rùkǒu! Yígòng èrshíwǔ kuài, nǐ yòng xiànjīn háishi shǒujī zhuǎnzhàng?',
        npcLineVi:
          'Tới cổng ga tàu hỏa rồi! Tổng cộng 25 tệ, cháu trả tiền mặt hay chuyển khoản điện thoại?',
        contextHintVi:
          'Nói rõ không có tiền lẻ (“零钱”), xin thanh toán bằng chuyển khoản (“转账”) đủ 25 tệ và chúc bác tài bình an.',
        choices: [
          {
            id: 'exp-maxim-t3-c1',
            textZh:
              '我身上正好没零钱，我用手机转账给您吧！已转过去二十五块，祝师傅一路平安！',
            pinyin:
              'Wǒ shēnshang zhènghǎo méi língqián, wǒ yòng shǒujī zhuǎnzhàng gěi nín ba! Yǐ zhuǎn guòqù èrshíwǔ kuài, zhù shīfu yílù píng’ān!',
            meaningVi:
              'Trong người cháu vừa hay không có tiền lẻ, cháu chuyển khoản điện thoại cho bác nhé! Đã chuyển 25 tệ rồi ạ, chúc bác tài thượng lộ bình an!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '收到二十五块啦！谢谢小伙子的祝福，赶火车别忘了拿行李，旅途愉快！',
            npcReplyPinyin:
              'Shōudào èrshíwǔ kuài la! Xièxie xiǎohuǒzi de zhùfú, gǎn huǒchē bié wàngle ná xíngli, lǚtú yúkuài!',
            npcReplyVi:
              'Bác nhận đủ 25 tệ rồi! Cảm ơn lời chúc của cháu trai, lên tàu nhớ lấy hết hành lý nhé, chúc chuyến đi vui vẻ!',
            feedbackVi:
              'Rõ ràng, lịch sự và dùng chuẩn hai từ trọng tâm “零钱、转账” cùng lời chúc “一路平安”!',
          },
          {
            id: 'exp-maxim-t3-c2',
            textZh: '我既没现金也没手机，记账吧！',
            pinyin: 'Wǒ jì méi xiànjīn yě méi shǒujī, jìzhàng ba!',
            meaningVi:
              'Tôi chẳng có tiền mặt cũng chẳng có điện thoại, ghi nợ đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '坐网约车哪有记账的道理呀？这二十五块必须结清哦！',
            npcReplyPinyin:
              'Zuò wǎngyuēchē nǎ yǒu jìzhàng de dàolǐ ya? Zhè èrshíwǔ kuài bìxū jiéqīng o!',
            npcReplyVi:
              'Đi xe công nghệ làm gì có chuyện ghi nợ hả bạn? 25 tệ này bắt buộc phải thanh toán đủ nhé!',
            feedbackVi:
              'Không thanh toán cước xe là vi phạm quy tắc giao dịch cơ bản.',
          },
          {
            id: 'exp-maxim-t3-c3',
            textZh: '二十五块可以换成二十五个西瓜吗？',
            pinyin: 'Èrshíwǔ kuài kěyǐ huànchéng èrshíwǔ gè xīguā ma?',
            meaningVi: '25 tệ có thể đổi thành 25 quả dưa hấu không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '一块钱哪买得到一个西瓜呀？快扫码付车费吧，别耽误你赶火车！',
            npcReplyPinyin:
              'Yí kuài qián nǎ mǎi de dào yígè xīguā ya? Kuài sǎomǎ fù chēfèi ba, bié dānwù nǐ gǎn huǒchē!',
            npcReplyVi:
              'Một tệ sao mua nổi quả dưa hấu chứ? Mau quét mã trả tiền xe kẻo lỡ tàu kìa!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi việc thanh toán cước xe.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 3 — Cô bán rau × Ở chợ (HSK 3 · Mở rộng VIP — MỨC KHÓ)
  // ===========================================================================
  {
    id: 'exp_co_ban_rau_o_cho_hsk3',
    titleVi: 'Chọn rau sạch & học bí quyết xào rau từ cô bán rau',
    titleZh: '在菜市场跟卖菜阿姨学挑新鲜蔬菜',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Mở rộng VIP (Chọn rau sạch ở chợ)',
    targetVocab: [
      { hanzi: '有机', pinyin: 'yǒujī', meaningVi: 'hữu cơ / sạch' },
      { hanzi: '嫩', pinyin: 'nèn', meaningVi: 'non / mềm' },
      { hanzi: '营养', pinyin: 'yíngyǎng', meaningVi: 'dinh dưỡng' },
      { hanzi: '秘诀', pinyin: 'mìjué', meaningVi: 'bí quyết' },
      { hanzi: '挑', pinyin: 'tiāo', meaningVi: 'chọn lựa' },
    ],
    npcId: 'co_ban_rau',
    locationId: 'o_cho',
    unlockExpCost: 0,
    rewardExp: 85,
    introVi:
      'Ghé sạp rau tươi xanh ở chợ sáng, cô bán rau vui tính muốn chỉ cho bạn bí quyết chọn rau sạch và xào rau giòn ngon giữ trọn dinh dưỡng. Hãy trò chuyện thật khéo kiểu bản xứ nhé!',
    turns: [
      {
        id: 'exp-rau-t1',
        npcLineZh:
          '小伙子，来看看阿姨早上刚从地里摘的青菜和西红柿！全是不打农药的有机蔬菜，特别嫩！',
        npcLinePinyin:
          'Xiǎohuǒzi, lái kànkan āyí zǎoshang gāng cóng dìlǐ zhāi de qīngcài hé xīhóngshì! Quán shì bù dǎ nóngyào de yǒujī shūcài, tèbié nèn!',
        npcLineVi:
          'Cháu trai ơi, lại xem rau xanh và cà chua cô mới hái ngoài vườn sáng nay này! Toàn bộ là rau hữu cơ không phun thuốc trừ sâu, non lắm!',
        contextHintVi:
          'Khen rau xanh tươi và nhờ cô chọn giúp (“挑”) hai bó non nhất (“最嫩的”) để về xào tỏi.',
        choices: [
          {
            id: 'exp-rau-t1-c1',
            textZh:
              '阿姨，这批青菜叶子真绿真新鲜！我想买一点儿回去清炒，您帮我挑两把最嫩的吧。',
            pinyin:
              'Āyí, zhè pī qīngcài yèzi zhēn lǜ zhēn xīnxiān! Wǒ xiǎng mǎi yìdiǎnr huíqù qīngchǎo, nín bāng wǒ tiāo liǎng bǎ zuì nèn de ba.',
            meaningVi:
              'Cô ơi, mớ rau xanh này lá xanh mướt tươi quá! Cháu muốn mua một ít về xào không, cô chọn giúp cháu hai bó non nhất nhé.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '小伙子真识货！一眼就看出这是头茬嫩青菜，阿姨马上给你选最水灵的两把！',
            npcReplyPinyin:
              'Xiǎohuǒzi zhēn shíhuò! Yìyǎn jiù kànchū zhè shì tóuchá nèn qīngcài, āyí mǎshàng gěi nǐ xuǎn zuì shuǐlíng de liǎng bǎ!',
            npcReplyVi:
              'Cháu trai tinh mắt thật! Nhìn cái biết ngay rau lứa đầu non mơn mởn, cô chọn ngay hai bó tươi nhất cho cháu!',
            feedbackVi:
              'Khen đúng điểm mạnh hàng hóa và dùng cực tự nhiên hai từ trọng tâm “挑、嫩”!',
          },
          {
            id: 'exp-rau-t1-c2',
            textZh: '所有卖菜的都说自己没打农药，我才不信你的话！',
            pinyin:
              'Suǒyǒu màicài de dōu shuō zìjǐ méi dǎ nóngyào, wǒ cái bú xìn nǐ de huà!',
            meaningVi:
              'Người bán rau nào cũng bảo mình không phun thuốc, cháu chẳng tin lời cô đâu!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '不信你可以看叶子上的小虫眼呀，无凭无据这么说话多伤人！',
            npcReplyPinyin:
              'Bú xìn nǐ kěyǐ kàn yèzi shàng de xiǎo chóngyǎn ya, wúpíng-wújù zhème shuōhuà duō shāngrén!',
            npcReplyVi:
              'Không tin cháu cứ xem mấy lỗ sâu nhỏ trên lá kìa, ăn nói vô căn cứ thế làm người ta buồn lòng lắm!',
            feedbackVi:
              'Nghi ngờ gay gắt ngay câu đầu tiên khiến người bán mất hết thiện cảm.',
          },
          {
            id: 'exp-rau-t1-c3',
            textZh: '西红柿是用来擦皮鞋的，不是用来吃的。',
            pinyin: 'Xīhóngshì shì yònglái cā píxié de, búshì yònglái chī de.',
            meaningVi: 'Cà chua là để đánh giày da chứ không phải để ăn.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '拿西红柿擦皮鞋？那鞋子全染红了怎么穿呀，哈哈！',
            npcReplyPinyin:
              'Ná xīhóngshì cā píxié? Nà xiézi quán rǎnhóng le zěnme chuān ya, hāhā!',
            npcReplyVi:
              'Lấy cà chua đánh giày da á? Thế giày nhuộm đỏ lòm sao đi được, haha!',
            feedbackVi:
              'Câu nói vô nghĩa, hoàn toàn lệch khỏi bối cảnh đi chợ mua rau.',
          },
        ],
      },
      {
        id: 'exp-rau-t2',
        npcLineZh:
          '没问题，给你挑最水灵的！对了，炒这种嫩青菜最讲究火候，你知道怎么炒才又脆又保持营养吗？',
        npcLinePinyin:
          'Méi wèntí, gěi nǐ tiāo zuì shuǐlíng de! Duìle, chǎo zhèzhǒng nèn qīngcài zuì jiǎngjiu huǒhòu, nǐ zhīdào zěnme chǎo cái yòu cuì yòu bǎochí yíngyǎng ma?',
        npcLineVi:
          'Không vấn đề, cô chọn bó tươi mọng nhất cho! À này, xào loại rau non này rất kén độ lửa, cháu có biết xào thế nào để vừa giòn vừa giữ dinh dưỡng không?',
        contextHintVi:
          'Khiêm tốn thừa nhận chưa rõ bí quyết (“秘诀”) và hào hứng xin cô chỉ giáo để về nấu cho bố mẹ thưởng thức.',
        choices: [
          {
            id: 'exp-rau-t2-c1',
            textZh: '我还真不太清楚秘诀呢，阿姨快教教我，下次做给爸妈尝尝！',
            pinyin:
              'Wǒ hái zhēn bú tài qīngchu mìjué ne, āyí kuài jiāojiao wǒ, xiàcì zuògěi bàmā chángchang!',
            meaningVi:
              'Cháu đúng là chưa rõ bí quyết đâu ạ, cô mau chỉ cho cháu với, lần sau cháu nấu cho bố mẹ nếm thử!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哟，还这么孝顺爸妈呀！那阿姨把压箱底的炒菜窍门全告诉你！',
            npcReplyPinyin:
              'Yō, hái zhème xiàoshùn bàmā ya! Nà āyí bǎ yāxiāngdǐ de chǎocài qiàomén quán gàosu nǐ!',
            npcReplyVi:
              'Ôi, lại còn hiếu thảo với bố mẹ thế cơ à! Vậy cô truyền hết bí kíp xào rau gia truyền cho cháu luôn!',
            feedbackVi:
              'Khiêm tốn, ham học hỏi và dùng chuẩn từ “秘诀”, chạm đúng niềm vui chia sẻ của cô bán rau!',
          },
          {
            id: 'exp-rau-t2-c2',
            textZh: '炒菜谁不会，不需要您一个卖菜的教我。',
            pinyin: 'Chǎocài shuí búhuì, bù xūyào nín yígè màicài de jiāo wǒ.',
            meaningVi:
              'Xào rau ai mà chẳng biết, không cần một người bán rau như cô dạy tôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '行行行，你厉害，阿姨多嘴了，菜拿好走吧！',
            npcReplyPinyin:
              'Xíng xíng xíng, nǐ lìhai, āyí duōzuǐ le, cài náhǎo zǒu ba!',
            npcReplyVi:
              'Thôi được rồi, cậu giỏi, coi như tôi lắm lời, cầm rau đi đi nhé!',
            feedbackVi:
              'Kiêu ngạo và coi thường nghề nghiệp của người khác là cực kỳ bất lịch sự.',
          },
          {
            id: 'exp-rau-t2-c3',
            textZh: '只要把青菜煮三个小时，就会变得最脆。',
            pinyin: 'Zhǐyào bǎ qīngcài zhǔ sān gè xiǎoshí, jiù huì biànde zuì cuì.',
            meaningVi: 'Chỉ cần luộc rau xanh ba tiếng đồng hồ là sẽ giòn nhất.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '煮三个小时早就煮成糊糊啦，营养全跑光咯，哪还会脆呀！',
            npcReplyPinyin:
              'Zhǔ sān gè xiǎoshí zǎojiù zhǔchéng hūhu la, yíngyǎng quán pǎoguāng lo, nǎ hái huì cuì ya!',
            npcReplyVi:
              'Nấu ba tiếng thì nát thành cháo rồi, dinh dưỡng bay sạch hết làm sao còn giòn được!',
            feedbackVi:
              'Sai hoàn toàn kiến thức nấu nướng thường thức.',
          },
        ],
      },
      {
        id: 'exp-rau-t3',
        npcLineZh:
          '大火快炒一分钟就出锅，千万别盖锅盖！这两把青菜加西红柿一共十八块，抹个零头收你十五块吧！',
        npcLinePinyin:
          'Dàhuǒ kuàichǎo yì fēnzhōng jiù chūguō, qiānwàn bié gài guōgài! Zhè liǎng bǎ qīngcài jiā xīhóngshì yígòng shíbā kuài, mǒ ge língtóu shōu nǐ shíwǔ kuài ba!',
        npcLineVi:
          'Lửa lớn đảo nhanh một phút là bắc ra ngay, tuyệt đối đừng đậy vung! Hai bó rau xanh với cà chua tổng cộng 18 tệ, cô bớt số lẻ lấy cháu 15 tệ thôi nhé!',
        contextHintVi:
          'Cảm ơn cô vừa dạy bí quyết (“秘诀”) vừa hào phóng giảm giá, thanh toán ngay 15 tệ và hẹn làm khách quen lâu dài.',
        choices: [
          {
            id: 'exp-rau-t3-c1',
            textZh:
              '学到了实用秘诀还得了优惠，太谢谢阿姨了！我扫十五块给您，以后买蔬菜就认准您这摊儿！',
            pinyin:
              'Xuédào le shíyòng mìjué hái déle yōuhuì, tài xièxie āyí le! Wǒ sǎo shíwǔ kuài gěi nín, yǐhòu mǎi shūcài jiù rènzhǔn nín zhè tānr!',
            meaningVi:
              'Vừa học được bí quyết hữu ích lại được giảm giá, cháu cảm ơn cô nhiều ạ! Cháu quét mã 15 tệ gửi cô, sau này mua rau cháu chỉ ghé đúng sạp cô thôi!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哈哈真会说话！这几根小葱也顺手送你提味儿，慢走啊常来玩！',
            npcReplyPinyin:
              'Hāhā zhēn huì shuōhuà! Zhè jǐ gēn xiǎocōng yě shùnshǒu sòng nǐ tíwèir, mànzǒu a cháng lái wán!',
            npcReplyVi:
              'Haha khéo ăn nói quá! Cô tặng thêm mấy nhánh hành lá này cho thơm món ăn nhé, về cẩn thận và nhớ ghé thường xuyên nha!',
            feedbackVi:
              'Vừa tinh tế cảm ơn vừa giữ mối quan hệ khách quen cực khéo, được tặng thêm hành lá đúng chất đi chợ bản xứ!',
          },
          {
            id: 'exp-rau-t3-c2',
            textZh: '十五块还是太贵，五块钱卖不卖？',
            pinyin: 'Shíwǔ kuài háishi tài guì, wǔ kuài qián mài bu mài?',
            meaningVi: '15 tệ vẫn đắt quá, 5 tệ cô có bán không?',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '阿姨已经主动给你便宜三块了，五块钱连本钱都不够，不卖啦！',
            npcReplyPinyin:
              'Āyí yǐjīng zhǔdòng gěi nǐ piányi sān kuài le, wǔ kuài qián lián běnqián dōu búgòu, bú mài la!',
            npcReplyVi:
              'Cô đã tự bớt cho 3 tệ rồi mà trả 5 tệ chẳng đủ vốn, cô không bán đâu!',
            feedbackVi:
              'Ép giá quá đáng khi người bán đã tự giác giảm giá thiện chí.',
          },
          {
            id: 'exp-rau-t3-c3',
            textZh: '锅盖应该一起放进嘴里吃掉。',
            pinyin: 'Guōgài yīnggāi yìqǐ fàngjìn zuǐlǐ chīdiào.',
            meaningVi: 'Vung nồi nên cho luôn vào miệng ăn cùng ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '锅盖是铁和玻璃做的，吃进嘴里牙都崩掉啦！',
            npcReplyPinyin:
              'Guōgài shì tiě hé bōli zuò de, chījìn zuǐlǐ yá dōu bēngdiào la!',
            npcReplyVi:
              'Vung nồi làm bằng sắt với kính, ăn vào miệng gãy hết răng đấy cháu ơi!',
            feedbackVi:
              'Câu nói vô nghĩa, không liên quan gì đến việc thanh toán tiền rau.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 4 — Tài xế Xanh SM × Ở trên xe (HSK 4 · Mở rộng VIP)
  // ===========================================================================
  {
    id: 'exp_xanh_sm_tren_xe_hsk4',
    titleVi: 'Trải nghiệm xe điện Xanh SM êm ái & thân thiện môi trường',
    titleZh: '乘坐Xanh SM电车聊环保与绿色出行',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 · Bài 17 & 18 (Xe điện Xanh SM & Công nghệ xanh)',
    targetVocab: [
      { hanzi: '电动车', pinyin: 'diàndòngchē', meaningVi: 'xe điện' },
      { hanzi: '环保', pinyin: 'huánbǎo', meaningVi: 'bảo vệ môi trường' },
      { hanzi: '噪音', pinyin: 'zàoyīn', meaningVi: 'tiếng ồn' },
      { hanzi: '尾气', pinyin: 'wěiqì', meaningVi: 'khí thải' },
      { hanzi: '充电', pinyin: 'chōngdiàn', meaningVi: 'sạc điện' },
      { hanzi: '体验', pinyin: 'tǐyàn', meaningVi: 'trải nghiệm' },
    ],
    npcId: 'tai_xe_xanh_sm',
    locationId: 'tren_xe',
    unlockExpCost: 0,
    rewardExp: 70,
    introVi:
      'Lần đầu trải nghiệm xe thuần điện Xanh SM cùng bác tài lịch thiệp. Hãy trò chuyện về cảm giác ngồi xe không tiếng ồn, công nghệ xanh và lối sống bảo vệ môi trường (HSK 4 Bài 17 & 18)!',
    turns: [
      {
        id: 'exp-xanhsm-t1',
        npcLineZh:
          '您好！欢迎乘坐Xanh SM纯电动车，车内空调温度还可以吗？第一次坐电动车感觉怎么样？',
        npcLinePinyin:
          'Nín hǎo! Huānyíng chéngzuò Xanh SM chúndiàndòngchē, chēnèi kōngtiáo wēndù hái kěyǐ ma? Dì-yī cì zuò diàndòngchē gǎnjué zěnmeyàng?',
        npcLineVi:
          'Xin chào quý khách! Chào mừng lên xe thuần điện Xanh SM, nhiệt độ điều hòa trong xe có ổn không ạ? Lần đầu đi xe điện cảm giác thế nào?',
        contextHintVi:
          'Xác nhận nhiệt độ vừa vặn và khen “电动车” (xe điện) chạy êm hầu như không có tiếng ồn (“噪音”), trải nghiệm (“体验”) rất thoải mái.',
        choices: [
          {
            id: 'exp-xanhsm-t1-c1',
            textZh:
              '温度刚刚好，谢谢师傅！这辆电动车开起来几乎没有噪音，也没有汽油味，乘坐体验特别舒服！',
            pinyin:
              'Wēndù gānggānghǎo, xièxie shīfu! Zhè liàng diàndòngchē kāi qǐlái jīhū méiyǒu zàoyīn, yě méiyǒu qìyóuwèi, chéngzuò tǐyàn tèbié shūfu!',
            meaningVi:
              'Nhiệt độ vừa khéo rồi, cảm ơn bác tài! Chiếc xe điện này chạy hầu như không có tiếng ồn, cũng không có mùi xăng, trải nghiệm ngồi xe thật sự rất thoải mái!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '谢谢您的夸奖！纯电动车起步平稳安静，特别适合在城市里通勤放松！',
            npcReplyPinyin:
              'Xièxie nín de kuājiǎng! Chúndiàndòngchē qǐbù píngwěn ānjìng, tèbié shìhé zài chéngshì lǐ tōngqín fàngsōng!',
            npcReplyVi:
              'Cảm ơn lời khen của bạn! Xe thuần điện khởi động êm ái và yên tĩnh, cực kỳ hợp để di chuyển thư giãn trong thành phố!',
            feedbackVi:
              'Nhận xét tinh tế và chuẩn mực! Dùng mượt mà các từ khóa “电动车、噪音、体验”.',
          },
          {
            id: 'exp-xanhsm-t1-c2',
            textZh: '车里太安静了，我反而觉得不舒服，快放最大声的噪音。',
            pinyin:
              'Chēlǐ tài ānjìng le, wǒ fǎn’ér juéde bù shūfu, kuài fàng zuì dàshēng de zàoyīn.',
            meaningVi:
              'Trong xe yên tĩnh quá khiến tôi thấy khó chịu, mau bật tiếng ồn to hết cỡ lên đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '呃，开最大声的噪音会影响驾驶专注和安全，我可以给您放点儿轻音乐哦。',
            npcReplyPinyin:
              'È, kāi zuì dàshēng de zàoyīn huì yǐngxiǎng jiàshǐ zhuānzhù hé ānquán, wǒ kěyǐ gěi nín fàng diǎnr qīngyīnyuè o.',
            npcReplyVi:
              'Ờ, bật tiếng ồn to hết cỡ sẽ ảnh hưởng tập trung lái xe và an toàn, tôi có thể bật chút nhạc nhẹ cho bạn nhé.',
            feedbackVi:
              'Đòi hỏi vô lý và gây mất an toàn khi lái xe.',
          },
          {
            id: 'exp-xanhsm-t1-c3',
            textZh: '电动车是用热水和面条驱动的吗？',
            pinyin: 'Diàndòngchē shì yòng rèshuǐ hé miàntiáo qūdòng de ma?',
            meaningVi: 'Xe điện chạy bằng nước nóng và mì sợi phải không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，电动车靠的是动力电池充电驱动，可不是吃面条跑起来的呀！',
            npcReplyPinyin:
              'Hāhā, diàndòngchē kào de shì dònglì diànchí chōngdiàn qūdòng, kě búshì chī miàntiáo pǎo qǐlái de ya!',
            npcReplyVi:
              'Haha, xe điện chạy bằng pin sạc điện chứ đâu phải ăn mì sợi mà chạy được!',
            feedbackVi:
              'Sai kiến thức thường thức về phương tiện xe điện.',
          },
        ],
      },
      {
        id: 'exp-xanhsm-t2',
        npcLineZh:
          '很多人晕车，坐电车就不容易难受。而且电车零尾气排放，对改善城市空气、保护环境特别有帮助。',
        npcLinePinyin:
          'Hěnduō rén yūnchē, zuò diànchē jiù bù róngyì nánshòu. Érqiě diànchē líng wěiqì páifàng, duì gǎishàn chéngshì kōngqì, bǎohù huánjìng tèbié yǒu bāngzhù.',
        npcLineVi:
          'Nhiều người hay say xe, đi xe điện lại đỡ khó chịu hẳn. Hơn nữa xe điện không phát thải khí thải, giúp cải thiện không khí thành phố và bảo vệ môi trường rất tốt.',
        contextHintVi:
          'Dùng “不仅……更重要的是……” gắn công nghệ với “绿色环保” (bảo vệ môi trường xanh) và khẳng định sẽ ưu tiên chọn xe điện.',
        choices: [
          {
            id: 'exp-xanhsm-t2-c1',
            textZh:
              '确实如此！现在科技不仅让出行更便利，更重要的是推动了绿色环保，我以后出门也会优先选择电动车。',
            pinyin:
              'Quèshí rúcǐ! Xiànzài kējì bùjǐn ràng chūxíng gèng biànlì, gèng zhòngyào de shì tuīdòngle lǜsè huánbǎo, wǒ yǐhòu chūmén yě huì yōuxiān xuǎnzé diàndòngchē.',
            meaningVi:
              'Quả thực đúng như vậy! Công nghệ ngày nay không chỉ giúp đi lại tiện lợi hơn mà quan trọng hơn là thúc đẩy lối sống xanh bảo vệ môi trường, sau này ra ngoài cháu cũng sẽ ưu tiên chọn xe điện.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '说得太棒了！每个人都为环保出一份力，我们的城市天就会更蓝、空气更清新！',
            npcReplyPinyin:
              'Shuō de tài bàng le! Měi gè rén dōu wèi huánbǎo chū yí fèn lì, wǒmen de chéngshì tiān jiù huì gèng lán, kōngqì gèng qīngxīn!',
            npcReplyVi:
              'Nói hay quá! Mỗi người góp một phần sức cho môi trường thì bầu trời thành phố sẽ xanh hơn, không khí trong lành hơn!',
            feedbackVi:
              'Cực kỳ xuất sắc! Kết nối chặt chẽ tinh thần HSK 4 Bài 18 (“科技”) với từ khóa “环保、电动车”.',
          },
          {
            id: 'exp-xanhsm-t2-c2',
            textZh: '保护环境跟我没关系，空气好不好我不在乎。',
            pinyin: 'Bǎohù huánjìng gēn wǒ méi guānxi, kōngqì hǎo bu hǎo wǒ bú zàihu.',
            meaningVi:
              'Bảo vệ môi trường chẳng liên quan gì đến tôi, không khí tốt hay xấu tôi không quan tâm.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '空气可是咱们大家每天都在呼吸的呀，保护环境人人有责嘛！',
            npcReplyPinyin:
              'Kōngqì kěshì zánmen dàjiā měitiān dōu zài hūxī de ya, bǎohù huánjìng rénrén yǒuzé ma!',
            npcReplyVi:
              'Không khí là thứ tất cả chúng ta hít thở mỗi ngày mà, bảo vệ môi trường là trách nhiệm của mọi người chứ!',
            feedbackVi:
              'Thái độ thờ ơ, thiếu ý thức cộng đồng và trái ngược chủ đề giao thông xanh.',
          },
          {
            id: 'exp-xanhsm-t2-c3',
            textZh: '尾气可以让公园里的花开得更快。',
            pinyin: 'Wěiqì kěyǐ ràng gōngyuán lǐ de huā kāi de gèng kuài.',
            meaningVi: 'Khí thải có thể làm hoa trong công viên nở nhanh hơn.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '汽车尾气会污染空气，对花草树木可没好处呀！',
            npcReplyPinyin:
              'Qìchē wěiqì huì wūrǎn kōngqì, duì huācǎo shùmù kě méi hǎochu ya!',
            npcReplyVi:
              'Khí thải ô tô làm ô nhiễm không khí, có lợi gì cho hoa cỏ cây cối đâu bạn!',
            feedbackVi:
              'Sai kiến thức khoa học cơ bản về tác hại của khí thải (“尾气”).',
          },
        ],
      },
      {
        id: 'exp-xanhsm-t3',
        npcLineZh:
          '感谢您的支持！前面就是目的地了，车门请从右侧慢慢打开，注意后方来车哦！',
        npcLinePinyin:
          'Gǎnxiè nín de zhīchí! Qiánmiàn jiùshì mùdìdì le, chēmén qǐng cóng yòucè mànmàn dǎkāi, zhùyì hòufāng láichē o!',
        npcLineVi:
          'Cảm ơn sự ủng hộ của bạn! Phía trước là điểm đến rồi, mời mở cửa nhẹ nhàng phía bên phải và chú ý xe đi tới từ phía sau nhé!',
        contextHintVi:
          'Cảm ơn lời nhắc nhở chu đáo và gửi lời chúc thật dí dỏm, đúng đặc thù nghề lái xe điện (chạy xe suôn sẻ, sạc điện “充电” không cần xếp hàng!).',
        choices: [
          {
            id: 'exp-xanhsm-t3-c1',
            textZh:
              '好的，谢谢师傅的贴心提醒和专业服务！祝您今天出车顺利、充电不用排队！',
            pinyin:
              'Hǎo de, xièxie shīfu de tiēxīn tíxǐng hé zhuānyè fúwù! Zhù nín jīntiān chūchē shùnlì, chōngdiàn búyòng páiduì!',
            meaningVi:
              'Vâng ạ, cảm ơn lời nhắc chu đáo và dịch vụ chuyên nghiệp của bác tài! Chúc bác hôm nay chạy xe thuận lợi, sạc điện không phải xếp hàng nhé!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哈哈，“充电不用排队”这祝福说到我们电车司机心坎里啦！祝您生活愉快！',
            npcReplyPinyin:
              'Hāhā, “chōngdiàn búyòng páiduì” zhè zhùfú shuōdào wǒmen diànchē sījī xīnkǎnr lǐ la! Zhù nín shēnghuó yúkuài!',
            npcReplyVi:
              'Haha, câu chúc “sạc điện không phải xếp hàng” gãi đúng chỗ ngứa của cánh tài xế xe điện tụi bác luôn! Chúc bạn ngày mới vui vẻ!',
            feedbackVi:
              'Câu chúc cực kỳ tinh tế và dí dỏm, đúng tâm lý tài xế xe điện cùng từ trọng tâm “充电”!',
          },
          {
            id: 'exp-xanhsm-t3-c2',
            textZh: '我想从哪边开门就从哪边开，别管我！',
            pinyin: 'Wǒ xiǎng cóng nǎbiān kāimén jiù cóng nǎbiān kāi, bié guǎn wǒ!',
            meaningVi:
              'Tôi thích mở cửa bên nào thì mở bên đó, đừng quản tôi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '左侧车道车速快，随便开门非常危险，提醒您也是为了您的安全着想！',
            npcReplyPinyin:
              'Zuǒcè chēdào chēsù kuài, suíbiàn kāimén fēicháng wēixiǎn, tíxǐng nín yě shì wèile nín de ānquán zhuóxiǎng!',
            npcReplyVi:
              'Làn bên trái xe chạy rất nhanh, mở cửa bừa cực kỳ nguy hiểm, nhắc bạn cũng là vì sự an toàn của bạn thôi!',
            feedbackVi:
              'Thiếu hợp tác và coi thường an toàn giao thông.',
          },
          {
            id: 'exp-xanhsm-t3-c3',
            textZh: '我要把车门拆下来带回家留念。',
            pinyin: 'Wǒ yào bǎ chēmén chāi xialái dài huíjiā liúniàn.',
            meaningVi: 'Tôi định tháo cửa ô tô mang về nhà làm kỷ niệm.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '把车门拆走那我下一单怎么拉客人呀，别开玩笑啦！',
            npcReplyPinyin:
              'Bǎ chēmén chāizǒu nà wǒ xià yì dān zěnme lā kèrén ya, bié kāi wánxiào la!',
            npcReplyVi:
              'Tháo cửa xe mang đi thì cuốc sau bác chở khách kiểu gì đây, đừng đùa nữa!',
            feedbackVi:
              'Câu nói vô nghĩa, không phù hợp khi kết thúc chuyến xe.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 5 — Cô bán sách × Ở trường (HSK 4 · Mở rộng VIP — MỨC KHÓ)
  // ===========================================================================
  {
    id: 'exp_co_ban_sach_o_truong_hsk4',
    titleVi: 'Nhờ cô bán sách tư vấn sách luyện HSK 4 & sách mở rộng',
    titleZh: '在学校旁书店请阿姨推荐HSK4好书',
    level: 'HSK4',
    difficulty: 'hard',
    lessonRef: 'HSK 4 · Bài 11 & 20 (Chọn sách HSK 4 & Văn hóa đọc)',
    targetVocab: [
      { hanzi: '备考', pinyin: 'bèikǎo', meaningVi: 'ôn thi' },
      { hanzi: '原版', pinyin: 'yuánbǎn', meaningVi: 'bản gốc' },
      { hanzi: '阅读习惯', pinyin: 'yuèdú xíguàn', meaningVi: 'thói quen đọc' },
      { hanzi: '启发', pinyin: 'qǐfā', meaningVi: 'gợi mở / truyền cảm hứng' },
      { hanzi: '纸质书', pinyin: 'zhǐzhìshū', meaningVi: 'sách giấy' },
      { hanzi: '推荐', pinyin: 'tuījiàn', meaningVi: 'giới thiệu' },
    ],
    npcId: 'co_ban_sach',
    locationId: 'o_truong',
    unlockExpCost: 0,
    rewardExp: 90,
    introVi:
      'Ghé hiệu sách cạnh trường sau khi hoàn thành giáo trình HSK 4, bạn trò chuyện chuyên sâu với cô chủ hiệu sách về việc chọn sách nguyên bản tiếng Trung và giá trị của sách giấy (HSK 4 Bài 11 & 20).',
    turns: [
      {
        id: 'exp-sach-t1',
        npcLineZh:
          '同学欢迎光临！看你在汉语教材区挑了挺久，你是在准备HSK四级备考，还是想找课外阅读的中文书？',
        npcLinePinyin:
          'Tóngxué huānyíng guānglín! Kàn nǐ zài Hànyǔ jiàocáiqū tiāole tǐng jiǔ, nǐ shì zài zhǔnbèi HSK sìjí bèikǎo, háishi xiǎng zhǎo kèwài yuèdú de Zhōngwénshū?',
        npcLineVi:
          'Chào mừng bạn học ghé thăm! Thấy bạn đứng chọn khá lâu ở khu giáo trình Hán ngữ, bạn đang ôn thi HSK 4 hay muốn tìm sách tiếng Trung đọc mở rộng ngoài giờ?',
        contextHintVi:
          'Nêu rõ mục tiêu: ngoài bộ đề ôn thi (“备考”), muốn nhờ cô giới thiệu (“推荐”) sách truyện nguyên bản (“原版”) đời sống để rèn thói quen đọc (“阅读习惯”).',
        choices: [
          {
            id: 'exp-sach-t1-c1',
            textZh:
              '阿姨您好！我刚学完HSK四级教材，除了备考真题，还想请您推荐一两本贴近日常生活的中文原版故事书，帮我培养阅读习惯。',
            pinyin:
              'Āyí nínhǎo! Wǒ gāng xuéwán HSK sìjí jiàocái, chúle bèikǎo zhēntí, hái xiǎng qǐng nín tuījiàn yìliǎng běn tiējìn rìcháng shēnghuó de Zhōngwén yuánbǎn gùshishū, bāng wǒ péiyǎng yuèdú xíguàn.',
            meaningVi:
              'Cháu chào cô ạ! Cháu vừa học xong giáo trình HSK 4, ngoài bộ đề thi thật để ôn thi, cháu còn muốn nhờ cô giới thiệu một hai cuốn truyện nguyên bản tiếng Trung gần gũi đời sống để giúp rèn thói quen đọc ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哇，既重视应试又重视课外积累，这样学中文进步一定飞快！跟我来这边书架看看！',
            npcReplyPinyin:
              'Wa, jì zhòngshì yìngshì yòu zhòngshì kèwài jīlěi, zhèyàng xué Zhōngwén jìnbù yídìng fēikuài! Gēn wǒ lái zhèbiān shūjià kànkan!',
            npcReplyVi:
              'Oa, vừa chú trọng luyện thi vừa chú trọng tích lũy ngoại khóa, học tiếng Trung kiểu này chắc chắn tiến bộ vù vù! Đi theo cô sang kệ sách bên này xem nào!',
            feedbackVi:
              'Diễn đạt mạch lạc, mục tiêu học tập rõ ràng và vận dụng trọn vẹn 4 từ khóa “备考、推荐、原版、阅读习惯”!',
          },
          {
            id: 'exp-sach-t1-c2',
            textZh: '我就随便看看，你别一直在旁边推销，很烦。',
            pinyin: 'Wǒ jiù suíbiàn kànkan, nǐ bié yìzhí zài pángbiān tuīxiāo, hěn fán.',
            meaningVi:
              'Tôi chỉ xem qua thôi, cô đừng cứ đứng bên cạnh chào hàng mãi, phiền lắm.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '不好意思打扰了，那您慢慢看，有需要再叫我吧。',
            npcReplyPinyin:
              'Bù hǎoyìsi dǎrǎo le, nà nín mànmàn kàn, yǒu xūyào zài jiào wǒ ba.',
            npcReplyVi:
              'Xin lỗi đã làm phiền, vậy bạn cứ xem tự nhiên, cần gì thì gọi tôi nhé.',
            feedbackVi:
              'Thô lỗ với lời chào hỏi tư vấn nhiệt tình của cô chủ hiệu sách.',
          },
          {
            id: 'exp-sach-t1-c3',
            textZh: '我想买一本能教我如何一秒钟变成百万富翁的菜谱。',
            pinyin:
              'Wǒ xiǎng mǎi yì běn néng jiāo wǒ rúhé yì miǎozhōng biànchéng bǎiwàn fùwēng de càipǔ.',
            meaningVi:
              'Cháu muốn mua một quyển công thức nấu ăn dạy cách thành triệu phú trong một giây.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，世上要真有这种菜谱，书店早就被抢空啦！咱们还是挑正经中文书吧！',
            npcReplyPinyin:
              'Hāhā, shìshàng yào zhēn yǒu zhèzhǒng càipǔ, shūdiàn zǎojiù bèi qiǎngkōng la! Zánmen háishi tiāo zhèngjīng Zhōngwénshū ba!',
            npcReplyVi:
              'Haha, trên đời mà có sách nấu ăn kiểu đó thật thì hiệu sách bán sạch từ lâu rồi! Mình chọn sách tiếng Trung nghiêm túc nhé!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi mục đích tìm sách học HSK 4.',
          },
        ],
      },
      {
        id: 'exp-sach-t2',
        npcLineZh:
          '你的学习思路非常棒！现在很多人只看电子书，为什么你还是喜欢来书店挑纸质书呢？',
        npcLinePinyin:
          'Nǐ de xuéxí sīlù fēicháng bàng! Xiànzài hěnduō rén zhǐ kàn diànzǐshū, wèishénme nǐ háishi xǐhuan lái shūdiàn tiāo zhǐzhìshū ne?',
        npcLineVi:
          'Tư duy học tập của cháu rất tuyệt! Giờ nhiều người chỉ đọc sách điện tử, vì sao cháu vẫn thích ra hiệu sách chọn sách giấy thế?',
        contextHintVi:
          'Phân tích khách quan (công nhận sách điện tử tiện lợi) nhưng nêu bật lợi thế của “纸质书” (sách giấy): tiện ghi chú, tập trung sâu và mang lại nhiều “启发” (gợi mở).',
        choices: [
          {
            id: 'exp-sach-t2-c1',
            textZh:
              '电子书虽然便携，但读纸质书时可以随手做笔记、划重点，不容易被手机消息打扰，思考也更有深度和启发。',
            pinyin:
              'Diànzǐshū suīrán biànxié, dàn dú zhǐzhìshū shí kěyǐ suíshǒu zuò bǐjì, huà zhòngdiǎn, bù róngyì bèi shǒujī xiāoxi dǎrǎo, sīkǎo yě gèng yǒu shēndù hé qǐfā.',
            meaningVi:
              'Sách điện tử tuy tiện mang theo, nhưng đọc sách giấy có thể tiện tay ghi chú, gạch chân trọng điểm, không dễ bị tin nhắn điện thoại làm phiền, suy nghĩ cũng sâu sắc và nhiều gợi mở hơn.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '你说到我心坎里了！纸张翻页的踏实感和沉下心来的深度阅读，确实是屏幕很难替代的！',
            npcReplyPinyin:
              'Nǐ shuōdào wǒ xīnkǎnr lǐ le! Zhǐzhāng fānyè de tāshigǎn hé chénxiaxīn lái de shēndù yuèdú, quèshí shì píngmù hěn nán tìdài de!',
            npcReplyVi:
              'Cháu nói trúng tim đen của cô luôn! Cảm giác lật từng trang giấy và lắng tâm đọc sâu quả thực màn hình khó mà thay thế được!',
            feedbackVi:
              'Phân tích sâu sắc và cực kỳ thuyết phục! Dùng chuẩn cặp “虽然……但……” cùng “纸质书、启发”.',
          },
          {
            id: 'exp-sach-t2-c2',
            textZh: '因为看电子书的人都没文化，只有看纸质书才高级。',
            pinyin:
              'Yīnwèi kàn diànzǐshū de rén dōu méi wénhuà, zhǐyǒu kàn zhǐzhìshū cái gāojí.',
            meaningVi:
              'Vì người đọc sách điện tử đều vô văn hóa, chỉ đọc sách giấy mới cao cấp.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '阅读贵在内容和收获，电子书和纸质书各有优势，可不能这么贬低别人呀。',
            npcReplyPinyin:
              'Yuèdú guì zài nèiróng hé shōuhuò, diànzǐshū hé zhǐzhìshū gè yǒu yōushì, kě bù néng zhème biǎndī biérén ya.',
            npcReplyVi:
              'Đọc sách quý ở nội dung và giá trị gặt hái, sách điện tử hay sách giấy đều có ưu điểm riêng, không nên hạ thấp người khác thế cháu ạ.',
            feedbackVi:
              'Quan điểm phiến diện, cực đoan và thiếu tôn trọng thói quen đọc của người khác.',
          },
          {
            id: 'exp-sach-t2-c3',
            textZh: '纸质书在冬天可以用来当被子盖。',
            pinyin: 'Zhǐzhìshū zài dōngtiān kěyǐ yònglái dāng bèizi gài.',
            meaningVi: 'Sách giấy mùa đông có thể dùng làm chăn để đắp ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '拿书当被子盖那得多冷呀？书是用来滋养精神的，不是用来御寒的！',
            npcReplyPinyin:
              'Ná shū dāng bèizi gài nà děi duō lěng ya? Shū shì yònglái zīyǎng jīngshén de, búshì yònglái yùhán de!',
            npcReplyVi:
              'Lấy sách đắp làm chăn thì lạnh cóng mất! Sách để nuôi dưỡng tinh thần chứ đâu phải để chống rét!',
            feedbackVi:
              'Câu nói lạc quẻ, không nêu được giá trị thực sự của sách giấy.',
          },
        ],
      },
      {
        id: 'exp-sach-t3',
        npcLineZh:
          '说得真透彻！这本《当代中国生活故事》难度正好适合HSK四级，今天书店对学生还有八五折优惠，要一起带走吗？',
        npcLinePinyin:
          'Shuō de zhēn tòuchè! Zhè běn 《Dāngdài Zhōngguó Shēnghuó Gùshi》 nándù zhènghǎo shìhé HSK sìjí, jīntiān shūdiàn duì xuésheng hái yǒu bāwǔzhé yōuhuì, yào yìqǐ dàizǒu ma?',
        npcLineVi:
          'Nói sâu sắc thật! Cuốn “Chuyện đời sống Trung Quốc đương đại” này độ khó vừa khít HSK 4, hôm nay hiệu sách còn giảm 15% (đánh 8,5 chiết) cho sinh viên, cháu lấy cùng luôn không?',
        contextHintVi:
          'Xác nhận lượng từ mới vừa sức sau khi lật thử vài trang, đồng ý mua kèm bộ đề mô phỏng và cảm ơn sự tư vấn chuyên nghiệp của cô.',
        choices: [
          {
            id: 'exp-sach-t3-c1',
            textZh:
              '太合适了！我翻了几页生词量刚刚好，就买这本和一套模拟题吧，非常感谢阿姨的专业推荐！',
            pinyin:
              'Tài héshì le! Wǒ fānle jǐ yè shēngcíliàng gānggānghǎo, jiù mǎi zhè běn hé yí tào mónǐtí ba, fēicháng gǎnxiè āyí de zhuānyè tuījiàn!',
            meaningVi:
              'Hợp quá ạ! Cháu lật thử mấy trang thấy lượng từ mới vừa khéo, vậy cháu lấy cuốn này cùng một bộ đề thi thử nhé, cảm ơn cô nhiều vì lời giới thiệu chuyên nghiệp ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '真有眼光！阿姨再送你两枚精致书签，预祝你HSK四级高分通过，读完再来聊书！',
            npcReplyPinyin:
              'Zhēn yǒu yǎnguāng! Āyí zài sòng nǐ liǎng méi jīngzhì shūqiān, yùzhù nǐ HSK sìjí gāofēn tōngguò, dúwán zài lái liáoshū!',
            npcReplyVi:
              'Tinh mắt lắm! Cô tặng thêm hai chiếc kẹp sách xinh xắn, chúc cháu thi đậu HSK 4 điểm cao, đọc xong nhớ quay lại bàn sách tiếp nhé!',
            feedbackVi:
              'Chuẩn tinh thần chọn sách vừa sức và giao tiếp cực kỳ lịch thiệp! Hoàn thành xuất sắc kịch bản Khó VIP.',
          },
          {
            id: 'exp-sach-t3-c2',
            textZh: '八五折太抠门了，免费送我我才要。',
            pinyin: 'Bāwǔzhé tài kōumén le, miǎnfèi sòng wǒ wǒ cái yào.',
            meaningVi: 'Giảm 15% keo kiệt quá, tặng miễn phí tôi mới lấy.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '正版书本来利润就很薄，学生八五折已经是书店最大诚意了。',
            npcReplyPinyin:
              'Zhèngbǎnshū běnlái lìrùn jiù hěn báo, xuésheng bāwǔzhé yǐjīng shì shūdiàn zuì dà chéngyì le.',
            npcReplyVi:
              'Sách bản quyền vốn lãi rất mỏng, giảm 15% cho sinh viên đã là ưu đãi lớn nhất của hiệu sách rồi bạn ạ.',
            feedbackVi:
              'Đòi hỏi vô lý và kém lịch sự với ưu đãi của hiệu sách.',
          },
          {
            id: 'exp-sach-t3-c3',
            textZh: '书里的汉字太多了，有没有一个字都没有的中文书？',
            pinyin:
              'Shūlǐ de Hànzì tài duō le, yǒu méiyǒu yígè zì dōu méiyǒu de Zhōngwénshū?',
            meaningVi:
              'Trong sách nhiều chữ Hán quá, có cuốn sách tiếng Trung nào không có lấy một chữ không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '一个字都没有那叫空白笔记本，不叫中文书呀，哈哈！',
            npcReplyPinyin:
              'Yígè zì dōu méiyǒu nà jiào kòngbái bǐjìběn, bú jiào Zhōngwénshū ya, hāhā!',
            npcReplyVi:
              'Không có chữ nào thì gọi là sổ trắng chứ sao gọi là sách tiếng Trung được, haha!',
            feedbackVi:
              'Câu hỏi vô nghĩa, trái ngược mục đích mua sách luyện đọc tiếng Trung.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 6 — Chú bán xe ô tô × Ở nhà (HSK 4 · Mở rộng VIP — MỨC KHÓ)
  // ===========================================================================
  {
    id: 'exp_chu_ban_o_to_o_nha_hsk4',
    titleVi: 'Thảo luận cùng chú bán xe ô tô về chọn xe phù hợp ngân sách',
    titleZh: '和卖车叔叔探讨选车与理性消费',
    level: 'HSK4',
    difficulty: 'hard',
    lessonRef: 'HSK 4 · Bài 14 & 18 (Tư vấn mua xe theo triết lý 合适才买)',
    targetVocab: [
      { hanzi: '预算', pinyin: 'yùsuàn', meaningVi: 'ngân sách' },
      { hanzi: '性价比', pinyin: 'xìngjiàbǐ', meaningVi: 'hiệu năng / giá thành' },
      { hanzi: '保养', pinyin: 'bǎoyǎng', meaningVi: 'bảo dưỡng' },
      { hanzi: '性能', pinyin: 'xìngnéng', meaningVi: 'tính năng / hiệu suất' },
      { hanzi: '试驾', pinyin: 'shìjià', meaningVi: 'lái thử' },
      { hanzi: '理性', pinyin: 'lǐxìng', meaningVi: 'lý trí' },
    ],
    npcId: 'chu_ban_o_to',
    locationId: 'o_nha',
    unlockExpCost: 0,
    rewardExp: 95,
    introVi:
      'Gia đình bạn đang cân nhắc mua xe ô tô gia đình. Qua giới thiệu của anh trai, chú tư vấn bán xe ghé nhà trao đổi các dòng xe phù hợp ngân sách. Hãy thể hiện bản lĩnh đàm phán và tư duy “合适才买” (HSK 4 Bài 14 & 18)!',
    turns: [
      {
        id: 'exp-oto-t1',
        npcLineZh:
          '小原你好！听你哥哥介绍说你们家最近在考虑买一辆家用车，你更看重外观气派的豪华款，还是实用省油的车型？',
        npcLinePinyin:
          'Xiǎo Yuán nǐ hǎo! Tīng nǐ gēge jièshào shuō nǐmen jiā zuìjìn zài kǎolǜ mǎi yí liàng jiāyòngchē, nǐ gèng kànzhòng wàiguān qìpài de háohuákuǎn, háishi shíyòng shěngyóu de chēxíng?',
        npcLineVi:
          'Chào Nguyên! Nghe anh trai cháu giới thiệu nhà mình gần đây đang cân nhắc mua một chiếc xe gia đình, cháu coi trọng mẫu xe sang vẻ ngoài oách hay dòng xe thực dụng tiết kiệm hơn?',
        contextHintVi:
          'Nêu rõ triết lý Bài 14 “合适才买” dựa trên nhu cầu thực tế (đi làm nội đô + chở cả nhà cuối tuần), ưu tiên an toàn, không gian và “性价比” (hiệu năng trên giá thành).',
        choices: [
          {
            id: 'exp-oto-t1-c1',
            textZh:
              '叔叔您好！我们家买车讲究“合适才买”，平时主要在市区通勤和周末全家出游，所以更看重安全性、空间和性价比。',
            pinyin:
              'Shūshu nínhǎo! Wǒmen jiā mǎichē jiǎngjiu “héshì cái mǎi”, píngshí zhǔyào zài shìqū tōngqín hé zhōumò quánjiā chūyóu, suǒyǐ gèng kànzhòng ānquánxìng, kōngjiān hé xìngjiàbǐ.',
            meaningVi:
              'Cháu chào chú ạ! Nhà cháu mua xe coi trọng nguyên tắc “phù hợp mới mua”, ngày thường chủ yếu đi làm trong thành phố và cuối tuần cả nhà đi chơi, nên ưu tiên độ an toàn, không gian và tỷ lệ hiệu năng trên giá thành ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '思路太清晰了！家用车就得看安全、空间和性价比，不盲目攀比面子，特别务实！',
            npcReplyPinyin:
              'Sīlù tài qīngxī le! Jiāyòngchē jiù děi kàn ānquán, kōngjiān hé xìngjiàbǐ, bù mángmù pānbǐ miànzi, tèbié wùshí!',
            npcReplyVi:
              'Tư duy sắc sảo quá! Xe gia đình đúng là phải xét an toàn, không gian và hiệu năng/giá thành, không chạy theo hình thức, rất thực tế!',
            feedbackVi:
              'Chín chắn và đúng trọng tâm! Kết hợp xuất sắc Bài 14 “合适才买” cùng từ khóa “性价比”.',
          },
          {
            id: 'exp-oto-t1-c2',
            textZh: '反正最贵的那辆一定最好，其他的都是垃圾，别给我介绍。',
            pinyin:
              'Fǎnzhèng zuì guì de nà liàng yídìng zuì hǎo, qítā de dōu shì lājī, bié gěi wǒ jièshào.',
            meaningVi:
              'Đằng nào chiếc đắt nhất chắc chắn tốt nhất, mấy chiếc khác đều là đồ bỏ, đừng giới thiệu với tôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '买车可不是越贵就越适合家庭日常使用，说话也别这么武断嘛。',
            npcReplyPinyin:
              'Mǎichē kě búshì yuè guì jiù yuè shìhé jiātíng rìcháng shǐyòng, shuōhuà yě bié zhème wǔduàn ma.',
            npcReplyVi:
              'Mua xe đâu phải cứ đắt nhất là hợp nhất với nhu cầu gia đình đâu, đừng nhận xét cực đoan thế cháu ạ.',
            feedbackVi:
              'Thiếu lý trí khi mua sắm và thái độ kém lịch sự với người tư vấn.',
          },
          {
            id: 'exp-oto-t1-c3',
            textZh: '我买汽车主要是为了放在客厅里当电视柜。',
            pinyin:
              'Wǒ mǎi qìchē zhǔyào shì wèile fàng zài kètīng lǐ dāng diànshìguì.',
            meaningVi:
              'Cháu mua ô tô chủ yếu để đặt trong phòng khách làm kệ tivi ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '把汽车开进客厅当电视柜？那客厅大门也塞不进去呀，哈哈！',
            npcReplyPinyin:
              'Bǎ qìchē kāijìn kètīng dāng diànshìguì? Nà kètīng dàmén yě sāi bu jìnqù ya, hāhā!',
            npcReplyVi:
              'Đưa ô tô vào phòng khách làm kệ tivi á? Cửa phòng khách làm sao chui lọt được, haha!',
            feedbackVi:
              'Câu nói vô nghĩa, không trả lời đúng nhu cầu chọn xe.',
          },
        ],
      },
      {
        id: 'exp-oto-t2',
        npcLineZh:
          '非常有眼光！目前符合你们预算的有两款热门车：一款传统燃油车，一款智能新能源电车。你在两者之间最关心哪些细节？',
        npcLinePinyin:
          'Fēicháng yǒu yǎnguāng! Mùqián fúhé nǐmen yùsuàn de yǒu liǎng kuǎn rèménchē: yì kuǎn chuántǒng rányóuchē, yì kuǎn zhìnéng xīnnéngyuán diànchē. Nǐ zài liǎngzhě zhījiān zuì guānxīn nǎxiē xìjié?',
        npcLineVi:
          'Rất có mắt nhìn! Hiện tại trong ngân sách nhà cháu có hai mẫu rất hot: một xe xăng truyền thống và một xe điện năng lượng mới thông minh. Giữa hai dòng này cháu quan tâm chi tiết nào nhất?',
        contextHintVi:
          'Hỏi chuyên nghiệp như người mua sành sỏi: ngoài “性能” (tính năng lái), cần cân nhắc chi phí “保养” (bảo dưỡng) lâu dài, bảo hành pin và độ tiện lợi khi sạc rồi mới quyết định.',
        choices: [
          {
            id: 'exp-oto-t2-c1',
            textZh:
              '我除了关注驾驶性能，还特别想了解长期的保养成本、电池质保政策以及充电便利度，综合比较后再做决定。',
            pinyin:
              'Wǒ chúle guānzhù jiàshǐ xìngnéng, hái tèbié xiǎng liǎojiě chángqī de bǎoyǎng chéngběn, diànchí zhìbǎo zhèngcè yǐjí chōngdiàn biànlìdù, zōnghé bǐjiào hòu zài zuò juédìng.',
            meaningVi:
              'Ngoài tính năng vận hành, cháu còn đặc biệt muốn tìm hiểu chi phí bảo dưỡng lâu dài, chính sách bảo hành pin cũng như độ tiện lợi khi sạc, so sánh tổng thể rồi mới đưa ra quyết định ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '问得太专业了！这三个问题正是决定后续用车省不省心的核心，我把详细对比表整理好发给你！',
            npcReplyPinyin:
              'Wèn de tài zhuānyè le! Zhè sān gè wèntí zhèngshì juédìng hòuxù yòngchē shěng bu shěngxīn de héxīn, wǒ bǎ xiángxì duìbǐbiǎo zhěnglǐhǎo fā gěi nǐ!',
            npcReplyVi:
              'Hỏi quá chuyên nghiệp luôn! Ba điểm này chính là cốt lõi quyết định dùng xe về sau có nhàn hay không, chú sẽ tổng hợp bảng so sánh chi tiết gửi cháu!',
            feedbackVi:
              'Bản lĩnh và cực kỳ chuyên nghiệp! Sử dụng chuẩn các từ nâng cao “性能、保养” và tư duy so sánh tổng thể.',
          },
          {
            id: 'exp-oto-t2-c2',
            textZh: '细节太复杂了我懒得听，你随便帮我选一辆交钱吧。',
            pinyin:
              'Xìjié tài fùzá le wǒ lǎnde tīng, nǐ suíbiàn bāng wǒ xuǎn yí liàng jiāoqián ba.',
            meaningVi:
              'Chi tiết rắc rối quá cháu lười nghe, chú cứ chọn bừa một chiếc để nộp tiền đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '买车可是一笔大开销，怎么能随便选呢？还是得了解清楚才放心呀！',
            npcReplyPinyin:
              'Mǎichē kěshì yì bǐ dà kāixiāo, zěnme néng suíbiàn xuǎn ne? Háishi děi liǎojiě qīngchu cái fàngxīn ya!',
            npcReplyVi:
              'Mua ô tô là khoản chi lớn mà sao chọn bừa được? Vẫn phải tìm hiểu kỹ mới yên tâm chứ cháu!',
            feedbackVi:
              'Quá cẩu thả khi quyết định một khoản mua sắm giá trị lớn.',
          },
          {
            id: 'exp-oto-t2-c3',
            textZh: '我最关心的是这辆车能不能在水底下游十公里。',
            pinyin:
              'Wǒ zuì guānxīn de shì zhè liàng chē néng bu néng zài shuǐdǐxià yóu shí gōnglǐ.',
            meaningVi:
              'Cháu quan tâm nhất là chiếc xe này có lặn bơi dưới đáy nước mười cây số được không.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '水底下游十公里那得买潜艇呀，家用汽车只能在陆地上跑哦！',
            npcReplyPinyin:
              'Shuǐdǐxià yóu shí gōnglǐ nà děi mǎi qiántǐng ya, jiāyòng qìchē zhǐ néng zài lùdì shàng pǎo o!',
            npcReplyVi:
              'Bơi dưới nước 10 km thì phải mua tàu ngầm chứ xe gia đình chỉ chạy trên cạn thôi cháu ơi!',
            feedbackVi:
              'Câu hỏi phi thực tế, lạc đề khỏi việc so sánh xe xăng và xe điện.',
          },
        ],
      },
      {
        id: 'exp-oto-t3',
        npcLineZh:
          '思路太清晰了，完全是理性消费者！周末我可以安排你们全家来展厅免费试驾两款车，亲自感受一下再决定，你看怎么样？',
        npcLinePinyin:
          'Sīlù tài qīngxī le, wánquán shì lǐxìng xiāofèizhě! Zhōumò wǒ kěyǐ ānpái nǐmen quánjiā lái zhǎntīng miǎnfèi shìjià liǎng kuǎn chē, qīnzì gǎnshòu yíxià zài juédìng, nǐ kàn zěnmeyàng?',
        npcLineVi:
          'Tư duy rõ ràng quá, đúng chuẩn người tiêu dùng lý trí! Cuối tuần chú có thể sắp xếp cả nhà cháu qua showroom lái thử miễn phí cả hai mẫu xe, tự trải nghiệm rồi hãy quyết định, cháu thấy thế nào?',
        contextHintVi:
          'Khen sự sắp xếp chu đáo, khẳng định chỉ xem thông số chưa đủ mà phải trực tiếp “试驾” (lái thử) mới biết chiếc nào phù hợp nhất, và hẹn cuối tuần có mặt đúng giờ.',
        choices: [
          {
            id: 'exp-oto-t3-c1',
            textZh:
              '这个安排太周到了！光看参数确实不够，亲自试驾体验过才能知道哪款最合适。谢谢叔叔，周末我们一定准时过去！',
            pinyin:
              'Zhège ānpái tài zhōudào le! Guāng kàn cānshù quèshí búgòu, qīnzì shìjià tǐyànguò cái néng zhīdào nǎ kuǎn zuì héshì. Xièxie shūshu, zhōumò wǒmen yídìng zhǔnshí guòqù!',
            meaningVi:
              'Sắp xếp này chu đáo quá ạ! Chỉ xem thông số quả thực chưa đủ, trực tiếp lái thử trải nghiệm mới biết mẫu nào phù hợp nhất. Cháu cảm ơn chú, cuối tuần nhà cháu nhất định qua đúng giờ ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '太棒了！那我提前帮你们把两台试驾车都充好电、加满油，周末展厅不见不散！',
            npcReplyPinyin:
              'Tài bàng le! Nà wǒ tíqián bāng nǐmen bǎ liǎng tái shìjiàchē dōu chōnghǎodiàn, jiāmǎnyóu, zhōumò zhǎntīng bújiàn-búsàn!',
            npcReplyVi:
              'Tuyệt vời! Vậy chú sẽ sạc đầy pin và đổ đầy xăng sẵn cho cả hai xe lái thử, cuối tuần hẹn gặp cả nhà ở showroom nhé!',
            feedbackVi:
              'Đỉnh cao giao tiếp HSK 4 VIP! Dùng chuẩn “试驾、合适”, chốt lịch hẹn văn minh và trọn vẹn hành trình 14/14 nhân vật!',
          },
          {
            id: 'exp-oto-t3-c2',
            textZh: '试驾太麻烦了，你直接把两辆车开到我家门口送给我试用一年。',
            pinyin:
              'Shìjià tài máfan le, nǐ zhíjiē bǎ liǎng liàng chē kāidào wǒ jiā ménkǒu sònggěi wǒ shìyòng yì nián.',
            meaningVi:
              'Lái thử phiền lắm, chú cứ lái thẳng hai chiếc tới cửa nhà cháu tặng cháu dùng thử một năm đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '免费试用一年这可超出任何展厅的规定啦，小伙子别开这种玩笑！',
            npcReplyPinyin:
              'Miǎnfèi shìyòng yì nián zhè kě chāochū rènhé zhǎntīng de guīdìng la, xiǎohuǒzi bié kāi zhèzhǒng wánxiào!',
            npcReplyVi:
              'Dùng thử miễn phí cả năm thì vượt quá quy định của mọi showroom rồi, cháu trai đừng đùa kiểu thế!',
            feedbackVi:
              'Đòi hỏi vô lý, phá vỡ thiện chí của người tư vấn.',
          },
          {
            id: 'exp-oto-t3-c3',
            textZh: '周末我要去参加游泳比赛，所以把汽车也带进泳池试驾吧。',
            pinyin:
              'Zhōumò wǒ yào qù cānjiā yóuyǒng bǐsài, suǒyǐ bǎ qìchē yě dàijìn yǒngchí shìjià ba.',
            meaningVi:
              'Cuối tuần cháu đi thi bơi nên mang luôn ô tô xuống bể bơi lái thử nhé chú.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '把车开进泳池可就泡水报废啦！咱们还是在正常试驾道路上体验吧！',
            npcReplyPinyin:
              'Bǎ chē kāijìn yǒngchí kě jiù pàoshuǐ bàofèi la! Zánmen háishi zài zhèngcháng shìjià dàolù shàng tǐyàn ba!',
            npcReplyVi:
              'Lái xe xuống bể bơi là ngập nước hỏng luôn đấy! Mình cứ trải nghiệm trên đường lái thử bình thường thôi nhé!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi lịch hẹn lái thử tại showroom.',
          },
        ],
      },
    ],
  },
];
