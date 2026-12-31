import { RoleplayScenario } from '../../types/roleplayGame';

/**
 * Chặng 1/6 — 2 Complete Playable Demo Scenarios (1 HSK 3 + 1 HSK 4).
 * Designed as the canonical blueprint for Batches 2–6.
 */
export const DEMO_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'demo-hsk3-me-bep',
    titleVi: 'Phụ mẹ nấu bữa tối',
    titleZh: '帮妈妈做晚饭',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 1–4',
    targetVocab: [
      { hanzi: '把', pinyin: 'bǎ', meaningVi: 'đem, lấy (câu chữ 把)' },
      { hanzi: '新鲜', pinyin: 'xīnxiān', meaningVi: 'tươi, mới' },
      { hanzi: '帮忙', pinyin: 'bāngmáng', meaningVi: 'giúp đỡ' },
      { hanzi: '打算', pinyin: 'dǎsuàn', meaningVi: 'dự định' },
      { hanzi: '一边……一边……', pinyin: 'yìbiān... yìbiān...', meaningVi: 'vừa... vừa...' },
    ],
    npcId: 'me',
    locationId: 'o_bep',
    unlockExpCost: 0,
    rewardExp: 30,
    introVi:
      'Chiều muộn, mẹ đang chuẩn bị bữa tối trong bếp với nhiều rau cá tươi vừa mua ở chợ về. Hãy trò chuyện tự nhiên và phụ mẹ một tay nhé!',
    turns: [
      {
        id: 'me-bep-t1',
        npcLineZh: '你回来了！今天的菜都很新鲜，你打算晚饭吃点儿什么？',
        npcLinePinyin:
          'Nǐ huílai le! Jīntiān de cài dōu hěn xīnxiān, nǐ dǎsuàn wǎnfàn chī diǎnr shénme?',
        npcLineVi:
          'Con về rồi à! Rau hôm nay đều rất tươi, tối nay con định ăn món gì nào?',
        contextHintVi:
          'Dùng “打算” để nói món muốn ăn và chủ động đề nghị “帮忙” (giúp mẹ).',
        choices: [
          {
            id: 'me-bep-t1-c1',
            textZh: '妈，我打算吃清炒青菜和鱼，我来帮您的忙吧！',
            pinyin: 'Mā, wǒ dǎsuàn chī qīngchǎo qīngcài hé yú, wǒ lái bāng nín de máng ba!',
            meaningVi: 'Mẹ ơi, con định ăn rau xanh xào và cá, để con vào phụ mẹ một tay nhé!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '真懂事！那你先把桌上的青菜洗干净吧。',
            npcReplyPinyin: 'Zhēn dǒngshì! Nà nǐ xiān bǎ zhuō shàng de qīngcài xǐ gānjìng ba.',
            npcReplyVi: 'Ngoan quá! Vậy con đem rau xanh trên bàn đi rửa sạch trước nhé.',
            feedbackVi:
              'Tuyệt vời! Bạn dùng “打算” tự nhiên và tách từ ly hợp “帮忙 → 帮您的忙” rất chuẩn ngữ pháp HSK 3.',
          },
          {
            id: 'me-bep-t1-c2',
            textZh: '今天的天气很新鲜，我昨天吃饭了。',
            pinyin: 'Jīntiān de tiānqì hěn xīnxiān, wǒ zuótiān chīfàn le.',
            meaningVi: 'Thời tiết hôm nay rất tươi, hôm qua tôi đã ăn cơm rồi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '啊？天气怎么“新鲜”呢？妈妈问的是今晚想吃什么呀。',
            npcReplyPinyin: 'A? Tiānqì zěnme "xīnxiān" ne? Māma wèn de shì jīnwǎn xiǎng chī shénme ya.',
            npcReplyVi: 'Ủa? Thời tiết sao lại “tươi” được? Mẹ đang hỏi tối nay con muốn ăn gì cơ mà.',
            feedbackVi:
              'Lưu ý: “新鲜” dùng cho thức ăn, rau quả hoặc không khí (空气新鲜), không dùng cho “天气” và chưa trả lời đúng câu hỏi về bữa tối.',
          },
          {
            id: 'me-bep-t1-c3',
            textZh: '我不想管，你自己做吧，我玩手机去了。',
            pinyin: 'Wǒ bù xiǎng guǎn, nǐ zìjǐ zuò ba, wǒ wán shǒujī qù le.',
            meaningVi: 'Con không muốn quan tâm đâu, mẹ tự nấu đi, con đi chơi điện thoại đây.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '天天玩手机！快过来帮妈妈洗菜，别偷懒。',
            npcReplyPinyin: 'Tiāntiān wán shǒujī! Kuài guòlái bāng māma xǐ cài, bié tōulǎn.',
            npcReplyVi: 'Ngày nào cũng chơi điện thoại! Mau lại đây phụ mẹ rửa rau, đừng lười biếng.',
            feedbackVi:
              'Câu trả lời này hơi thiếu lễ phép với mẹ. Hãy chọn câu thể hiện sự chủ động giúp đỡ nhé!',
          },
        ],
      },
      {
        id: 'me-bep-t2',
        npcLineZh: '青菜洗好了吗？顺便把碗和筷子拿到餐桌上去。',
        npcLinePinyin: 'Qīngcài xǐ hǎo le ma? Shùnbiàn bǎ wǎn hé kuàizi ná dào cānzhuō shàng qù.',
        npcLineVi:
          'Rau xanh rửa xong chưa con? Tiện thể mang bát đũa ra bàn ăn giúp mẹ nhé.',
        contextHintVi:
          'Phản hồi bằng cấu trúc câu chữ “把” (把 + Tân ngữ + Động từ + Bổ ngữ kết quả).',
        choices: [
          {
            id: 'me-bep-t2-c1',
            textZh: '好的妈，我已经把青菜洗干净了，现在就把碗和筷子放好。',
            pinyin:
              'Hǎo de mā, wǒ yǐjīng bǎ qīngcài xǐ gānjìng le, xiànzài jiù bǎ wǎn hé kuàizi fàng hǎo.',
            meaningVi: 'Vâng mẹ, con đã rửa sạch rau xanh rồi, giờ con xếp bát đũa ngay đây.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '动作真快！汤马上就好了，我们一会儿就能开饭。',
            npcReplyPinyin: 'Dòngzuò zhēn kuài! Tāng mǎshàng jiù hǎo le, wǒmen yíhuìr jiù néng kāifàn.',
            npcReplyVi: 'Nhanh tay thật đấy! Canh sắp chín rồi, lát nữa nhà mình ăn cơm được ngay.',
            feedbackVi:
              'Chính xác! Cấu trúc “把青菜洗干净了” và “把碗和筷子放好” có đủ bổ ngữ kết quả (干净, 好) rất chuẩn mực.',
          },
          {
            id: 'me-bep-t2-c2',
            textZh: '我把青菜洗，把碗拿。',
            pinyin: 'Wǒ bǎ qīngcài xǐ, bǎ wǎn ná.',
            meaningVi: 'Con đem rau rửa, đem bát cầm.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '洗干净了吗？拿到哪儿去了？话没说完呢。',
            npcReplyPinyin: 'Xǐ gānjìng le ma? Ná dào nǎr qù le? Huà méi shuō wán ne.',
            npcReplyVi: 'Rửa sạch chưa? Mang đi đâu rồi? Nói chưa hết câu kìa con.',
            feedbackVi:
              'Trong câu chữ “把”, động từ không thể đứng trơ một mình (洗, 拿) mà cần bổ ngữ kết quả hoặc phương hướng như “洗干净了”, “放好”.',
          },
          {
            id: 'me-bep-t2-c3',
            textZh: '我忘了买餐桌，今天站着吃吧。',
            pinyin: 'Wǒ wàng le mǎi cānzhuō, jīntiān zhànzhe chī ba.',
            meaningVi: 'Con quên mua bàn ăn rồi, hôm nay đứng ăn đi mẹ.',
            isCorrect: false,
            npcExpression: 'surprised',
            npcReplyZh: '哈哈，餐桌就在客厅里呢，你又在跟妈妈开玩笑！',
            npcReplyPinyin: 'Hāhā, cānzhuō jiù zài kètīng lǐ ne, nǐ yòu zài gēn māma kāi wánxiào!',
            npcReplyVi: 'Haha, bàn ăn ở ngay phòng khách kia kìa, con lại trêu mẹ rồi!',
            feedbackVi:
              'Câu đùa vui nhưng không phù hợp tình huống mẹ đang nhờ rửa rau và dọn bát đũa.',
          },
        ],
      },
      {
        id: 'me-bep-t3',
        npcLineZh: '今晚你学习累不累？菜刚出锅，趁热吃吧！',
        npcLinePinyin: 'Jīnwǎn nǐ xuéxí lèi bu lèi? Cài gāng chūguō, chènrè chī ba!',
        npcLineVi:
          'Tối nay con học có mệt không? Thức ăn vừa ra khỏi chảo đấy, ăn lúc còn nóng đi con!',
        contextHintVi:
          'Dùng mẫu câu “一边……一边……” để rủ mẹ vừa ăn vừa trò chuyện thật ấm cúng.',
        choices: [
          {
            id: 'me-bep-t3-c1',
            textZh: '不累，妈妈做的菜真香！我们一边吃饭一边聊天吧。',
            pinyin: 'Bú lèi, māma zuò de cài zhēn xiāng! Wǒmen yìbiān chīfàn yìbiān liáotiān ba.',
            meaningVi: 'Không mệt đâu ạ, đồ ăn mẹ nấu thơm quá! Nhà mình vừa ăn cơm vừa trò chuyện nhé.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '好呀，快坐下多吃点儿，不够厨房里还有！',
            npcReplyPinyin: 'Hǎo ya, kuài zuòxia duō chī diǎnr, búgòu chúfáng lǐ hái yǒu!',
            npcReplyVi: 'Được chứ, mau ngồi xuống ăn nhiều vào, thiếu thì trong bếp vẫn còn nhé!',
            feedbackVi:
              'Rất tự nhiên và ấm áp! Cấu trúc “一边吃饭一边聊天” diễn đạt hai hành động song song hoàn hảo.',
          },
          {
            id: 'me-bep-t3-c2',
            textZh: '我们一边吃饭，然后明年再去聊天。',
            pinyin: 'Wǒmen yìbiān chīfàn, ránhòu míngnián zài qù liáotiān.',
            meaningVi: 'Chúng ta vừa ăn cơm, rồi năm sau mới đi nói chuyện.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '怎么还等到明年呢？“一边”后面要再配一个“一边”才对呀。',
            npcReplyPinyin: 'Zěnme hái děng dào míngnián ne? "Yìbiān" hòumiàn yào zài pèi yígè "yìbiān" cái duì ya.',
            npcReplyVi: 'Sao lại đợi tận năm sau thế? Sau “一边” phải đi cặp với một “一边” nữa chứ con.',
            feedbackVi:
              'Cấu trúc song song chuẩn là “一边 + V1 + 一边 + V2”, biểu thị hai hành động xảy ra cùng lúc.',
          },
          {
            id: 'me-bep-t3-c3',
            textZh: '太咸了，我一口也不想吃。',
            pinyin: 'Tài xián le, wǒ yì kǒu yě bù xiǎng chī.',
            meaningVi: 'Mặn quá, con chẳng muốn ăn một miếng nào.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '你都还没尝呢，怎么就知道咸了？快坐下来好好吃饭！',
            npcReplyPinyin: 'Nǐ dōu hái méi cháng ne, zěnme jiù zhīdào xián le? Kuài zuòxialái hǎohāo chīfàn!',
            npcReplyVi: 'Con còn chưa nếm miếng nào mà sao biết mặn rồi? Mau ngồi xuống ăn đàng hoàng nào!',
            feedbackVi:
              'Chưa ăn thử mà chê món mẹ nấu sẽ làm mẹ buồn đấy. Hãy đáp lại lời quan tâm của mẹ thật khéo nhé!',
          },
        ],
      },
    ],
  },
  {
    id: 'demo-hsk4-bo-phong-khach',
    titleVi: 'Nói chuyện với bố trước ngày phỏng vấn',
    titleZh: '应聘前和爸爸聊天',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 · Bài 15',
    targetVocab: [
      { hanzi: '应聘', pinyin: 'yìngpìn', meaningVi: 'ứng tuyển' },
      { hanzi: '简历', pinyin: 'jiǎnlì', meaningVi: 'sơ yếu lý lịch, CV' },
      { hanzi: '坚持', pinyin: 'jiānchí', meaningVi: 'kiên trì' },
      { hanzi: '不仅……而且……', pinyin: 'bùjǐn... érqiě...', meaningVi: 'không những... mà còn...' },
      { hanzi: '合适', pinyin: 'héshì', meaningVi: 'phù hợp' },
    ],
    npcId: 'bo',
    locationId: 'phong_khach',
    unlockExpCost: 0,
    rewardExp: 45,
    introVi:
      'Ngày mai bạn có buổi phỏng vấn xin việc quan trọng. Buổi tối ở phòng khách, bố pha trà ngồi trò chuyện để tiếp thêm tự tin cho bạn.',
    turns: [
      {
        id: 'bo-pk-t1',
        npcLineZh: '听说你明天要去那家公司应聘，简历和自我介绍都准备好了吗？',
        npcLinePinyin:
          'Tīngshuō nǐ míngtiān yào qù nà jiā gōngsī yìngpìn, jiǎnlì hé zìwǒ jièshào dōu zhǔnbèi hǎo le ma?',
        npcLineVi:
          'Nghe nói ngày mai con đi ứng tuyển ở công ty đó, CV và phần giới thiệu bản thân đã chuẩn bị xong hết chưa?',
        contextHintVi:
          'Dùng “不仅……而且……” để báo với bố rằng bạn đã chuẩn bị chu đáo cả CV lẫn luyện phỏng vấn.',
        choices: [
          {
            id: 'bo-pk-t1-c1',
            textZh: '爸，我不仅把简历改了好几遍，而且还练了中文自我介绍。',
            pinyin:
              'Bà, wǒ bùjǐn bǎ jiǎnlì gǎi le hǎo jǐ biàn, érqiě hái liàn le Zhōngwén zìwǒ jièshào.',
            meaningVi: 'Bố ạ, con không những đã sửa CV mấy lần mà còn luyện cả phần giới thiệu bản thân bằng tiếng Trung rồi.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '很好！准备充分，明天见了面试官自然就会自信很多。',
            npcReplyPinyin: 'Hěn hǎo! Zhǔnbèi chōngfèn, míngtiān jiàn le miànshìguān zìrán jiù huì zìxìn hěn duō.',
            npcReplyVi: 'Tốt lắm! Chuẩn bị kỹ lưỡng thì mai gặp nhà tuyển dụng tự nhiên sẽ tự tin hơn nhiều.',
            feedbackVi:
              'Rất xuất sắc! Cấu trúc tăng tiến “不仅……而且……” kết hợp cùng “把简历改了好几遍” đúng chuẩn trình độ HSK 4.',
          },
          {
            id: 'bo-pk-t1-c2',
            textZh: '我虽然没写简历，而且我也不打算去应聘。',
            pinyin: 'Wǒ suīrán méi xiě jiǎnlì, érqiě wǒ yě bù dǎsuàn qù yìngpìn.',
            meaningVi: 'Con tuy chưa viết CV, mà còn chẳng định đi ứng tuyển.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '“虽然”怎么跟“而且”连在一起用？那你明天到底去不去呀？',
            npcReplyPinyin: '"Suīrán" zěnme gēn "érqiě" lián zài yìqǐ yòng? Nà nǐ míngtiān dàodǐ qù bú qù ya?',
            npcReplyVi: '“虽然” sao lại ghép với “而且” thế con? Vậy rốt cuộc mai con có đi không?',
            feedbackVi:
              'Lỗi cặp liên từ! “虽然” đi với “但是” (tuy... nhưng...), còn “而且” phải đi với “不仅 / 不但” (không những... mà còn...).',
          },
          {
            id: 'bo-pk-t1-c3',
            textZh: '简历随便写写就行了，反正他们也不会仔细看。',
            pinyin: 'Jiǎnlì suíbiàn xiěxie jiù xíng le, fǎnzhèng tāmen yě bú huì zǐxì kàn.',
            meaningVi: 'CV viết qua loa là được rồi, đằng nào họ cũng chẳng xem kỹ đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '可不能这样敷衍！第一印象很重要，简历就是你的名片。',
            npcReplyPinyin: 'Kě bù néng zhèyàng fūyǎn! Dì-yī yìnxiàng hěn zhòngyào, jiǎnlì jiùshì nǐ de míngpiàn.',
            npcReplyVi: 'Không thể qua loa như vậy được! Ấn tượng đầu rất quan trọng, CV chính là danh thiếp của con đấy.',
            feedbackVi:
              'Thái độ chủ quan này khiến bố lo lắng. Hãy thể hiện sự nghiêm túc chuẩn bị trước ngày phỏng vấn nhé!',
          },
        ],
      },
      {
        id: 'bo-pk-t2',
        npcLineZh: '你觉得这个岗位对你来说合适吗？竞争压力应该不小吧。',
        npcLinePinyin:
          'Nǐ juéde zhège gǎngwèi duì nǐ lái shuō héshì ma? Jìngzhēng yālì yīnggāi bù xiǎo ba.',
        npcLineVi:
          'Con thấy vị trí này có phù hợp với mình không? Áp lực cạnh tranh chắc cũng không nhỏ đâu nhỉ.',
        contextHintVi:
          'Dùng “合适” để đánh giá sự phù hợp giữa chuyên môn và công việc, thể hiện bản lĩnh đối mặt áp lực.',
        choices: [
          {
            id: 'bo-pk-t2-c1',
            textZh: '这个岗位和我的专业很合适，虽然有压力，但对我来说是个好机会。',
            pinyin:
              'Zhège gǎngwèi hé wǒ de zhuānyè hěn héshì, suīrán yǒu yālì, dàn duì wǒ lái shuō shì gè hǎo jīhuì.',
            meaningVi: 'Vị trí này rất hợp với chuyên ngành của con, tuy có áp lực nhưng với con đây là một cơ hội tốt.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '有这个心态就对了！年轻人不怕挑战，越锻炼越成熟。',
            npcReplyPinyin: 'Yǒu zhège xīntài jiù duì le! Niánqīngrén bú pà tiǎozhàn, yuè duànliàn yuè chéngshú.',
            npcReplyVi: 'Có tâm thế như vậy là chuẩn rồi! Người trẻ không sợ thử thách, càng rèn luyện càng trưởng thành.',
            feedbackVi:
              'Quá chuẩn! Bạn dùng “合适” làm vị ngữ tự nhiên và kết nối mạch lạc với cặp liên từ “虽然……但……”.',
          },
          {
            id: 'bo-pk-t2-c2',
            textZh: '这个岗位很合适我，因为我喜欢天天休息。',
            pinyin: 'Zhège gǎngwèi hěn héshì wǒ, yīnwèi wǒ xǐhuan tiāntiān xiūxi.',
            meaningVi: 'Vị trí này rất phù hợp tôi, vì tôi thích nghỉ ngơi mỗi ngày.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '怎么能说“合适我”呢？而且还没入职就想着天天休息？',
            npcReplyPinyin: 'Zěnme néng shuō "héshì wǒ" ne? Érqiě hái méi rùzhí jiù xiǎngzhe tiāntiān xiūxi?',
            npcReplyVi: 'Sao lại nói “合适我” được? Hơn nữa chưa vào làm đã nghĩ đến việc nghỉ ngơi suốt ngày à?',
            feedbackVi:
              'Điểm ngữ pháp kinh điển HSK 4: “合适” là tính từ nên KHÔNG mang tân ngữ trực tiếp (không nói “合适我”); muốn mang tân ngữ hãy dùng động từ “适合我”!',
          },
          {
            id: 'bo-pk-t2-c3',
            textZh: '我也不知道合不合适，听说公司楼下奶茶很好喝就报名了。',
            pinyin: 'Wǒ yě bù zhīdào hé bu héshì, tīngshuō gōngsī lóuxià nǎichá hěn hǎohē jiù bàomíng le.',
            meaningVi: 'Con cũng chẳng biết có hợp không, nghe nói dưới tầng công ty có trà sữa ngon nên đăng ký thôi.',
            isCorrect: false,
            npcExpression: 'surprised',
            npcReplyZh: '为了喝奶茶去应聘？这理由面试官听了可得愣住！',
            npcReplyPinyin: 'Wèile hē nǎichá qù yìngpìn? Zhè lǐyóu miànshìguān tīng le kě děi lèngzhù!',
            npcReplyVi: 'Đi ứng tuyển chỉ để uống trà sữa à? Lý do này nhà tuyển dụng nghe xong chắc đứng hình mất!',
            feedbackVi:
              'Lý do hài hước nhưng thiếu tính nghiêm túc khi trò chuyện định hướng nghề nghiệp với bố.',
          },
        ],
      },
      {
        id: 'bo-pk-t3',
        npcLineZh: '不管明天结果怎么样，爸爸都支持你。早点儿休息，别太紧张。',
        npcLinePinyin:
          'Bùguǎn míngtiān jiéguǒ zěnmeyàng, bàba dōu zhīchí nǐ. Zǎodiǎnr xiūxi, bié tài jǐnzhāng.',
        npcLineVi:
          'Dù kết quả ngày mai ra sao, bố cũng luôn ủng hộ con. Nghỉ ngơi sớm đi, đừng căng thẳng quá.',
        contextHintVi:
          'Cảm ơn bố và dùng “坚持” để khẳng định quyết tâm kiên trì cố gắng của bạn.',
        choices: [
          {
            id: 'bo-pk-t3-c1',
            textZh: '谢谢爸！我会坚持努力的，明天一定好好表现，您也早点儿睡。',
            pinyin:
              'Xièxie bà! Wǒ huì jiānchí nǔlì de, míngtiān yídìng hǎohāo biǎoxiàn, nín yě zǎodiǎnr shuì.',
            meaningVi: 'Cảm ơn bố ạ! Con sẽ kiên trì cố gắng, ngày mai nhất định thể hiện thật tốt, bố cũng ngủ sớm nhé.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '好孩子，加油！明天晚上回来咱们好好庆祝一下。',
            npcReplyPinyin: 'Hǎo háizi, jiāyóu! Míngtiān wǎnshang huílai zánmen hǎohāo qìngzhù yíxià.',
            npcReplyVi: 'Con ngoan, cố lên nhé! Tối mai về nhà mình ăn mừng một bữa thật ngon.',
            feedbackVi:
              'Hoàn hảo! Cụm “坚持努力” (kiên trì nỗ lực) kết hợp lời chúc ngủ ngon dành cho bố rất tự nhiên và giàu tình cảm.',
          },
          {
            id: 'bo-pk-t3-c2',
            textZh: '如果一次没通过，我就马上放弃，再也不找工作了。',
            pinyin: 'Rúguǒ yí cì méi tōngguò, wǒ jiù mǎshàng fàngqì, zài yě bù zhǎo gōngzuò le.',
            meaningVi: 'Nếu trượt một lần là con bỏ cuộc ngay, chẳng bao giờ đi tìm việc nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '才刚开始怎么就说放弃？遇到困难要学会坚持才行。',
            npcReplyPinyin: 'Cái gāng kāishǐ zěnme jiù shuō fàngqì? Yùdào kùnnan yào xuéhuì jiānchí cái xíng.',
            npcReplyVi: 'Mới bắt đầu sao đã nói bỏ cuộc rồi? Gặp khó khăn phải học cách kiên trì mới được chứ.',
            feedbackVi:
              'Thông điệp câu này trái ngược với tinh thần “坚持” (kiên trì). Hãy trả lời tích cực hơn nhé!',
          },
          {
            id: 'bo-pk-t3-c3',
            textZh: '我今晚打算坚持不睡觉，一直背到天亮。',
            pinyin: 'Wǒ jīnwǎn dǎsuàn jiānchí bú shuìjiào, yìzhí bèi dào tiānliàng.',
            meaningVi: 'Tối nay con định kiên trì không ngủ, học thuộc lòng suốt đến sáng.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '通宵不睡明天哪有精神面试？这样“坚持”可不科学啊！',
            npcReplyPinyin: 'Tōngxiāo bú shuì míngtiān nǎ yǒu jīngshén miànshì? Zhèyàng "jiānchí" kě bù kēxué a!',
            npcReplyVi: 'Thức trắng đêm thì mai lấy đâu sức đi phỏng vấn? “Kiên trì” kiểu này chẳng khoa học chút nào!',
            feedbackVi:
              'Dùng “坚持” để nói chuyện thức trắng đêm trước buổi phỏng vấn là không hợp lý trong ngữ cảnh bố vừa khuyên đi ngủ sớm.',
          },
        ],
      },
    ],
  },
];
