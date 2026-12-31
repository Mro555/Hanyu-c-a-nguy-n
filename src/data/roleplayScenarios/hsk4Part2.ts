import { RoleplayScenario } from '../../types/roleplayGame';

/**
 * Đợt 5/6 — Kho truyện HSK 4 Hạ (Bài 11–20), 10 chủ đề thực tế (8 kịch bản hoàn chỉnh).
 * Bám sát bài khóa, từ vựng và cấu trúc ngữ pháp HSK 4 (3.0) Tập Hạ.
 */
export const HSK4_PART2_SCENARIOS: RoleplayScenario[] = [
  // ===========================================================================
  // KỊCH BẢN 1 — HSK 4 Hạ · Bài 11 (Bà hàng xóm × Ở công viên)
  // ===========================================================================
  {
    id: 'hsk4_b11_hang_xom_cong_vien',
    titleVi: 'Gặp bà hàng xóm học điều mới ở công viên',
    titleZh: '在公园看邻居阿姨学新技能',
    level: 'HSK4',
    difficulty: 'easy',
    lessonRef: 'HSK 4 Hạ · Bài 11 (活到老学到老)',
    targetVocab: [
      { hanzi: '活到老学到老', pinyin: 'huódàolǎo xuédàolǎo', meaningVi: 'học tập suốt đời' },
      { hanzi: '退休', pinyin: 'tuìxiū', meaningVi: 'nghỉ hưu' },
      { hanzi: '兴趣', pinyin: 'xìngqù', meaningVi: 'hứng thú' },
      { hanzi: '佩服', pinyin: 'pèifú', meaningVi: 'khâm phục' },
      { hanzi: '丰富', pinyin: 'fēngfù', meaningVi: 'phong phú' },
    ],
    npcId: 'hang_xom',
    locationId: 'cong_vien',
    unlockExpCost: 0,
    rewardExp: 45,
    introVi:
      'Buổi chiều ở công viên, bạn gặp bà hàng xóm đang cầm máy ảnh thực hành bài tập lớp nhiếp ảnh cho người cao tuổi. Hãy cổ vũ tinh thần học tập suốt đời (HSK 4 Bài 11) của bà nhé!',
    turns: [
      {
        id: 'hsk4-b11-t1',
        npcLineZh:
          '小原，你看阿姨退休以后报名参加了老年大学的摄影班，是不是有点儿太晚了？',
        npcLinePinyin:
          'Xiǎo Yuán, nǐ kàn āyí tuìxiū yǐhòu bàomíng cānjiāle lǎonián dàxué de shèyǐngbān, shì bu shì yǒudiǎnr tài wǎn le?',
        npcLineVi:
          'Nguyên ơi, cháu xem cô nghỉ hưu rồi mới đăng ký lớp nhiếp ảnh ở đại học người cao tuổi, liệu có hơi muộn quá không?',
        contextHintVi:
          'Khẳng định không hề muộn, trích dẫn câu Bài 11 “活到老，学到老” và bày tỏ sự khâm phục (“佩服”).',
        choices: [
          {
            id: 'hsk4-b11-t1-c1',
            textZh:
              '一点儿也不晚！俗话说“活到老，学到老”，阿姨退休后还保持学习的热情，我特别佩服您！',
            pinyin:
              'Yìdiǎnr yě bù wǎn! Súhuà shuō “huódàolǎo, xuédàolǎo”, āyí tuìxiū hòu hái bǎochí xuéxí de rèqíng, wǒ tèbié pèifú nín!',
            meaningVi:
              'Không muộn chút nào ạ! Tục ngữ có câu “sống đến già, học đến già”, cô nghỉ hưu rồi vẫn giữ nhiệt huyết học hỏi, cháu khâm phục cô lắm!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哎呀，听你这么夸我，阿姨干劲更足啦！下次我把拍好的照片发给你点评点评！',
            npcReplyPinyin:
              'Āiyā, tīng nǐ zhème kuā wǒ, āyí gànjìn gèng zú la! Xiàcì wǒ bǎ pāihǎo de zhàopiàn fā gěi nǐ diǎnpíng diǎnpíng!',
            npcReplyVi:
              'Ôi chao, nghe cháu khen thế cô càng có thêm động lực rồi! Lần sau cô gửi ảnh chụp xong cho cháu nhận xét nhé!',
            feedbackVi:
              'Khen cực kỳ có duyên! Bám chuẩn câu chủ đề Bài 11 “活到老，学到老” cùng từ khóa “退休、佩服”.',
          },
          {
            id: 'hsk4-b11-t1-c2',
            textZh: '确实太晚了，退休了就应该在家带孙子，别折腾了。',
            pinyin:
              'Quèshí tài wǎn le, tuìxiū le jiù yīnggāi zài jiā dài sūnzi, bié zhēteng le.',
            meaningVi:
              'Đúng là muộn quá rồi, nghỉ hưu thì nên ở nhà trông cháu, đừng bày vẽ nữa ạ.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '谁说退休了就只能在家带孙子？老年人也有追求梦想的权利呀！',
            npcReplyPinyin:
              'Shuí shuō tuìxiū le jiù zhǐ néng zài jiā dài sūnzi? Lǎoniánrén yě yǒu zhuīqiú mèngxiǎng de quánlì ya!',
            npcReplyVi:
              'Ai bảo nghỉ hưu chỉ được ở nhà trông cháu? Người lớn tuổi cũng có quyền theo đuổi đam mê chứ!',
            feedbackVi:
              'Câu nói áp đặt làm mất động lực học hỏi của người lớn tuổi.',
          },
          {
            id: 'hsk4-b11-t1-c3',
            textZh: '老年大学是不是只教怎么炒鸡蛋？',
            pinyin: 'Lǎonián dàxué shì bu shì zhǐ jiāo zěnme chǎo jīdàn?',
            meaningVi:
              'Đại học người cao tuổi có phải chỉ dạy cách rán trứng không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，老年大学有书法、摄影、绘画好多课程呢，谁专门去学炒鸡蛋呀！',
            npcReplyPinyin:
              'Hāhā, lǎonián dàxué yǒu shūfǎ, shèyǐng, huìhuà hǎoduō kèchéng ne, shuí zhuānmén qù xué chǎo jīdàn ya!',
            npcReplyVi:
              'Haha, đại học người cao tuổi có đủ thư pháp, nhiếp ảnh, hội họa, ai lại đi học mỗi rán trứng chứ!',
            feedbackVi:
              'Câu hỏi lạc đề và hơi vô duyên khi cô đang hào hứng chia sẻ về lớp nhiếp ảnh.',
          },
        ],
      },
      {
        id: 'hsk4-b11-t2',
        npcLineZh:
          '哈哈，谢谢你鼓励！其实学点儿自己有兴趣的东西，每天的生活都变得丰富多了！',
        npcLinePinyin:
          'Hāhā, xièxie nǐ gǔlì! Qíshí xué diǎnr zìjǐ yǒu xìngqù de dōngxi, měitiān de shēnghuó dōu biànde fēngfù duō le!',
        npcLineVi:
          'Haha, cảm ơn cháu động viên! Thực ra học thêm thứ mình có hứng thú, cuộc sống mỗi ngày trở nên phong phú hơn hẳn!',
        contextHintVi:
          'Dùng cấu trúc “不仅……还……” kết hợp từ “兴趣、丰富” để đồng tình rằng học tập giúp cuộc sống thêm màu sắc và có thêm bạn mới.',
        choices: [
          {
            id: 'hsk4-b11-t2-c1',
            textZh:
              '没错！有兴趣去学习不仅能让生活更丰富，还能认识很多志同道合的新朋友呢。',
            pinyin:
              'Méicuò! Yǒu xìngqù qù xuéxí bùjǐn néng ràng shēnghuó gèng fēngfù, hái néng rènshi hěnduō zhìtóng-dàohé de xīn péngyou ne.',
            meaningVi:
              'Đúng vậy ạ! Có hứng thú để học hỏi không chỉ giúp cuộc sống phong phú hơn mà còn quen được nhiều bạn mới cùng chí hướng nữa.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '说得太对啦！我们班里好几个同学周末还约着一起去郊外采风呢！',
            npcReplyPinyin:
              'Shuō de tài duì la! Wǒmen bān lǐ hǎojǐ gè tóngxué zhōumò hái yuēzhe yìqǐ qù jiāowài cǎifēng ne!',
            npcReplyVi:
              'Nói quá đúng luôn! Mấy bác cùng lớp cô cuối tuần còn hẹn nhau ra ngoại ô săn ảnh nữa cơ!',
            feedbackVi:
              'Rất tự nhiên và chuẩn cấu trúc HSK 4 “不仅……还……” cùng từ trọng tâm “兴趣、丰富”.',
          },
          {
            id: 'hsk4-b11-t2-c2',
            textZh: '我觉得学摄影既浪费钱又浪费时间。',
            pinyin: 'Wǒ juéde xué shèyǐng jì làngfèi qián yòu làngfèi shíjiān.',
            meaningVi: 'Cháu thấy học nhiếp ảnh vừa tốn tiền vừa tốn thời gian.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '人活着总得有点儿精神追求嘛，你这想法可太扫兴了！',
            npcReplyPinyin:
              'Rén huózhe zǒng děi yǒu diǎnr jīngshén zhuīqiú ma, nǐ zhè xiǎngfǎ kě tài sǎoxìng le!',
            npcReplyVi:
              'Sống cũng phải có niềm vui tinh thần chứ, cháu nói thế cụt hứng quá!',
            feedbackVi:
              'Phản bác thô lỗ niềm đam mê lành mạnh của bà hàng xóm.',
          },
          {
            id: 'hsk4-b11-t2-c3',
            textZh: '相机里可以装两碗热汤。',
            pinyin: 'Xiàngjī lǐ kěyǐ zhuāng liǎng wǎn rètāng.',
            meaningVi: 'Trong máy ảnh có thể đựng được hai bát canh nóng.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '相机装热汤？那镜头不就全泡坏了嘛，别胡说八道啦！',
            npcReplyPinyin:
              'Xiàngjī zhuāng rètāng? Nà jìngtóu bú jiù quán pàohuài le ma, bié húshuō-bādào la!',
            npcReplyVi:
              'Máy ảnh đựng canh nóng á? Thế ống kính chẳng ngâm hỏng hết sao, đừng nói linh tinh nữa!',
            feedbackVi:
              'Câu nói vô nghĩa, không liên quan gì đến chủ đề nhiếp ảnh.',
          },
        ],
      },
      {
        id: 'hsk4-b11-t3',
        npcLineZh:
          '今天公园的夕阳真美，阿姨帮你拍一张，顺便练练刚学的构图技巧吧！',
        npcLinePinyin:
          'Jīntiān gōngyuán de xīyáng zhēn měi, āyí bāng nǐ pāi yì zhāng, shùnbiàn liànlian gāng xué de gòutú jìqiǎo ba!',
        npcLineVi:
          'Hoàng hôn công viên hôm nay đẹp quá, cô chụp giúp cháu một tấm, tiện thể luyện kỹ thuật bố cục mới học luôn nhé!',
        contextHintVi:
          'Hào hứng đồng ý làm người mẫu cho cô luyện chụp ảnh và hỏi vị trí đứng sao cho đẹp.',
        choices: [
          {
            id: 'hsk4-b11-t3-c1',
            textZh:
              '太好了，谢谢阿姨！能当您的模特是我的荣幸，我站在这棵树旁边合适吗？',
            pinyin:
              'Tài hǎo le, xièxie āyí! Néng dāng nín de mótè shì wǒ de róngxìng, wǒ zhàn zài zhè kē shù pángbiān héshì ma?',
            meaningVi:
              'Tuyệt quá, cháu cảm ơn cô! Được làm người mẫu cho cô là vinh hạnh của cháu, cháu đứng bên cạnh cái cây này có hợp không ạ?',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '非常合适！逆光打在树叶上特别好看，笑一个，一、二、三——咔嚓！',
            npcReplyPinyin:
              'Fēicháng héshì! Nìguāng dǎ zài shùyè shàng tèbié hǎokàn, xiào yígè, yī, èr, sān——kāchā!',
            npcReplyVi:
              'Rất hợp luôn! Nắng ngược chiếu lên tán lá đẹp lắm, cười lên nào, một, hai, ba — tách!',
            feedbackVi:
              'Nhiệt tình phối hợp và cực kỳ tâm lý, mang lại niềm vui lớn cho người lớn tuổi!',
          },
          {
            id: 'hsk4-b11-t3-c2',
            textZh: '别拍我，您刚学肯定拍得很丑。',
            pinyin: 'Bié pāi wǒ, nín gāng xué kěndìng pāi de hěn chǒu.',
            meaningVi: 'Đừng chụp cháu, cô mới học chắc chắn chụp xấu lắm.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '还没拍呢你就嫌弃阿姨技术差，那算了，我拍风景去！',
            npcReplyPinyin:
              'Hái méi pāi ne nǐ jiù xiánqì āyí jìshù chà, nà suànle, wǒ pāi fēngjǐng qù!',
            npcReplyVi:
              'Chưa chụp mà cháu đã chê tay nghề cô kém rồi, thôi vậy, cô đi chụp phong cảnh!',
            feedbackVi:
              'Chê bai thẳng thừng khiến cô mất tự tin khi đang luyện tập.',
          },
          {
            id: 'hsk4-b11-t3-c3',
            textZh: '夕阳是在凌晨三点出现的。',
            pinyin: 'Xīyáng shì zài língchén sān diǎn chūxiàn de.',
            meaningVi: 'Hoàng hôn xuất hiện vào lúc ba giờ sáng ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '凌晨三点天还是黑漆漆的呢，夕阳明明是傍晚落山时的太阳呀！',
            npcReplyPinyin:
              'Língchén sān diǎn tiān háishi hēiqīqī de ne, xīyáng míngmíng shì bàngwǎn luòshān shí de tàiyáng ya!',
            npcReplyVi:
              'Ba giờ sáng trời còn tối đen mà, hoàng hôn rõ ràng là mặt trời lúc chiều tà chứ!',
            feedbackVi:
              'Sai kiến thức thường thức về thời điểm hoàng hôn (“夕阳”).',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 2 — HSK 4 Hạ · Bài 12 & 13 (Mẹ × Ở bếp)
  // ===========================================================================
  {
    id: 'hsk4_b12_13_me_o_bep',
    titleVi: 'Cùng mẹ chuẩn bị bữa cơm gia đình hạnh phúc',
    titleZh: '在厨房和妈妈聊幸福的家庭',
    level: 'HSK4',
    difficulty: 'easy',
    lessonRef: 'HSK 4 Hạ · Bài 12 & 13 (幸福的家庭 / 美好的日子)',
    targetVocab: [
      { hanzi: '幸福', pinyin: 'xìngfú', meaningVi: 'hạnh phúc' },
      { hanzi: '分担', pinyin: 'fēndān', meaningVi: 'san sẻ' },
      { hanzi: '家务', pinyin: 'jiāwù', meaningVi: 'việc nhà' },
      { hanzi: '珍惜', pinyin: 'zhēnxī', meaningVi: 'trân trọng' },
      { hanzi: '美好', pinyin: 'měihǎo', meaningVi: 'tươi đẹp' },
      { hanzi: '团圆', pinyin: 'tuányuán', meaningVi: 'đoàn tụ' },
    ],
    npcId: 'me',
    locationId: 'o_bep',
    unlockExpCost: 0,
    rewardExp: 45,
    introVi:
      'Cuối tuần hiếm khi cả nhà sum họp đông đủ, mẹ đang nấu nhiều món ngon trong bếp. Hãy vào phụ mẹ san sẻ việc nhà và chia sẻ cảm nhận ấm áp về gia đình hạnh phúc (HSK 4 Bài 12 & 13)!',
    turns: [
      {
        id: 'hsk4-b1213-t1',
        npcLineZh:
          '周末难得全家人都在家团圆，妈打算多做几个大家爱吃的菜，你帮我摘一下青菜吧！',
        npcLinePinyin:
          'Zhōumò nándé quánjiārén dōu zài jiā tuányuán, mā dǎsuàn duō zuò jǐ gè dàjiā ài chī de cài, nǐ bāng wǒ zhāi yíxià qīngcài ba!',
        npcLineVi:
          'Cuối tuần hiếm khi cả nhà đoàn tụ đông đủ, mẹ định nấu thêm mấy món mọi người thích ăn, con nhặt rau giúp mẹ nhé!',
        contextHintVi:
          'Vui vẻ nhận lời và nhắc tinh thần Bài 12: cả nhà cùng san sẻ việc nhà (“分担家务”) mới là gia đình hạnh phúc (“幸福的家庭”).',
        choices: [
          {
            id: 'hsk4-b1213-t1-c1',
            textZh:
              '好嘞！一家人一起在厨房忙活、互相分担家务，这才是幸福的家庭该有的样子！',
            pinyin:
              'Hǎolei! Yìjiārén yìqǐ zài chúfáng mánghuo, hùxiāng fēndān jiāwù, zhè cái shì xìngfú de jiātíng gāi yǒu de yàngzi!',
            meaningVi:
              'Dạ vâng! Cả nhà cùng tất bật trong bếp, san sẻ việc nhà cho nhau, đây mới đúng là dáng vẻ của một gia đình hạnh phúc!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哈哈，听你这么说，妈干活一点儿都不觉得累了！咱们母子俩配合得真默契！',
            npcReplyPinyin:
              'Hāhā, tīng nǐ zhème shuō, mā gànhuó yìdiǎnr dōu bù juéde lèi le! Zánmen mǔzǐ liǎ pèihé de zhēn mòqì!',
            npcReplyVi:
              'Haha, nghe con nói vậy mẹ làm việc chẳng thấy mệt chút nào! Hai mẹ con mình phối hợp ăn ý thật đấy!',
            feedbackVi:
              'Rất ấm áp và đúng trọng tâm Bài 12 “幸福的家庭” cùng cụm từ đắt giá “互相分担家务”.',
          },
          {
            id: 'hsk4-b1213-t1-c2',
            textZh: '做饭是妈妈的事，我只在客厅等吃就行了。',
            pinyin: 'Zuòfàn shì māma de shì, wǒ zhǐ zài kètīng děng chī jiù xíng le.',
            meaningVi:
              'Nấu cơm là việc của mẹ, con chỉ ngồi phòng khách chờ ăn thôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '全家人的饭哪能只靠我一个人忙活？快洗洗手来帮妈摘菜！',
            npcReplyPinyin:
              'Quánjiārén de fàn nǎ néng zhǐ kào wǒ yígè rén mánghuo? Kuài xǐxi shǒu lái bāng mā zhāicài!',
            npcReplyVi:
              'Cơm cho cả nhà sao chỉ mình mẹ xoay xở được? Mau rửa tay vào phụ mẹ nhặt rau đi!',
            feedbackVi:
              'Thái độ ích kỷ, trái ngược với tinh thần san sẻ việc nhà trong gia đình.',
          },
          {
            id: 'hsk4-b1213-t1-c3',
            textZh: '团圆的意思是一个人去旅游。',
            pinyin: 'Tuányuán de yìsi shì yígè rén qù lǚyóu.',
            meaningVi: 'Đoàn tụ có nghĩa là một mình đi du lịch.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '“团圆”是全家人聚在一起的意思呀，怎么变成一个人去旅游了？',
            npcReplyPinyin:
              '“Tuányuán” shì quánjiārén jù zài yìqǐ de yìsi ya, zěnme biànchéng yígè rén qù lǚyóu le?',
            npcReplyVi:
              '“Đoàn tụ” là cả nhà quây quần bên nhau chứ, sao lại thành đi du lịch một mình được?',
            feedbackVi:
              'Hiểu sai nghĩa từ “团圆” (sum họp, đoàn tụ).',
          },
        ],
      },
      {
        id: 'hsk4-b1213-t2',
        npcLineZh:
          '你现在越来越懂事了！妈妈觉得，只要一家人平平安安、互相理解，每天都是美好的日子。',
        npcLinePinyin:
          'Nǐ xiànzài yuèláiyuè dǒngshì le! Māma juéde, zhǐyào yìjiārén píngpíng-ān’ān, hùxiāng lǐjiě, měitiān dōu shì měihǎo de rìzi.',
        npcLineVi:
          'Con giờ càng ngày càng hiểu chuyện! Mẹ thấy chỉ cần cả nhà bình an, thấu hiểu nhau thì mỗi ngày đều là những ngày tươi đẹp.',
        contextHintVi:
          'Đồng cảm sâu sắc với lời mẹ và dùng từ “珍惜” (trân trọng) để hứa luôn dành thời gian bên bố mẹ dù bận rộn.',
        choices: [
          {
            id: 'hsk4-b1213-t2-c1',
            textZh:
              '您说得真好！以后不管工作学习多忙，我都会珍惜和爸妈在一起的每一天。',
            pinyin:
              'Nín shuō de zhēn hǎo! Yǐhòu bùguǎn gōngzuò xuéxí duō máng, wǒ dōu huì zhēnxī hé bàmā zài yìqǐ de měi yì tiān.',
            meaningVi:
              'Mẹ nói chí lý quá! Sau này dù công việc học tập bận đến đâu, con cũng sẽ trân trọng từng ngày ở bên bố mẹ.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '有你这句话，妈妈心里比吃了蜜还甜！常回家吃饭就是给爸妈最好的礼物。',
            npcReplyPinyin:
              'Yǒu nǐ zhè jù huà, māma xīnlǐ bǐ chīle mì hái tián! Cháng huíjiā chīfàn jiùshì gěi bàmā zuì hǎo de lǐwù.',
            npcReplyVi:
              'Nghe con nói câu này, lòng mẹ ngọt hơn cả ăn mật! Thường xuyên về nhà ăn cơm chính là món quà quý nhất dành cho bố mẹ.',
            feedbackVi:
              'Cảm động và sâu sắc! Vận dụng mượt mà cấu trúc “不管……都……” cùng từ trọng tâm Bài 13 “珍惜”.',
          },
          {
            id: 'hsk4-b1213-t2-c2',
            textZh: '光平安有什么用，没有大房子就不算幸福。',
            pinyin:
              'Guāng píng’ān yǒu shénme yòng, méiyǒu dà fángzi jiù bú suàn xìngfú.',
            meaningVi:
              'Chỉ bình an thì ích gì, không có nhà to thì chẳng tính là hạnh phúc.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '房子再大，如果家人不和睦也不开心呀，幸福可不能光拿钱来衡量！',
            npcReplyPinyin:
              'Fángzi zài dà, rúguǒ jiārén bù hémù yě bù kāixīn ya, xìngfú kě bù néng guāng ná qián lái héngliáng!',
            npcReplyVi:
              'Nhà to đến mấy mà gia đình không hòa thuận cũng chẳng vui đâu con, hạnh phúc không thể chỉ đo bằng tiền được!',
            feedbackVi:
              'Suy nghĩ quá thực dụng khiến mẹ chạnh lòng.',
          },
          {
            id: 'hsk4-b1213-t2-c3',
            textZh: '青菜应该放在洗衣机里洗。',
            pinyin: 'Qīngcài yīnggāi fàng zài xǐyījī lǐ xǐ.',
            meaningVi: 'Rau xanh nên cho vào máy giặt để rửa ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '放洗衣机里洗？那青菜还不全搅成菜泥啦？快在水池里洗吧！',
            npcReplyPinyin:
              'Fàng xǐyījī lǐ xǐ? Nà qīngcài hái bù quán jiǎochéng càiní la? Kuài zài shuǐchí lǐ xǐ ba!',
            npcReplyVi:
              'Cho vào máy giặt rửa á? Thế rau chẳng nát bét thành bùn sao? Mau rửa ở bồn nước đi con!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi câu chuyện ấm áp của mẹ.',
          },
        ],
      },
      {
        id: 'hsk4-b1213-t3',
        npcLineZh: '汤快炖好了，你先尝一小口，看看咸淡合不合适？',
        npcLinePinyin:
          'Tāng kuài dùnhǎo le, nǐ xiān cháng yì xiǎokǒu, kànkan xiándàn hé bu héshì?',
        npcLineVi:
          'Canh sắp ninh xong rồi, con nếm thử một thìa nhỏ xem mặn nhạt có vừa miệng không?',
        contextHintVi:
          'Nếm canh và khen tài nấu nướng của mẹ thật chân thành, vui vẻ.',
        choices: [
          {
            id: 'hsk4-b1213-t3-c1',
            textZh: '哇，咸淡刚刚好，鲜得不得了！妈妈的手艺永远是世界第一！',
            pinyin:
              'Wa, xiándàn gānggānghǎo, xiān de bùdéliǎo! Māma de shǒuyì yǒngyuǎn shì shìjiè dì-yī!',
            meaningVi:
              'Oa, mặn nhạt vừa khéo, ngọt thanh cực kỳ luôn! Tay nghề của mẹ mãi mãi số một thế giới!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哈哈，就你嘴甜！快去叫爸爸、哥哥和妹妹洗手，咱们开饭啦！',
            npcReplyPinyin:
              'Hāhā, jiù nǐ zuǐ tián! Kuài qù jiào bàba, gēge hé mèimei xǐshǒu, zánmen kāifàn la!',
            npcReplyVi:
              'Haha, chỉ có con là khéo nịnh! Mau ra gọi bố, anh và em gái rửa tay, nhà mình ăn cơm thôi!',
            feedbackVi:
              'Lời khen tự nhiên với bổ ngữ mức độ “鲜得不得了” giúp kết thúc bữa cơm gia đình thật rộn ràng!',
          },
          {
            id: 'hsk4-b1213-t3-c2',
            textZh: '太淡了，像白开水一样难喝。',
            pinyin: 'Tài dàn le, xiàng báikāishuǐ yíyàng nánhē.',
            meaningVi: 'Nhạt quá, khó uống như nước lọc vậy.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '妈炖了两个小时呢，就算淡了加点儿盐就行，说话别这么打击人嘛！',
            npcReplyPinyin:
              'Mā dùnle liǎng gè xiǎoshí ne, jiùsuàn dàn le jiā diǎnr yán jiù xíng, shuōhuà bié zhème dǎjī rén ma!',
            npcReplyVi:
              'Mẹ ninh tận hai tiếng đấy, có nhạt thì thêm chút muối thôi, đừng nói phũ phàng thế chứ!',
            feedbackVi:
              'Chê món ăn mẹ cất công nấu một cách phũ phàng làm mẹ buồn.',
          },
          {
            id: 'hsk4-b1213-t3-c3',
            textZh: '这碗汤是用来写书法的吗？',
            pinyin: 'Zhè wǎn tāng shì yònglái xiě shūfǎ de ma?',
            meaningVi: 'Bát canh này dùng để viết thư pháp hả mẹ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '拿排骨汤写书法？你这是饿糊涂了还是在说相声呀？',
            npcReplyPinyin:
              'Ná páigǔtāng xiě shūfǎ? Nǐ zhè shì è hútu le háishi zài shuō xiàngsheng ya?',
            npcReplyVi:
              'Lấy canh sườn viết thư pháp á? Con đói đến lẫn rồi hay đang diễn hài thế?',
            feedbackVi:
              'Câu hỏi vô nghĩa, lệch khỏi ngữ cảnh nếm canh.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 3 — HSK 4 Hạ · Bài 14 (Cô bán thịt × Ở chợ)
  // ===========================================================================
  {
    id: 'hsk4_b14_co_ban_thit_o_cho',
    titleVi: 'Mua sắm thông minh "phù hợp mới mua" ở chợ',
    titleZh: '在菜市场坚持“合适才买”',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 Hạ · Bài 14 (合适才买)',
    targetVocab: [
      { hanzi: '合适才买', pinyin: 'héshì cái mǎi', meaningVi: 'phù hợp mới mua' },
      { hanzi: '打折', pinyin: 'dǎzhé', meaningVi: 'giảm giá' },
      { hanzi: '浪费', pinyin: 'làngfèi', meaningVi: 'lãng phí' },
      { hanzi: '理智', pinyin: 'lǐzhì', meaningVi: 'lý trí' },
      { hanzi: '实在', pinyin: 'shízài', meaningVi: 'thiết thực' },
      { hanzi: '刚好', pinyin: 'gānghǎo', meaningVi: 'vừa vặn' },
    ],
    npcId: 'co_ban_thit',
    locationId: 'o_cho',
    unlockExpCost: 50,
    rewardExp: 60,
    introVi:
      'Sạp thịt ở chợ đang có chương trình khuyến mãi mua 5 cân tặng 1 cân cực hời. Hãy khéo léo từ chối mua quá nhu cầu để giữ nguyên tắc tiêu dùng thông minh “合适才买” (HSK 4 Bài 14)!',
    turns: [
      {
        id: 'hsk4-b14-t1',
        npcLineZh:
          '小原，今天阿姨摊上搞活动，猪肉买五斤送一斤，特别划算，你要不要多买点儿囤在冰箱里？',
        npcLinePinyin:
          'Xiǎo Yuán, jīntiān āyí tān shàng gǎo huódòng, zhūròu mǎi wǔ jīn sòng yì jīn, tèbié huásuàn, nǐ yào bu yào duō mǎi diǎnr tún zài bīngxiāng lǐ?',
        npcLineVi:
          'Nguyên ơi, hôm nay sạp cô có khuyến mãi mua 5 cân thịt lợn tặng 1 cân, hời lắm, cháu có muốn mua nhiều một chút trữ trong tủ lạnh không?',
        contextHintVi:
          'Cảm ơn cô giới thiệu, nhưng giải thích mua nhiều dễ “浪费” (lãng phí), giữ nguyên tắc Bài 14 “合适才买” và chỉ lấy 1 cân vừa đủ (“刚好”).',
        choices: [
          {
            id: 'hsk4-b14-t1-c1',
            textZh:
              '谢谢阿姨推荐！不过我平时一个人做饭，买太多放久了反而不新鲜、容易浪费，还是合适才买，给我称一斤瘦肉就刚好。',
            pinyin:
              'Xièxie āyí tuījiàn! Búguò wǒ píngshí yígè rén zuòfàn, mǎi tài duō fàngjiǔ le fǎn’ér bù xīnxiān, róngyì làngfèi, háishi héshì cái mǎi, gěi wǒ chēng yì jīn shòuròu jiù gānghǎo.',
            meaningVi:
              'Cháu cảm ơn cô giới thiệu ạ! Nhưng bình thường cháu nấu ăn một mình, mua nhiều để lâu lại mất tươi và dễ lãng phí, vẫn là phù hợp mới mua, cô cân cho cháu một cân thịt nạc là vừa vặn ạ.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哎呀，小原想得真周到！一斤瘦肉炒菜正好够吃两顿，阿姨给你挑块最嫩的里脊肉！',
            npcReplyPinyin:
              'Āiyā, Xiǎo Yuán xiǎng de zhēn zhōudào! Yì jīn shòuròu chǎocài zhènghǎo gòu chī liǎng dùn, āyí gěi nǐ tiāo kuài zuì nèn de lǐjǐròu!',
            npcReplyVi:
              'Ôi chao, Nguyên nghĩ chu đáo thật đấy! Một cân thịt nạc xào vừa đủ ăn hai bữa, cô chọn cho cháu miếng thịt thăn mềm nhất nhé!',
            feedbackVi:
              'Từ chối khuyến mãi cực kỳ lịch sự và lý trí! Bám sát trọn vẹn Bài 14 “合适才买” cùng “反而、浪费、刚好”.',
          },
          {
            id: 'hsk4-b14-t1-c2',
            textZh: '你肯定想把快坏掉的肉高价卖给我，我不上当！',
            pinyin:
              'Nǐ kěndìng xiǎng bǎ kuài huàidiào de ròu gāojià mài gěi wǒ, wǒ bú shàngdàng!',
            meaningVi:
              'Cô chắc chắn muốn bán thịt sắp hỏng giá cao cho cháu, cháu không mắc lừa đâu!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '小伙子这话可不能乱说！阿姨在这菜市场卖了十几年新鲜肉，凭良心做生意的！',
            npcReplyPinyin:
              'Xiǎohuǒzi zhè huà kě bù néng luànshuō! Āyí zài zhè càishìchǎng màile shíjǐ nián xīnxiān ròu, píng liángxīn zuò shēngyi de!',
            npcReplyVi:
              'Cháu trai không được nói bừa thế nhé! Cô bán thịt tươi ở chợ này mười mấy năm rồi, buôn bán có lương tâm đấy!',
            feedbackVi:
              'Nghi ngờ vô cớ gây mất lòng và xúc phạm uy tín người bán hàng.',
          },
          {
            id: 'hsk4-b14-t1-c3',
            textZh: '好的，那我买五十斤放在床底下。',
            pinyin: 'Hǎo de, nà wǒ mǎi wǔshí jīn fàng zài chuáng dǐxia.',
            meaningVi: 'Vâng, thế cháu mua 50 cân để dưới gầm giường ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '五十斤肉放床底下？不用两天就全变味啦，快别开玩笑了！',
            npcReplyPinyin:
              'Wǔshí jīn ròu fàng chuáng dǐxia? Búyòng liǎng tiān jiù quán biànwèi la, kuài bié kāi wánxiào le!',
            npcReplyVi:
              '50 cân thịt để dưới gầm giường á? Chưa tới hai ngày là hỏng bét mất, đừng đùa nữa cháu ơi!',
            feedbackVi:
              'Phi thực tế và trái ngược hoàn toàn với tinh thần tiêu dùng thông minh Bài 14.',
          },
        ],
      },
      {
        id: 'hsk4-b14-t2',
        npcLineZh:
          '哈哈，现在的年轻人消费越来越理智了！确实，吃多少买多少最新鲜，不贪便宜也不浪费！',
        npcLinePinyin:
          'Hāhā, xiànzài de niánqīngrén xiāofèi yuèláiyuè lǐzhì le! Quèshí, chī duōshao mǎi duōshao zuì xīnxiān, bù tān piányi yě bú làngfèi!',
        npcLineVi:
          'Haha, giới trẻ bây giờ tiêu dùng ngày càng lý trí! Đúng thật, ăn bao nhiêu mua bấy nhiêu là tươi nhất, không ham rẻ cũng chẳng lãng phí!',
        contextHintVi:
          'Vừa giữ nguyên tắc mua đồ tươi hàng ngày, vừa khen chất lượng thịt nhà cô để duy trì thiện cảm.',
        choices: [
          {
            id: 'hsk4-b14-t2-c1',
            textZh:
              '对呀阿姨，吃完了我明天再来买新鲜的，您家的肉品质好，我认准您这儿了！',
            pinyin:
              'Duì ya āyí, chīwán le wǒ míngtiān zài lái mǎi xīnxiān de, nín jiā de ròu pǐnzhì hǎo, wǒ rènzhǔn nín zhèr le!',
            meaningVi:
              'Đúng rồi cô ạ, ăn hết mai cháu lại qua mua đồ tươi mới, thịt nhà cô chất lượng tốt, cháu chỉ tin mua ở chỗ cô thôi!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哈哈，冲你这句话，阿姨以后天天给你留最新鲜的好肉！',
            npcReplyPinyin:
              'Hāhā, chòng nǐ zhè jù huà, āyí yǐhòu tiāntiān gěi nǐ liú zuì xīnxiān de hǎoròu!',
            npcReplyVi:
              'Haha, nghe cháu nói câu này, sau này ngày nào cô cũng để phần thịt ngon tươi nhất cho cháu!',
            feedbackVi:
              'Vừa giữ vững thói quen tiêu dùng lý trí, vừa khéo léo khen ngợi để giữ chân mối quan hệ khách quen!',
          },
          {
            id: 'hsk4-b14-t2-c2',
            textZh: '以后别再跟我推销打折活动了，烦死了。',
            pinyin: 'Yǐhòu bié zài gēn wǒ tuīxiāo dǎzhé huódòng le, fánsǐ le.',
            meaningVi:
              'Sau này đừng giới thiệu chương trình giảm giá với cháu nữa, phiền chết đi được.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '阿姨好心提醒你有优惠，你不买就算了，干嘛嫌我烦呢？',
            npcReplyPinyin:
              'Āyí hǎoxīn tíxǐng nǐ yǒu yōuhuì, nǐ bù mǎi jiù suànle, gànmá xián wǒ fán ne?',
            npcReplyVi:
              'Cô có lòng tốt báo cho cháu biết đang giảm giá, không mua thì thôi, sao lại chê cô phiền?',
            feedbackVi:
              'Cộc lốc và thiếu lịch sự với người bán hàng nhiệt tình.',
          },
          {
            id: 'hsk4-b14-t2-c3',
            textZh: '理智消费就是什么东西都不买，每天饿肚子。',
            pinyin:
              'Lǐzhì xiāofèi jiùshì shénme dōngxi dōu bù mǎi, měitiān è dùzi.',
            meaningVi:
              'Tiêu dùng lý trí là chẳng mua thứ gì cả, ngày nào cũng để bụng đói.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '饿肚子哪能叫理智消费呀？该吃的营养还是得买嘛！',
            npcReplyPinyin:
              'È dùzi nǎ néng jiào lǐzhì xiāofèi ya? Gāi chī de yíngyǎng háishi děi mǎi ma!',
            npcReplyVi:
              'Nhịn đói sao gọi là tiêu dùng lý trí được? Thực phẩm dinh dưỡng cần ăn thì vẫn phải mua chứ!',
            feedbackVi:
              'Hiểu sai cực đoan khái niệm “理智消费” (tiêu dùng lý trí).',
          },
        ],
      },
      {
        id: 'hsk4-b14-t3',
        npcLineZh:
          '好嘞，一斤瘦肉切好了，正好二十二块！明天想吃排骨提前跟我说，我给你留最好的！',
        npcLinePinyin:
          'Hǎolei, yì jīn shòuròu qiēhǎo le, zhènghǎo èrshí’èr kuài! Míngtiān xiǎng chī páigǔ tíqián gēn wǒ shuō, wǒ gěi nǐ liú zuì hǎo de!',
        npcLineVi:
          'Xong rồi, một cân thịt nạc cắt sẵn đây, vừa tròn 22 tệ! Mai muốn ăn sườn cứ dặn trước cô để phần ngon nhất cho nhé!',
        contextHintVi:
          'Cảm ơn cô, báo đã quét mã thanh toán và gửi lời chúc cô buôn may bán đắt.',
        choices: [
          {
            id: 'hsk4-b14-t3-c1',
            textZh: '太谢谢阿姨了！钱我扫码转过去了，祝您今天生意红火！',
            pinyin:
              'Tài xièxie āyí le! Qián wǒ sǎomǎ zhuǎn guòqù le, zhù nín jīntiān shēngyi hónghuo!',
            meaningVi:
              'Cháu cảm ơn cô nhiều ạ! Tiền cháu quét mã chuyển sang rồi ạ, chúc cô hôm nay buôn may bán đắt!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '收到啦，二十二块！谢谢你的吉言，拿好肉慢走啊！',
            npcReplyPinyin:
              'Shōudào la, èrshí’èr kuài! Xièxie nǐ de jíyán, náhǎo ròu mànzǒu a!',
            npcReplyVi:
              'Cô nhận được 22 tệ rồi! Cảm ơn lời chúc tốt lành của cháu, cầm kỹ thịt về cẩn thận nhé!',
            feedbackVi:
              'Lịch sự, vui vẻ trọn vẹn! Cụm “生意红火” (buôn bán phát đạt) cực kỳ chuẩn văn hóa giao tiếp ở chợ.',
          },
          {
            id: 'hsk4-b14-t3-c2',
            textZh: '二十二块太贵了，我只给十块。',
            pinyin: 'Èrshí’èr kuài tài guì le, wǒ zhǐ gěi shí kuài.',
            meaningVi: '22 tệ đắt quá, cháu chỉ trả 10 tệ thôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '肉都切好了你才砍掉一半价？这价钱我连进货成本都不够呀！',
            npcReplyPinyin:
              'Ròu dōu qiēhǎo le nǐ cái kǎndiào yíbàn jià? Zhè jiàqian wǒ lián jìnhuò chéngběn dōu búgòu ya!',
            npcReplyVi:
              'Thịt cắt xong rồi cháu mới trả giá một nửa? Giá này cô còn chẳng đủ tiền vốn nhập hàng!',
            feedbackVi:
              'Mặc cả vô lý sau khi người bán đã cắt thịt xong.',
          },
          {
            id: 'hsk4-b14-t3-c3',
            textZh: '排骨是用面粉做出来的吗？',
            pinyin: 'Páigǔ shì yòng miànfěn zuò chūlái de ma?',
            meaningVi: 'Sườn có phải làm từ bột mì ra không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '面粉做的是馒头包子，排骨哪能用面粉做呀，哈哈！',
            npcReplyPinyin:
              'Miànfěn zuò de shì mántou bāozi, páigǔ nǎ néng yòng miànfěn zuò ya, hāhā!',
            npcReplyVi:
              'Bột mì làm bánh bao màn thầu chứ sườn làm sao làm từ bột mì được, haha!',
            feedbackVi:
              'Câu hỏi lạc đề hoàn toàn.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 4 — HSK 4 Hạ · Bài 15 (Bố × Ở phòng khách)
  // ===========================================================================
  {
    id: 'hsk4_b15_bo_phong_khach',
    titleVi: 'Kể với bố chuyện đi phỏng vấn xin việc',
    titleZh: '在客厅跟爸爸聊应聘经历',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 Hạ · Bài 15 (我去应聘了)',
    targetVocab: [
      { hanzi: '应聘', pinyin: 'yìngpìn', meaningVi: 'ứng tuyển' },
      { hanzi: '面试', pinyin: 'miànshì', meaningVi: 'phỏng vấn' },
      { hanzi: '简历', pinyin: 'jiǎnlì', meaningVi: 'sơ yếu lý lịch / CV' },
      { hanzi: '自信', pinyin: 'zìxìn', meaningVi: 'tự tin' },
      { hanzi: '表现', pinyin: 'biǎoxiàn', meaningVi: 'thể hiện' },
      { hanzi: '录用', pinyin: 'lùyòng', meaningVi: 'tuyển dụng' },
    ],
    npcId: 'bo',
    locationId: 'phong_khach',
    unlockExpCost: 60,
    rewardExp: 60,
    introVi:
      'Bạn vừa trở về nhà sau buổi phỏng vấn ở một công ty công nghệ. Hãy ngồi trò chuyện với bố ở phòng khách, kể lại quá trình ứng tuyển và điểm mạnh của bản thân theo HSK 4 Bài 15!',
    turns: [
      {
        id: 'hsk4-b15-t1',
        npcLineZh: '今天去那家科技公司应聘，面试过程顺利吗？紧张不紧张？',
        npcLinePinyin:
          'Jīntiān qù nà jiā kējì gōngsī yìngpìn, miànshì guòchéng shùnlì ma? Jǐnzhāng bu jǐnzhāng?',
        npcLineVi:
          'Hôm nay đi ứng tuyển ở công ty công nghệ đó, quá trình phỏng vấn có thuận lợi không? Có hồi hộp không con?',
        contextHintVi:
          'Kể lại thực tế lúc đầu hơi hồi hộp nhưng nhờ chuẩn bị kỹ “简历” (CV) nên đã thể hiện rất tự tin (“表现得挺自信”).',
        choices: [
          {
            id: 'hsk4-b15-t1-c1',
            textZh:
              '刚开始有一点儿紧张，但因为提前准备好了简历和自我介绍，后来我表现得挺自信的！',
            pinyin:
              'Gāng kāishǐ yǒu yìdiǎnr jǐnzhāng, dàn yīnwèi tíqián zhǔnbèihǎo le jiǎnlì hé zìwǒ jièshào, hòulái wǒ biǎoxiàn de tǐng zìxìn de!',
            meaningVi:
              'Lúc mới đầu con hơi hồi hộp một chút, nhưng vì đã chuẩn bị sẵn CV và phần giới thiệu bản thân từ trước nên về sau con thể hiện khá tự tin ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '真不错！机会总是留给有准备的人，只要自信大方，面试官印象肯定好！',
            npcReplyPinyin:
              'Zhēn búcuò! Jīhuì zǒngshì liúgěi yǒu zhǔnbèi de rén, zhǐyào zìxìn dàfāng, miànshìguān yìnxiàng kěndìng hǎo!',
            npcReplyVi:
              'Khá lắm! Cơ hội luôn dành cho người có sự chuẩn bị, chỉ cần tự tin đĩnh đạc thì nhà tuyển dụng chắc chắn ấn tượng tốt!',
            feedbackVi:
              'Rất mạch lạc! Bạn dùng đầy đủ từ trọng tâm Bài 15 “简历、表现、自信” và kể chuyện tự nhiên.',
          },
          {
            id: 'hsk4-b15-t1-c2',
            textZh: '别问了，面试官问题太多，我直接走人了。',
            pinyin:
              'Bié wèn le, miànshìguān wèntí tài duō, wǒ zhíjiē zǒurén le.',
            meaningVi:
              'Đừng hỏi nữa, người phỏng vấn hỏi nhiều quá nên con bỏ về thẳng luôn.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '面试本来就是要多提问考察你的，怎么能半途而废呢？太冲动了！',
            npcReplyPinyin:
              'Miànshì běnlái jiùshì yào duō tíwèn kǎochá nǐ de, zěnme néng bàntú-érfèi ne? Tài chōngdòng le!',
            npcReplyVi:
              'Phỏng vấn vốn dĩ là để đặt câu hỏi đánh giá con mà, sao lại bỏ ngang giữa chừng? Nóng nảy quá!',
            feedbackVi:
              'Thiếu kiên nhẫn và cách trả lời cộc lốc khiến bố lo lắng.',
          },
          {
            id: 'hsk4-b15-t1-c3',
            textZh: '我去应聘的时候忘了带衣服，只带了一本菜单。',
            pinyin:
              'Wǒ qù yìngpìn de shíhou wàngle dài yīfu, zhǐ dàile yì běn càidān.',
            meaningVi:
              'Lúc con đi ứng tuyển quên mang quần áo, chỉ mang mỗi một quyển thực đơn.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '应聘带菜单干嘛呀？爸爸认真问你面试情况呢，别瞎编故事！',
            npcReplyPinyin:
              'Yìngpìn dài càidān gànmá ya? Bàba rènzhēn wèn nǐ miànshì qíngkuàng ne, bié xiābiān gùshi!',
            npcReplyVi:
              'Đi ứng tuyển mang thực đơn làm gì? Bố đang nghiêm túc hỏi chuyện phỏng vấn mà, đừng bịa chuyện nữa!',
            feedbackVi:
              'Câu trả lời vô nghĩa, lệch khỏi bối cảnh phỏng vấn xin việc.',
          },
        ],
      },
      {
        id: 'hsk4-b15-t2',
        npcLineZh: '面试官主要问了你哪些问题？你觉得自己最大的优势是什么？',
        npcLinePinyin:
          'Miànshìguān zhǔyào wènle nǐ nǎxiē wèntí? Nǐ juéde zìjǐ zuì dà de yōushì shì shénme?',
        npcLineVi:
          'Nhà tuyển dụng chủ yếu hỏi con những vấn đề gì? Con thấy ưu thế lớn nhất của mình là gì?',
        contextHintVi:
          'Nêu rõ nội dung câu hỏi và dùng cấu trúc “不仅……而且……” để khẳng định năng lực học hỏi cùng khả năng giao tiếp tiếng Trung trôi chảy.',
        choices: [
          {
            id: 'hsk4-b15-t2-c1',
            textZh:
              '他们主要考察我的专业能力和团队合作，我觉得自己不仅学习能力强，而且会用中文流畅沟通，这是很大的优势。',
            pinyin:
              'Tāmen zhǔyào kǎochá wǒ de zhuānyè nénglì hé tuánduì hézuò, wǒ juéde zìjǐ bùjǐn xuéxí nénglì qiáng, érqiě huì yòng Zhōngwén liúchàng gōutōng, zhè shì hěn dà de yōushì.',
            meaningVi:
              'Họ chủ yếu đánh giá năng lực chuyên môn và làm việc nhóm, con thấy bản thân không chỉ có khả năng học hỏi tốt mà còn giao tiếp tiếng Trung lưu loát, đây là ưu thế rất lớn.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '分析得很清楚！现在懂专业又会外语的复合型人才最吃香了！',
            npcReplyPinyin:
              'Fēnxī de hěn qīngchu! Xiànzài dǒng zhuānyè yòu huì wàiyǔ de fùhéxíng réncái zuì chīxiāng le!',
            npcReplyVi:
              'Phân tích rất rõ ràng! Giờ nhân sự vừa giỏi chuyên môn vừa thông thạo ngoại ngữ là được săn đón nhất đấy!',
            feedbackVi:
              'Tự tin và thuyết phục! Cấu trúc “不仅……而且……” chuẩn mực HSK 4.',
          },
          {
            id: 'hsk4-b15-t2-c2',
            textZh: '我最大的优势就是喜欢迟到和早退。',
            pinyin: 'Wǒ zuì dà de yōushì jiùshì xǐhuan chídào hé zǎotuì.',
            meaningVi:
              'Ưu thế lớn nhất của con chính là thích đi muộn và về sớm.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '这哪是优势，这叫缺点！面试时可千万别开这种玩笑！',
            npcReplyPinyin:
              'Zhè nǎ shì yōushì, zhè jiào quēdiǎn! Miànshì shí kě qiānwàn bié kāi zhèzhǒng wánxiào!',
            npcReplyVi:
              'Đấy đâu phải ưu điểm, đó là khuyết điểm! Lúc phỏng vấn tuyệt đối đừng đùa kiểu đó nhé!',
            feedbackVi:
              'Câu đùa phản tác dụng trong bối cảnh chia sẻ nghiêm túc về năng lực nghề nghiệp.',
          },
          {
            id: 'hsk4-b15-t2-c3',
            textZh: '面试官只问我中午吃了几碗米饭。',
            pinyin: 'Miànshìguān zhǐ wèn wǒ zhōngwǔ chīle jǐ wǎn mǐfàn.',
            meaningVi:
              'Nhà tuyển dụng chỉ hỏi buổi trưa con ăn mấy bát cơm thôi ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '科技公司面试怎么可能只问吃几碗饭？你好好跟爸说说正事吧！',
            npcReplyPinyin:
              'Kējì gōngsī miànshì zěnme kěnéng zhǐ wèn chī jǐ wǎn fàn? Nǐ hǎohāo gēn bà shuōshuo zhèngshì ba!',
            npcReplyVi:
              'Công ty công nghệ phỏng vấn làm sao chỉ hỏi ăn mấy bát cơm được? Kể chuyện nghiêm túc với bố đi con!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi câu hỏi về nội dung phỏng vấn.',
          },
        ],
      },
      {
        id: 'hsk4-b15-t3',
        npcLineZh:
          '不管最后有没有被录用，这次应聘都是一次宝贵的经验，什么时候出结果？',
        npcLinePinyin:
          'Bùguǎn zuìhòu yǒu méiyǒu bèi lùyòng, zhè cì yìngpìn dōu shì yí cì bǎoguì de jīngyàn, shénme shíhou chū jiéguǒ?',
        npcLineVi:
          'Dù cuối cùng có được tuyển dụng hay không, lần ứng tuyển này cũng là một kinh nghiệm quý báu, bao giờ có kết quả thế con?',
        contextHintVi:
          'Báo rõ lịch nhận email thông báo, cảm ơn bố động viên và khẳng định tâm thế luôn tiếp tục nâng cao bản thân.',
        choices: [
          {
            id: 'hsk4-b15-t3-c1',
            textZh:
              '他们说三天内会发邮件通知。谢谢爸的鼓励，不管结果如何，我都会继续提升自己！',
            pinyin:
              'Tāmen shuō sān tiān nèi huì fā yóujiàn tōngzhī. Xièxie bà de gǔlì, bùguǎn jiéguǒ rúhé, wǒ dōu huì jìxù tíshēng zìjǐ!',
            meaningVi:
              'Họ nói trong vòng ba ngày sẽ gửi email thông báo ạ. Cảm ơn bố đã động viên, bất kể kết quả thế nào con cũng sẽ tiếp tục hoàn thiện bản thân!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '说得好！爸爸相信你的实力，咱们静候佳音！',
            npcReplyPinyin:
              'Shuō de hǎo! Bàba xiāngxìn nǐ de shílì, zánmen jìnghòu-jiāyīn!',
            npcReplyVi:
              'Nói hay lắm! Bố tin vào năng lực của con, nhà mình cùng chờ tin vui nhé!',
            feedbackVi:
              'Tâm thế vững vàng, biết ơn và dùng chuẩn cấu trúc “不管结果如何，我都会……”.',
          },
          {
            id: 'hsk4-b15-t3-c2',
            textZh: '如果没录用，我这辈子再也不找工作了。',
            pinyin:
              'Rúguǒ méi lùyòng, wǒ zhè bèizi zài yě bù zhǎo gōngzuò le.',
            meaningVi:
              'Nếu không được tuyển dụng, cả đời này con sẽ không bao giờ đi tìm việc nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '一次失败就一蹶不振，哪像个有担当的年轻人？振作起来！',
            npcReplyPinyin:
              'Yí cì shībài jiù yìjué-búzhèn, nǎ xiàng ge yǒu dāndāng de niánqīngrén? Zhènzuò qǐlái!',
            npcReplyVi:
              'Mới một lần thất bại đã gục ngã sao giống thanh niên có bản lĩnh được? Phải vững vàng lên con!',
            feedbackVi:
              'Phản ứng tiêu cực cực đoan, thiếu bản lĩnh trước kết quả phỏng vấn.',
          },
          {
            id: 'hsk4-b15-t3-c3',
            textZh: '他们说一百年以后再通知我。',
            pinyin: 'Tāmen shuō yìbǎi nián yǐhòu zài tōngzhī wǒ.',
            meaningVi: 'Họ nói một trăm năm nữa mới thông báo cho con ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '一百年以后？那时候公司还在不在都不知道呢，哈哈别贫嘴了！',
            npcReplyPinyin:
              'Yìbǎi nián yǐhòu? Nà shíhou gōngsī hái zài bu zài dōu bù zhīdào ne, hāhā bié pínzuǐ le!',
            npcReplyVi:
              'Một trăm năm nữa á? Lúc đó công ty còn hay không còn chưa biết nữa là, haha đừng nói đùa nữa!',
            feedbackVi:
              'Câu trả lời lạc quẻ, không trả lời đúng mốc thời gian nhận kết quả.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 5 — HSK 4 Hạ · Bài 16 (Bạn gái × Ở khu vui chơi)
  // ===========================================================================
  {
    id: 'hsk4_b16_ban_gai_khu_vui_choi',
    titleVi: 'Xoay sở khi kế hoạch hẹn hò bị mưa phá vỡ',
    titleZh: '在游乐园遇到计划赶不上变化',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 Hạ · Bài 16 (计划赶不上变化)',
    targetVocab: [
      { hanzi: '计划赶不上变化', pinyin: 'jìhuà gǎnbushàng biànhuà', meaningVi: 'kế hoạch không theo kịp thay đổi' },
      { hanzi: '临时', pinyin: 'línshí', meaningVi: 'đột xuất / tạm thời' },
      { hanzi: '调整', pinyin: 'tiáozhěng', meaningVi: 'điều chỉnh' },
      { hanzi: '心态', pinyin: 'xīntài', meaningVi: 'tâm thái' },
      { hanzi: '精彩', pinyin: 'jīngcǎi', meaningVi: 'đặc sắc' },
    ],
    npcId: 'ban_gai',
    locationId: 'khu_vui_choi',
    unlockExpCost: 60,
    rewardExp: 60,
    introVi:
      'Hai bạn háo hức hẹn nhau đi tàu lượn siêu tốc ở khu vui chơi, ai ngờ trời đổ mưa rào đột ngột khiến trò chơi ngoài trời phải đóng cửa. Hãy khéo léo xoay chuyển tình thế theo HSK 4 Bài 16 nhé!',
    turns: [
      {
        id: 'hsk4-b16-t1',
        npcLineZh:
          '真倒霉！我们好不容易计划好今天来游乐园玩过山车，结果突然下大雨，室外项目临时关闭了……',
        npcLinePinyin:
          'Zhēn dǎoméi! Wǒmen hǎobùróngyì jìhuàhǎo jīntiān lái yóulèyuán wán guòshānchē, jiéguǒ tūrán xià dàyǔ, shìwài xiàngmù línshí guānbì le……',
        npcLineVi:
          'Xui thật đấy! Mình khó khăn lắm mới lên kế hoạch hôm nay đến công viên chơi tàu lượn siêu tốc, kết quả tự nhiên mưa to làm khu ngoài trời tạm đóng cửa rồi…',
        contextHintVi:
          'An ủi bạn gái bằng câu Bài 16 “计划赶不上变化”, giữ tâm thái tích cực (“调整好心态”) và gợi ý chuyển sang khu vui chơi trong nhà thật thú vị (“精彩”).',
        choices: [
          {
            id: 'hsk4-b16-t1-c1',
            textZh:
              '别难过呀，俗话说“计划赶不上变化”嘛！只要调整好心态，咱们换去室内电玩城和热饮店，一样能玩得很精彩！',
            pinyin:
              'Bié nánguò ya, súhuà shuō “jìhuà gǎnbushàng biànhuà” ma! Zhǐyào tiáozhěnghǎo xīntài, zánmen huàn qù shìnèi diànwánchéng hé rèyǐndiàn, yíyàng néng wán de hěn jīngcǎi!',
            meaningVi:
              'Đừng buồn nhé, tục ngữ nói “kế hoạch không theo kịp thay đổi” mà! Chỉ cần điều chỉnh tâm trạng thật tốt, mình đổi sang khu game trong nhà và tiệm đồ uống nóng, vẫn chơi cực kỳ vui luôn!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '噗，本来还挺郁闷的，被你这么一安慰马上就不难过啦！电玩城抓娃娃我也超喜欢的！',
            npcReplyPinyin:
              'Pū, běnlái hái tǐng yùmèn de, bèi nǐ zhème yì ānwèi mǎshàng jiù bù nánguò la! Diànwánchéng zhuā wáwa wǒ yě chāo xǐhuan de!',
            npcReplyVi:
              'Phì, vốn đang hơi chán mà được anh an ủi một câu hết buồn ngay luôn! Gắp thú ở khu game trong nhà em cũng mê lắm!',
            feedbackVi:
              'Tuyệt đỉnh ứng xử! Bám trọn Bài 16 “计划赶不上变化” cùng “调整、心态、精彩”, cứu trọn bầu không khí buổi hẹn.',
          },
          {
            id: 'hsk4-b16-t1-c2',
            textZh: '都怪你非要选今天出门，现在淋成落汤鸡了吧！',
            pinyin:
              'Dōu guài nǐ fēiyào xuǎn jīntiān chūmén, xiànzài línchéng luòtāngjī le ba!',
            meaningVi:
              'Tại em cứ nhất quyết đòi đi hôm nay, giờ ướt như chuột lột rồi thấy chưa!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '天要下雨我怎么控制得了呀？本来就扫兴，你还反过来怪我！',
            npcReplyPinyin:
              'Tiān yào xiàyǔ wǒ zěnme kòngzhì de liǎo ya? Běnlái jiù sǎoxìng, nǐ hái fǎn guòlái guài wǒ!',
            npcReplyVi:
              'Trời mưa sao em điều khiển nổi chứ? Vốn đã tụt hứng rồi mà anh còn quay sang trách em!',
            feedbackVi:
              'Đổ lỗi vì thời tiết phá hỏng ngay bầu không khí buổi hẹn hò.',
          },
          {
            id: 'hsk4-b16-t1-c3',
            textZh: '没关系，咱们就在大雨里站三个小时吧。',
            pinyin: 'Méi guānxi, zánmen jiù zài dàyǔ lǐ zhàn sān gè xiǎoshí ba.',
            meaningVi:
              'Không sao đâu, mình cứ đứng ngoài mưa to ba tiếng đồng hồ đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '在大雨里傻站三个小时？那是打算一起淋雨感冒吗？',
            npcReplyPinyin:
              'Zài dàyǔ lǐ shǎzhàn sān gè xiǎoshí? Nà shì dǎsuàn yìqǐ línyǔ gǎnmào ma?',
            npcReplyVi:
              'Đứng ngây ra giữa mưa to ba tiếng á? Anh định rủ em dầm mưa cảm lạnh chung à?',
            feedbackVi:
              'Đề xuất vô lý, chẳng giải quyết được tình huống gặp mưa.',
          },
        ],
      },
      {
        id: 'hsk4-b16-t2',
        npcLineZh:
          '你心态真好！那咱们临时调整计划，先去前面那家室内咖啡馆躲雨喝热可可，顺便拍几张雨景照好不好？',
        npcLinePinyin:
          'Nǐ xīntài zhēn hǎo! Nà zánmen línshí tiáozhěng jìhuà, xiān qù qiánmiàn nà jiā shìnèi kāfēiguǎn duǒyǔ hē rè kěkě, shùnbiàn pāi jǐ zhāng yǔjǐngzhào hǎo bu hǎo?',
        npcLineVi:
          'Tâm thái của anh tốt thật đấy! Vậy mình tạm điều chỉnh kế hoạch, vào quán cà phê trong nhà phía trước trú mưa uống ca cao nóng, tiện thể chụp vài tấm ảnh trời mưa nhé?',
        contextHintVi:
          'Hưởng ứng nhiệt tình kế hoạch mới và biến sự cố thời tiết thành một kỷ niệm lãng mạn, đáng nhớ.',
        choices: [
          {
            id: 'hsk4-b16-t2-c1',
            textZh:
              '太赞了！雨天的游乐园灯光倒映在地上特别浪漫，说不定这次意外的安排比原计划还难忘呢！',
            pinyin:
              'Tài zàn le! Yǔtiān de yóulèyuán dēngguāng dàoyìng zài dìshang tèbié làngmàn, shuōbudìng zhè cì yìwài de ānpái bǐ yuán jìhuà hái nánwàng ne!',
            meaningVi:
              'Quá đỉnh luôn! Đèn khu vui chơi ngày mưa phản chiếu trên mặt đất lãng mạn cực kỳ, biết đâu lịch trình bất ngờ này còn khó quên hơn cả kế hoạch ban đầu nữa!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哇，被你这么一形容，我反而觉得今天下雨挺浪漫的了！快走快走！',
            npcReplyPinyin:
              'Wa, bèi nǐ zhème yì xíngróng, wǒ fǎn’ér juéde jīntiān xiàyǔ tǐng làngmàn de le! Kuài zǒu kuài zǒu!',
            npcReplyVi:
              'Oa, nghe anh miêu tả xong em ngược lại còn thấy hôm nay trời mưa lãng mạn nữa đấy! Đi mau đi mau!',
            feedbackVi:
              'Quá tinh tế! Biến một sự cố ngoài dự kiến thành khoảnh khắc lãng mạn khó quên.',
          },
          {
            id: 'hsk4-b16-t2-c2',
            textZh: '喝咖啡太无聊了，我要自己打车回家。',
            pinyin: 'Hē kāfēi tài wúliáo le, wǒ yào zìjǐ dǎchē huíjiā.',
            meaningVi: 'Uống cà phê chán chết đi được, anh tự bắt taxi về nhà đây.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '你把我一个人扔在游乐园自己回家？真不敢相信你会这么说！',
            npcReplyPinyin:
              'Nǐ bǎ wǒ yígè rén rēng zài yóulèyuán zìjǐ huíjiā? Zhēn bù gǎn xiāngxìn nǐ huì zhème shuō!',
            npcReplyVi:
              'Anh bỏ em một mình ở khu vui chơi để tự về á? Không thể tin nổi anh lại nói thế!',
            feedbackVi:
              'Bỏ về giữa chừng khi bạn gái đang vui vẻ gợi ý phương án thay thế là cực kỳ tệ.',
          },
          {
            id: 'hsk4-b16-t2-c3',
            textZh: '咖啡馆里应该有卖新鲜猪肉的。',
            pinyin: 'Kāfēiguǎn lǐ yīnggāi yǒu mài xīnxiān zhūròu de.',
            meaningVi: 'Trong quán cà phê chắc có bán thịt lợn tươi đấy.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '咖啡馆里卖的明明是咖啡和甜点呀，你想买猪肉得去菜市场！',
            npcReplyPinyin:
              'Kāfēiguǎn lǐ mài de míngmíng shì kāfēi hé tiándiǎn ya, nǐ xiǎng mǎi zhūròu děi qù càishìchǎng!',
            npcReplyVi:
              'Quán cà phê bán cà phê với bánh ngọt chứ, muốn mua thịt lợn phải ra chợ!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi bối cảnh vào quán cà phê trú mưa.',
          },
        ],
      },
      {
        id: 'hsk4-b16-t3',
        npcLineZh: '跟你在一起，就算计划被打乱，我也觉得特别开心！',
        npcLinePinyin:
          'Gēn nǐ zài yìqǐ, jiùsuàn jìhuà bèi dǎluàn, wǒ yě juéde tèbié kāixīn!',
        npcLineVi:
          'Ở bên anh, cho dù kế hoạch bị đảo lộn hết, em vẫn thấy cực kỳ hạnh phúc!',
        contextHintVi:
          'Đáp lại thật ngọt ngào và chu đáo nghiêng ô che mưa cho bạn gái.',
        choices: [
          {
            id: 'hsk4-b16-t3-c1',
            textZh:
              '因为去哪儿不重要，重要的是陪在身边的人是你！走吧，伞往你那边倾斜一点儿，别淋湿了。',
            pinyin:
              'Yīnwèi qù nǎr bú zhòngyào, zhòngyào de shì péi zài shēnbiān de rén shì nǐ! Zǒu ba, sǎn wǎng nǐ nàbiān qīngxié yìdiǎnr, bié línshī le.',
            meaningVi:
              'Vì đi đâu không quan trọng, quan trọng là người ở bên cạnh anh chính là em! Đi thôi, anh nghiêng ô sang phía em một chút kẻo bị ướt nhé.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '哎呀，你的肩膀都快淋湿啦，快靠过来点儿，咱们一起打这把伞！',
            npcReplyPinyin:
              'Āiyā, nǐ de jiānbǎng dōu kuài línshī la, kuài kào guòlái diǎnr, zánmen yìqǐ dǎ zhè bǎ sǎn!',
            npcReplyVi:
              'Ôi, vai anh sắp ướt rồi kìa, mau xích lại gần chút, hai đứa cùng che chung chiếc ô này nhé!',
            feedbackVi:
              'Ngọt ngào chạm đỉnh cảm xúc! Vừa sâu sắc vừa tinh tế trong từng hành động nhỏ.',
          },
          {
            id: 'hsk4-b16-t3-c2',
            textZh: '行了别说了，快点儿走，我鞋都湿了。',
            pinyin: 'Xíng le bié shuō le, kuàidiǎnr zǒu, wǒ xié dōu shī le.',
            meaningVi: 'Thôi đừng nói nữa, đi nhanh lên, giày anh ướt hết rồi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '好不容易有点儿浪漫气氛，一下全被你破坏光了……',
            npcReplyPinyin:
              'Hǎobùróngyì yǒu diǎnr làngmàn qìfēn, yíxià quán bèi nǐ pòhuài guāng le……',
            npcReplyVi:
              'Khó khăn lắm mới có chút không khí lãng mạn, tự nhiên bị anh phá sạch luôn…',
            feedbackVi:
              'Cách nói cộc cằn làm bạn gái hụt hẫng ngay khoảnh khắc tình cảm nhất.',
          },
          {
            id: 'hsk4-b16-t3-c3',
            textZh: '雨伞是用来当筷子吃饭的。',
            pinyin: 'Yǔsǎn shì yònglái dāng kuàizi chīfàn de.',
            meaningVi: 'Ô che mưa dùng để làm đũa ăn cơm.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '拿雨伞当筷子？你这是又在讲什么无厘头冷笑话呀！',
            npcReplyPinyin:
              'Ná yǔsǎn dāng kuàizi? Nǐ zhè shì yòu zài jiǎng shénme wúlítóu lěngxiàohua ya!',
            npcReplyVi:
              'Lấy ô làm đũa á? Anh lại kể chuyện cười nhạt vô nghĩa gì nữa thế!',
            feedbackVi:
              'Câu nói vô nghĩa, phá vỡ mạch cảm xúc cuộc trò chuyện.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 6 — HSK 4 Hạ · Bài 17 (Anh trai × Ở công viên)
  // ===========================================================================
  {
    id: 'hsk4_b17_anh_cong_vien',
    titleVi: 'Chạy bộ buổi chiều cùng anh trai ở công viên',
    titleZh: '和哥哥在公园跑步聊健康',
    level: 'HSK4',
    difficulty: 'medium',
    lessonRef: 'HSK 4 Hạ · Bài 17 (运动让我更健康)',
    targetVocab: [
      { hanzi: '坚持', pinyin: 'jiānchí', meaningVi: 'kiên trì' },
      { hanzi: '精力', pinyin: 'jīnglì', meaningVi: 'tinh lực / năng lượng' },
      { hanzi: '热身', pinyin: 'rèshēn', meaningVi: 'khởi động' },
      { hanzi: '改善', pinyin: 'gǎishàn', meaningVi: 'cải thiện' },
      { hanzi: '睡眠', pinyin: 'shuìmián', meaningVi: 'giấc ngủ' },
      { hanzi: '健康', pinyin: 'jiànkāng', meaningVi: 'khỏe mạnh' },
    ],
    npcId: 'anh',
    locationId: 'cong_vien',
    unlockExpCost: 60,
    rewardExp: 60,
    introVi:
      'Gặp anh trai khi đang chạy bộ buổi chiều trong công viên, anh ấy bất ngờ trước năng lượng tích cực của bạn và muốn tập theo. Hãy chia sẻ bí quyết rèn luyện khoa học (HSK 4 Bài 17) nhé!',
    turns: [
      {
        id: 'hsk4-b17-t1',
        npcLineZh:
          '哇，最近看你每周都坚持来公园跑步，气色比以前好多了！运动真的有这么大变化吗？',
        npcLinePinyin:
          'Wa, zuìjìn kàn nǐ měizhōu dōu jiānchí lái gōngyuán pǎobù, qìsè bǐ yǐqián hǎo duō le! Yùndòng zhēn de yǒu zhème dà biànhuà ma?',
        npcLineVi:
          'Oa, dạo này thấy em tuần nào cũng kiên trì ra công viên chạy bộ, sắc mặt đẹp hơn trước nhiều! Vận động thực sự mang lại thay đổi lớn thế sao?',
        contextHintVi:
          'Bám đúng Bài 17 “运动让我更健康” và dùng “不仅……连……” kết hợp các từ “坚持、精力、睡眠、改善”.',
        choices: [
          {
            id: 'hsk4-b17-t1-c1',
            textZh:
              '变化太大了！坚持运动让我更健康，不仅白天精力更充沛，连晚上的睡眠质量也明显改善了！',
            pinyin:
              'Biànhuà tài dà le! Jiānchí yùndòng ràng wǒ gèng jiànkāng, bùjǐn báitiān jīnglì gèng chōngpèi, lián wǎnshang de shuìmián zhìliàng yě míngxiǎn gǎishàn le!',
            meaningVi:
              'Thay đổi lớn lắm anh ạ! Kiên trì vận động giúp em khỏe mạnh hơn, không chỉ ban ngày tràn đầy năng lượng mà ngay cả chất lượng giấc ngủ ban đêm cũng cải thiện rõ rệt!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '听得我都心动了！我最近天天加班熬夜，正需要改善一下睡眠和精力呢！',
            npcReplyPinyin:
              'Tīng de wǒ dōu xīndòng le! Wǒ zuìjìn tiāntiān jiābān áoyè, zhèng xūyào gǎishàn yíxià shuìmián hé jīnglì ne!',
            npcReplyVi:
              'Nghe mà anh cũng thấy hào hứng luôn! Dạo này anh tăng ca thức đêm suốt, đúng là đang cần cải thiện giấc ngủ với năng lượng đây!',
            feedbackVi:
              'Đỉnh cao từ vựng Bài 17! Ghép tự nhiên toàn bộ từ khóa “坚持、健康、精力、睡眠、改善” trong một câu mạch lạc.',
          },
          {
            id: 'hsk4-b17-t1-c2',
            textZh: '跑步让我每天只想吃十碗冰淇淋，根本不想睡觉。',
            pinyin:
              'Pǎobù ràng wǒ měitiān zhǐ xiǎng chī shí wǎn bīngqílín, gēnběn bù xiǎng shuìjiào.',
            meaningVi:
              'Chạy bộ khiến em ngày nào cũng chỉ muốn ăn mười bát kem, hoàn toàn không muốn ngủ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '每天吃十碗冰淇淋还不睡觉？那越跑身体岂不是越差啦！',
            npcReplyPinyin:
              'Měitiān chī shí wǎn bīngqílín hái bú shuìjiào? Nà yuè pǎo shēntǐ qǐbúshì yuè chà la!',
            npcReplyVi:
              'Ngày nào cũng ăn 10 bát kem lại không ngủ á? Thế càng chạy sức khỏe chẳng càng yếu đi sao!',
            feedbackVi:
              'Lạc đề và trái ngược với lợi ích sức khỏe của việc chạy bộ.',
          },
          {
            id: 'hsk4-b17-t1-c3',
            textZh: '我只是随便走走，你别大惊小怪的。',
            pinyin: 'Wǒ zhǐshì suíbiàn zǒuzou, nǐ bié dàjīng-xiǎoguài de.',
            meaningVi: 'Em chỉ đi dạo linh tinh thôi, anh đừng làm quá lên.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '嘿，我夸你状态好呢，怎么还被你说成大惊小怪啦？',
            npcReplyPinyin:
              'Hēi, wǒ kuā nǐ zhuàngtài hǎo ne, zěnme hái bèi nǐ shuōchéng dàjīng-xiǎoguài la?',
            npcReplyVi:
              'Này, anh đang khen em phong độ tốt mà, sao lại bảo anh làm quá?',
            feedbackVi:
              'Cộc lốc trước lời khen nhiệt tình của anh trai.',
          },
        ],
      },
      {
        id: 'hsk4-b17-t2',
        npcLineZh:
          '我也想跟着你练，但每次跑两步就气喘吁吁的，有什么给新手的建议吗？',
        npcLinePinyin:
          'Wǒ yě xiǎng gēnzhe nǐ liàn, dàn měicì pǎo liǎng bù jiù qìchuǎn-xūxū de, yǒu shénme gěi xīnshǒu de jiànyì ma?',
        npcLineVi:
          'Anh cũng muốn tập theo em, nhưng mỗi lần chạy vài bước là thở hổn hển rồi, có lời khuyên nào cho người mới không?',
        contextHintVi:
          'Đưa lời khuyên khoa học cho người mới: đừng ham chạy nhanh, phải “热身” (khởi động) kỹ trước rồi chạy chậm từng bước để dễ “坚持”.',
        choices: [
          {
            id: 'hsk4-b17-t2-c1',
            textZh:
              '刚开始别追求速度，跑步前一定要先热身，然后慢跑十五分钟，循序渐进才容易坚持下来。',
            pinyin:
              'Gāng kāishǐ bié zhuīqiú sùdù, pǎobù qián yídìng yào xiān rèshēn, ránhòu mànpǎo shíwǔ fēnzhōng, xúnxù-jiànjìn cái róngyì jiānchí xialái.',
            meaningVi:
              'Lúc mới bắt đầu đừng chạy theo tốc độ, trước khi chạy nhất định phải khởi động kỹ, sau đó chạy chậm 15 phút, tăng dần từng bước thì mới dễ kiên trì được.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '原来如此！我以前一上来就瞎跑，也没热身，难怪每次五分钟就受不了！',
            npcReplyPinyin:
              'Yuánlái rúcǐ! Wǒ yǐqián yì shànglái jiù xiāpǎo, yě méi rèshēn, nánguài měicì wǔ fēnzhōng jiù shòu bu liǎo!',
            npcReplyVi:
              'Hóa ra là thế! Trước đây anh vừa vào đã cắm đầu chạy lại không khởi động, thảo nào lần nào cũng 5 phút là chịu thua!',
            feedbackVi:
              'Lời khuyên cực kỳ khoa học và thực tế! Thành ngữ “循序渐进” (tuần tự tiến bước) cùng “热身、坚持” rất chuẩn mực.',
          },
          {
            id: 'hsk4-b17-t2-c2',
            textZh: '你第一天就应该直接冲刺跑二十公里，受不了就别练了。',
            pinyin:
              'Nǐ dì-yī tiān jiù yīnggāi zhíjiē chōngcì pǎo èrshí gōnglǐ, shòu bu liǎo jiù bié liàn le.',
            meaningVi:
              'Ngày đầu tiên anh phải chạy nước rút luôn 20 cây số, không chịu được thì nghỉ tập đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '第一天就冲刺二十公里？你这是想让你哥直接躺进医院呀！',
            npcReplyPinyin:
              'Dì-yī tiān jiù chōngcì èrshí gōnglǐ? Nǐ zhè shì xiǎng ràng nǐ gē zhíjiē tǎngjìn yīyuàn ya!',
            npcReplyVi:
              'Ngày đầu đã chạy nước rút 20 km á? Em muốn anh trai nhập viện luôn hay sao?',
            feedbackVi:
              'Phản khoa học, dễ gây chấn thương cho người mới tập.',
          },
          {
            id: 'hsk4-b17-t2-c3',
            textZh: '跑步之前千万不要喝水，要吃两斤辣椒。',
            pinyin:
              'Pǎobù zhīqián qiānwàn búyào hēshuǐ, yào chī liǎng jīn làjiāo.',
            meaningVi:
              'Trước khi chạy tuyệt đối không được uống nước, phải ăn hai cân ớt.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '吃两斤辣椒再去跑步？胃都要烧着了吧，你别拿哥哥开玩笑！',
            npcReplyPinyin:
              'Chī liǎng jīn làjiāo zài qù pǎobù? Wèi dōu yào shāozháo le ba, nǐ bié ná gēge kāi wánxiào!',
            npcReplyVi:
              'Ăn hai cân ớt rồi đi chạy á? Dạ dày cháy luôn mất, đừng trêu anh kiểu đó!',
            feedbackVi:
              'Lời khuyên vô lý, hoàn toàn trái ngược với kiến thức thể thao.',
          },
        ],
      },
      {
        id: 'hsk4-b17-t3',
        npcLineZh:
          '听起来很科学！那从明天傍晚开始，咱们兄弟俩一起打卡跑步，互相监督怎么样？',
        npcLinePinyin:
          'Tīng qǐlái hěn kēxué! Nà cóng míngtiān bàngwǎn kāishǐ, zánmen xiōngdì liǎ yìqǐ dǎkǎ pǎobù, hùxiāng jiāndū zěnmeyàng?',
        npcLineVi:
          'Nghe rất khoa học đấy! Vậy từ chiều tối mai, hai anh em mình cùng điểm danh chạy bộ, đốc thúc lẫn nhau được không?',
        contextHintVi:
          'Chốt kèo ngay với “一言为定” và khích lệ hai anh em cùng kiên trì (“坚持”) để ngày càng khỏe mạnh (“健康”).',
        choices: [
          {
            id: 'hsk4-b17-t3-c1',
            textZh:
              '一言为定！有哥一起互相监督，咱们肯定能长期坚持下去，越来越健康！',
            pinyin:
              'Yìyán-wéidìng! Yǒu gē yìqǐ hùxiāng jiāndū, zánmen kěndìng néng chángqī jiānchí xiaqù, yuèláiyuè jiànkāng!',
            meaningVi:
              'Chốt vậy nhé! Có anh cùng đốc thúc lẫn nhau, hai anh em mình chắc chắn sẽ kiên trì được lâu dài và ngày càng khỏe mạnh!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '好！明天傍晚六点公园门口见，谁迟到谁请喝运动饮料！',
            npcReplyPinyin:
              'Hǎo! Míngtiān bàngwǎn liù diǎn gōngyuán ménkǒu jiàn, shuí chídào shuí qǐng hē yùndòng yǐnliào!',
            npcReplyVi:
              'Chốt! 6 giờ chiều mai gặp ở cổng công viên, ai đến muộn mời nước thể thao nhé!',
            feedbackVi:
              'Nhiệt huyết, gắn kết tình anh em và dùng chuẩn “坚持下去、越来越健康”!',
          },
          {
            id: 'hsk4-b17-t3-c2',
            textZh: '算了吧，你肯定坚持不了两天就放弃。',
            pinyin: 'Suànle ba, nǐ kěndìng jiānchí bu liǎo liǎng tiān jiù fàngqì.',
            meaningVi:
              'Thôi bỏ đi, anh chắc chắn không kiên trì nổi hai ngày là bỏ cuộc ngay.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '嘿，还没开始跑呢你就拆我台！行，那我自己练给你看！',
            npcReplyPinyin:
              'Hēi, hái méi kāishǐ pǎo ne nǐ jiù chāi wǒ tái! Xíng, nà wǒ zìjǐ liàn gěi nǐ kàn!',
            npcReplyVi:
              'Này, chưa chạy mà em đã dập tắt ý chí anh rồi! Được, để anh tự tập cho em xem!',
            feedbackVi:
              'Dập tắt tinh thần quyết tâm rèn luyện của anh trai.',
          },
          {
            id: 'hsk4-b17-t3-c3',
            textZh: '打卡的意思是把银行卡扔进公园里。',
            pinyin: 'Dǎkǎ de yìsi shì bǎ yínhángkǎ rēngjìn gōngyuán lǐ.',
            meaningVi: 'Điểm danh (打卡) nghĩa là ném thẻ ngân hàng vào công viên.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，“打卡”是每天坚持记录习惯的意思，谁把银行卡往公园里扔呀！',
            npcReplyPinyin:
              'Hāhā, “dǎkǎ” shì měitiān jiānchí jìlù xíguàn de yìsi, shuí bǎ yínhángkǎ wǎng gōngyuán lǐ rēng ya!',
            npcReplyVi:
              'Haha, “打卡” là ghi nhận duy trì thói quen mỗi ngày chứ ai lại ném thẻ ngân hàng ra công viên!',
            feedbackVi:
              'Hiểu sai nghĩa từ thông dụng “打卡” (check-in / duy trì thói quen).',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 7 — HSK 4 Hạ · Bài 18 (Tài xế Taxi × Ở trên xe) — MỨC KHÓ
  // ===========================================================================
  {
    id: 'hsk4_b18_taxi_tren_xe',
    titleVi: 'Bàn với bác tài về công nghệ thay đổi cuộc sống',
    titleZh: '在车上和司机聊科技改变生活',
    level: 'HSK4',
    difficulty: 'hard',
    lessonRef: 'HSK 4 Hạ · Bài 18 (科技改变生活)',
    targetVocab: [
      { hanzi: '科技', pinyin: 'kējì', meaningVi: 'công nghệ' },
      { hanzi: '导航', pinyin: 'dǎoháng', meaningVi: 'định vị / dẫn đường' },
      { hanzi: '人工智能', pinyin: 'réngōng zhìnéng', meaningVi: 'trí tuệ nhân tạo (AI)' },
      { hanzi: '便利', pinyin: 'biànlì', meaningVi: 'tiện lợi' },
      { hanzi: '取代', pinyin: 'qǔdài', meaningVi: 'thay thế' },
      { hanzi: '安全', pinyin: 'ānquán', meaningVi: 'an toàn' },
    ],
    npcId: 'tai_xe_taxi',
    locationId: 'tren_xe',
    unlockExpCost: 80,
    rewardExp: 85,
    introVi:
      'Ngồi trên chuyến taxi giờ tan tầm, bác tài cảm thán về bản đồ định vị thông minh và băn khoăn liệu AI có thay thế nghề lái xe không. Hãy thảo luận sâu sắc, khách quan và đầy thấu cảm (HSK 4 Bài 18)!',
    turns: [
      {
        id: 'hsk4-b18-t1',
        npcLineZh:
          '以前我跑出租全靠脑子记路线，现在打开手机导航，哪条路堵车一清二楚，真是科技改变生活啊！',
        npcLinePinyin:
          'Yǐqián wǒ pǎo chūzū quán kào nǎozi jì lùxiàn, xiànzài dǎkāi shǒujī dǎoháng, nǎ tiáo lù dǔchē yìqīng-èrchǔ, zhēn shì kējì gǎibiàn shēnghuó a!',
        npcLineVi:
          'Trước đây bác chạy taxi toàn nhờ trí nhớ thuộc đường, giờ mở định vị điện thoại ra, đoạn nào tắc đường biết rành rọt, đúng là công nghệ thay đổi cuộc sống!',
        contextHintVi:
          'Đồng tình với nhận xét Bài 18 và mở rộng thêm những “便利” (tiện lợi) của gọi xe qua app và thanh toán không tiền mặt.',
        choices: [
          {
            id: 'hsk4-b18-t1-c1',
            textZh:
              '确实如此，师傅！除了智能导航，现在手机叫车、无现金支付也给乘客和司机带来了极大的便利。',
            pinyin:
              'Quèshí rúcǐ, shīfu! Chúle zhìnéng dǎoháng, xiànzài shǒujī jiàochē, wúxiànjīn zhīfù yě gěi chéngkè hé sījī dàiláile jídà de biànlì.',
            meaningVi:
              'Đúng thật là vậy ạ, bác tài! Ngoài định vị thông minh, giờ đặt xe qua điện thoại và thanh toán không tiền mặt cũng mang lại sự tiện lợi rất lớn cho cả hành khách lẫn tài xế.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '可不是嘛！不用天天备一兜零钱找补，订单也比以前好接多了！',
            npcReplyPinyin:
              'Kě búshì ma! Búyòng tiāntiān bèi yì dōu língqián zhǎobǔ, dìngdān yě bǐ yǐqián hǎojiē duō le!',
            npcReplyVi:
              'Chẳng phải sao! Không cần ngày nào cũng thủ cả túi tiền lẻ trả lại, nhận cuốc cũng dễ hơn trước nhiều!',
            feedbackVi:
              'Rất sâu sắc và tự nhiên! Vận dụng mượt mà “除了……也……” cùng từ khóa Bài 18 “导航、便利”.',
          },
          {
            id: 'hsk4-b18-t1-c2',
            textZh: '用导航的司机都是不认路的笨蛋，我根本不信任科技。',
            pinyin:
              'Yòng dǎoháng de sījī dōu shì bú rènlù de bèndàn, wǒ gēnběn bú xìnrèn kējì.',
            meaningVi:
              'Tài xế dùng định vị toàn là đồ ngốc không biết đường, cháu chẳng tin công nghệ chút nào.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '话不能这么说呀！导航是帮咱们避开拥堵的，用好工具怎么成笨蛋了？',
            npcReplyPinyin:
              'Huà bù néng zhème shuō ya! Dǎoháng shì bāng zánmen bìkāi yōngdǔ de, yònghǎo gōngjù zěnme chéng bèndàn le?',
            npcReplyVi:
              'Đừng nói vậy chứ! Định vị giúp tránh tắc đường, biết tận dụng công cụ sao lại gọi là ngốc được?',
            feedbackVi:
              'Xúc phạm bác tài và có góc nhìn cực đoan về công nghệ.',
          },
          {
            id: 'hsk4-b18-t1-c3',
            textZh: '科技进步以后，人类再也不需要坐车，直接飞着上班就行。',
            pinyin:
              'Kējì jìnbù yǐhòu, rénlèi zài yě bù xūyào zuòchē, zhíjiē fēizhe shàngbān jiù xíng.',
            meaningVi:
              'Sau khi công nghệ tiến bộ, loài người không cần đi xe nữa, cứ tự bay đi làm là được.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '哈哈，人类又没长翅膀，就算科技再发达也得靠交通工具呀！',
            npcReplyPinyin:
              'Hāhā, rénlèi yòu méi zhǎng chìbǎng, jiùsuàn kējì zài fādá yě děi kào jiāotōng gōngjù ya!',
            npcReplyVi:
              'Haha, con người đâu có mọc cánh, công nghệ phát triển đến mấy vẫn phải nhờ phương tiện giao thông chứ!',
            feedbackVi:
              'Phi thực tế, không phù hợp cuộc thảo luận thực tế về công nghệ đời sống.',
          },
        ],
      },
      {
        id: 'hsk4-b18-t2',
        npcLineZh:
          '不过听说现在有些城市开始试点自动驾驶了，我有时候也担心，将来人工智能会不会完全取代我们这些老司机？',
        npcLinePinyin:
          'Búguò tīngshuō xiànzài yǒuxiē chéngshì kāishǐ shìdiǎn zìdòng jiàshǐ le, wǒ yǒushíhou yě dānxīn, jiānglái réngōng zhìnéng huì bu huì wánquán qǔdài wǒmen zhèxiē lǎo sījī?',
        npcLineVi:
          'Nhưng nghe nói giờ một số thành phố bắt đầu thí điểm xe tự lái rồi, đôi lúc bác cũng lo sau này trí tuệ nhân tạo liệu có thay thế hoàn toàn những tài xế lâu năm như bọn bác không?',
        contextHintVi:
          'Thấu hiểu nỗi lo, phân tích cân bằng rằng công nghệ giúp tăng “安全” (an toàn) và hiệu suất, còn sự am hiểu đường xá và tình người của bác tài rất khó bị “取代” (thay thế).',
        choices: [
          {
            id: 'hsk4-b18-t2-c1',
            textZh:
              '我理解您的担心，但技术更多是辅助提高安全性和效率；像您这样懂路况、又热情有人情味的服务，机器很难完全取代！',
            pinyin:
              'Wǒ lǐjiě nín de dānxīn, dàn jìshù gèngduō shì fǔzhù tígāo ānquánxìng hé xiàolǜ; xiàng nín zhèyàng dǒng lùkuàng, yòu rèqíng yǒu rénqíngwèi de fúwù, jīqì hěn nán wánquán qǔdài!',
            meaningVi:
              'Cháu hiểu nỗi lo của bác, nhưng công nghệ phần nhiều là hỗ trợ nâng cao độ an toàn và hiệu suất; còn sự am hiểu đường xá và phong cách phục vụ nhiệt tình, ấm áp tình người như bác thì máy móc rất khó thay thế hoàn toàn!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '小伙子格局真大！有你这番话，我对未来更有信心啦，咱们老司机也得跟着时代一起升级服务！',
            npcReplyPinyin:
              'Xiǎohuǒzi géjú zhēn dà! Yǒu nǐ zhè fān huà, wǒ duì wèilái gèng yǒu xìnxīn la, zánmen lǎo sījī yě děi gēnzhe shídài yìqǐ shēngjí fúwù!',
            npcReplyVi:
              'Cháu trai tầm nhìn lớn thật! Nghe cháu phân tích xong bác thấy tự tin hơn vào tương lai rồi, tài xế tụi bác cũng sẽ nâng cấp dịch vụ theo thời đại!',
            feedbackVi:
              'Xuất sắc ở mức Khó! Vừa khách quan về vai trò “安全性” của AI, vừa trấn an cực kỳ tinh tế và tôn trọng nghề nghiệp của bác tài.',
          },
          {
            id: 'hsk4-b18-t2-c2',
            textZh: '肯定会全部取代的，您过两年就彻底失业了。',
            pinyin:
              'Kěndìng huì quánbù qǔdài de, nín guò liǎng nián jiù chèdǐ shīyè le.',
            meaningVi:
              'Chắc chắn sẽ thay thế hết thôi, qua hai năm nữa là bác thất nghiệp hoàn toàn luôn.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哎，你这话说得也太绝对太扎心了……',
            npcReplyPinyin: 'Āi, nǐ zhè huà shuō de yě tài juéduì tài zhāxīn le……',
            npcReplyVi: 'Chà, cháu nói thế vừa tuyệt đối quá vừa làm người ta chạnh lòng quá…',
            feedbackVi:
              'Tuy đúng ngữ pháp nhưng cực kỳ thiếu tinh tế và gây lo âu cho người nghe.',
          },
          {
            id: 'hsk4-b18-t2-c3',
            textZh: '人工智能是一种可以吃的健康蔬菜。',
            pinyin: 'Réngōng zhìnéng shì yìzhǒng kěyǐ chī de jiànkāng shūcài.',
            meaningVi:
              'Trí tuệ nhân tạo là một loại rau sạch có thể ăn được ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '人工智能是电脑和算法科技呀，怎么成健康蔬菜了？',
            npcReplyPinyin:
              'Réngōng zhìnéng shì diànnǎo hé suànfǎ kējì ya, zěnme chéng jiànkāng shūcài le?',
            npcReplyVi:
              'Trí tuệ nhân tạo là công nghệ máy tính và thuật toán mà, sao lại biến thành rau sạch được?',
            feedbackVi:
              'Hiểu sai hoàn toàn khái niệm “人工智能” (AI).',
          },
        ],
      },
      {
        id: 'hsk4-b18-t3',
        npcLineZh:
          '哈哈，听你这么分析我心里踏实多了！科技再发达，人与人之间的温度还是最珍贵的。',
        npcLinePinyin:
          'Hāhā, tīng nǐ zhème fēnxī wǒ xīnlǐ tāshi duō le! Kējì zài fādá, rén yǔ rén zhījiān de wēndù háishi zuì zhēnguì de.',
        npcLineVi:
          'Haha, nghe cháu phân tích thế bác yên tâm hẳn! Công nghệ có phát triển đến đâu thì sự ấm áp giữa người với người vẫn là quý giá nhất.',
        contextHintVi:
          'Tổng kết cuộc trò chuyện đầy ý nghĩa giữa hiệu quả công nghệ và tình người ấm áp, cảm ơn bác tài khi xuống xe.',
        choices: [
          {
            id: 'hsk4-b18-t3-c1',
            textZh:
              '您说得太对了！科技负责让生活更高效，人情味负责让旅途更温暖。谢谢师傅送我这一程！',
            pinyin:
              'Nín shuō de tài duì le! Kējì fùzé ràng shēnghuó gèng gāoxiào, rénqíngwèi fùzé ràng lǚtú gèng wēnnuǎn. Xièxie shīfu sòng wǒ zhè yì chéng!',
            meaningVi:
              'Bác nói quá đúng luôn! Công nghệ giúp cuộc sống hiệu quả hơn, còn tình người giúp hành trình thêm ấm áp. Cảm ơn bác tài đã chở cháu chuyến này ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '哈哈说得真有文采！下次打车希望还能接到你，一路顺风啊小伙子！',
            npcReplyPinyin:
              'Hāhā shuō de zhēn yǒu wéncǎi! Xiàcì dǎchē xīwàng hái néng jiēdào nǐ, yílù-shùnfēng a xiǎohuǒzi!',
            npcReplyVi:
              'Haha nói hay có văn采 quá! Lần sau gọi xe mong lại được đón cháu, thượng lộ bình an nhé chàng trai!',
            feedbackVi:
              'Cái kết quá đẳng cấp! Câu đối xứng “科技负责……，人情味负责……” chuẩn phong thái giao tiếp HSK 4 nâng cao.',
          },
          {
            id: 'hsk4-b18-t3-c2',
            textZh: '别讲大道理了，快找零钱让我下车。',
            pinyin: 'Bié jiǎng dàdàolǐ le, kuài zhǎo língqián ràng wǒ xiàchē.',
            meaningVi: 'Đừng nói đạo lý nữa, mau thối tiền lẻ để cháu xuống xe.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '好吧，到站了，请慢走。',
            npcReplyPinyin: 'Hǎo ba, dàozhàn le, qǐng mànzǒu.',
            npcReplyVi: 'Được rồi, tới nơi rồi, mời cậu đi cẩn thận.',
            feedbackVi:
              'Cộc cằn, làm tụt hẳn không khí trò chuyện rất hay trước đó.',
          },
          {
            id: 'hsk4-b18-t3-c3',
            textZh: '旅途的温度应该保持在一百度以上。',
            pinyin: 'Lǚtú de wēndù yīnggāi bǎochí zài yìbǎi dù yǐshàng.',
            meaningVi: 'Nhiệt độ của hành trình nên giữ trên 100 độ ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '一百度那是开水温度啦！我说的“温度”是指人与人之间的温暖和关怀呀！',
            npcReplyPinyin:
              'Yìbǎi dù nà shì kāishuǐ wēndù la! Wǒ shuō de “wēndù” shì zhǐ rén yǔ rén zhījiān de wēnnuǎn hé guānhuái ya!',
            npcReplyVi:
              '100 độ là nhiệt độ nước sôi rồi! Ý bác nói “温度” là sự ấm áp, quan tâm giữa người với người cơ mà!',
            feedbackVi:
              'Hiểu máy móc nghĩa đen từ “温度” (nhiệt độ) thay vì nghĩa bóng (sự ấm áp tình người).',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 8 — HSK 4 Hạ · Bài 19 & 20 (Em gái × Ở quán ăn) — MỨC KHÓ
  // ===========================================================================
  {
    id: 'hsk4_b19_20_em_gai_quan_an',
    titleVi: 'Chia sẻ với em gái về thói quen đọc & những tấm gương giỏi',
    titleZh: '在饭馆和妹妹聊榜样与阅读',
    level: 'HSK4',
    difficulty: 'hard',
    lessonRef: 'HSK 4 Hạ · Bài 19 & 20 (他们都很棒 / 看不完也读不完)',
    targetVocab: [
      { hanzi: '榜样', pinyin: 'bǎngyàng', meaningVi: 'tấm gương' },
      { hanzi: '敬佩', pinyin: 'jìngpèi', meaningVi: 'kính phục' },
      { hanzi: '收获', pinyin: 'shōuhuò', meaningVi: 'thu hoạch / gặt hái' },
      { hanzi: '视野', pinyin: 'shìyě', meaningVi: 'tầm nhìn' },
      { hanzi: '看不完也读不完', pinyin: 'kànbuwán yě dúbuwán', meaningVi: 'xem không hết đọc không hết' },
      { hanzi: '坚持', pinyin: 'jiānchí', meaningVi: 'kiên trì' },
    ],
    npcId: 'em_gai',
    locationId: 'quan_an',
    unlockExpCost: 80,
    rewardExp: 85,
    introVi:
      'Hai anh em đi ăn trưa ở quán quen, em gái hào hứng kể về bộ phim tài liệu vừa xem và băn khoăn vì kho tàng sách hay trên đời nhiều vô kể. Hãy chia sẻ góc nhìn sâu sắc (HSK 4 Bài 19 & 20) cùng em nhé!',
    turns: [
      {
        id: 'hsk4-b1920-t1',
        npcLineZh:
          '哥，我最近看了一部关于科研人员和普通劳动者的纪录片，觉得他们都在自己的领域默默付出，真的都很棒！',
        npcLinePinyin:
          'Gē, wǒ zuìjìn kànle yí bù guānyú kēyán rényuán hé pǔtōng láodòngzhě de jìlùpiàn, juéde tāmen dōu zài zìjǐ de lǐngyù mòmò fùchū, zhēn de dōu hěn bàng!',
        npcLineVi:
          'Anh ơi, gần đây em xem một bộ phim tài liệu về các nhà nghiên cứu khoa học và người lao động bình dị, thấy ai cũng âm thầm cống hiến trong lĩnh vực của mình, họ thật sự đều rất tuyệt!',
        contextHintVi:
          'Hưởng ứng câu Bài 19 “他们都很棒” và khẳng định dù làm nghề gì, chỉ cần tận tâm đều là “值得敬佩的榜样” (tấm gương đáng kính phục).',
        choices: [
          {
            id: 'hsk4-b1920-t1-c1',
            textZh:
              '是啊，他们都很棒！不管是科学家还是身边的普通人，只要认真把本职工作做好，都是值得我们敬佩的榜样。',
            pinyin:
              'Shì a, tāmen dōu hěn bàng! Bùguǎn shì kēxuéjiā háishi shēnbiān de pǔtōngrén, zhǐyào rènzhēn bǎ běnzhí gōngzuò zuòhǎo, dōu shì zhíde wǒmen jìngpèi de bǎngyàng.',
            meaningVi:
              'Đúng vậy, họ đều rất tuyệt! Dù là nhà khoa học hay những người bình thường quanh ta, chỉ cần làm thật tốt công việc của mình thì đều là tấm gương đáng để chúng ta kính phục.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '嗯！正是因为有这么多踏实努力的人，我们的社会才运转得这么好，我也要向他们学习！',
            npcReplyPinyin:
              'Ǹg! Zhèng shì yīnwèi yǒu zhème duō tāshi nǔlì de rén, wǒmen de shèhuì cái yùnzhuǎn de zhème hǎo, wǒ yě yào xiàng tāmen xuéxí!',
            npcReplyVi:
              'Vâng ạ! Chính nhờ có biết bao người nỗ lực bền bỉ như vậy mà xã hội mới vận hành tốt đẹp, em cũng muốn học theo họ!',
            feedbackVi:
              'Góc nhìn nhân văn và sâu sắc! Vận dụng hoàn hảo Bài 19 “他们都很棒” cùng “不管是……还是……” và “敬佩、榜样”.',
          },
          {
            id: 'hsk4-b1920-t1-c2',
            textZh: '普通劳动者有什么棒的？只有赚大钱的明星才值得学习。',
            pinyin:
              'Pǔtōng láodòngzhě yǒu shénme bàng de? Zhǐyǒu zhuàn dàqián de míngxīng cái zhíde xuéxí.',
            meaningVi:
              'Người lao động bình thường có gì mà giỏi? Chỉ có ngôi sao kiếm nhiều tiền mới đáng học tập.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '哥你怎么能这么看人呢？没有普通劳动者的付出，大家连干净的街道和饭菜都没有！',
            npcReplyPinyin:
              'Gē nǐ zěnme néng zhème kànrén ne? Méiyǒu pǔtōng láodòngzhě de fùchū, dàjiā lián gānjìng de jiēdào hé fàncài dōu méiyǒu!',
            npcReplyVi:
              'Sao anh lại đánh giá người khác như thế? Không có sự đóng góp của người lao động bình thường thì cả đường phố sạch đẹp hay bữa ăn ngon cũng chẳng có!',
            feedbackVi:
              'Quan điểm phiến diện, lệch giá trị sống và trái tinh thần Bài 19.',
          },
          {
            id: 'hsk4-b1920-t1-c3',
            textZh: '纪录片只能在菜市场里买到。',
            pinyin: 'Jìlùpiàn zhǐ néng zài càishìchǎng lǐ mǎidào.',
            meaningVi: 'Phim tài liệu chỉ có thể mua được ở chợ thôi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '菜市场卖的是蔬菜和肉呀，纪录片是在网上或电视上看的啦！',
            npcReplyPinyin:
              'Càishìchǎng mài de shì shūcài hé ròu ya, jìlùpiàn shì zài wǎngshàng huò diànshì shàng kàn de la!',
            npcReplyVi:
              'Chợ bán rau với thịt mà, phim tài liệu là xem trên mạng hoặc tivi chứ anh!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi câu chuyện về bộ phim tài liệu.',
          },
        ],
      },
      {
        id: 'hsk4-b1920-t2',
        npcLineZh:
          '我还发现世界上好书和好作品实在太多了，真是看不完也读不完，有时候反而不知道该从哪一本开始。',
        npcLinePinyin:
          'Wǒ hái fāxiàn shìjiè shàng hǎoshū hé hǎo zuòpǐn shízài tài duō le, zhēn shì kànbuwán yě dúbuwán, yǒushíhou fǎn’ér bù zhīdào gāi cóng nǎ yì běn kāishǐ.',
        npcLineVi:
          'Em còn phát hiện sách hay và tác phẩm hay trên thế giới nhiều vô kể, đúng là xem không hết đọc không hết, đôi khi ngược lại chẳng biết nên bắt đầu từ cuốn nào.',
        contextHintVi:
          'Bám đúng Bài 20 “看不完也读不完”, khuyên em đừng tham nhiều mà hãy chọn lọc sách giúp mở rộng “视野” (tầm nhìn) để có “收获” (thu hoạch) thực sự.',
        choices: [
          {
            id: 'hsk4-b1920-t2-c1',
            textZh:
              '确实看不完也读不完，所以我们不用贪多，先挑一两本最能开阔视野的经典慢慢读，每本有真正的收获就够了。',
            pinyin:
              'Quèshí kànbuwán yě dúbuwán, suǒyǐ wǒmen búyòng tānduō, xiān tiāo yìliǎng běn zuì néng kāikuò shìyě de jīngdiǎn mànmàn dú, měi běn yǒu zhēnzhèng de shōuhuò jiù gòu le.',
            meaningVi:
              'Đúng là xem không hết đọc không hết thật, nên mình không cần tham nhiều, cứ chọn trước một hai cuốn kinh điển giúp mở mang tầm nhìn nhất rồi đọc chậm rãi, mỗi cuốn gặt hái được điều thực sự giá trị là đủ rồi.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh:
              '说得太有道理了！宁可精读一本好书，也不要走马观花地乱翻十本！',
            npcReplyPinyin:
              'Shuō de tài yǒu dàolǐ le! Nìngkě jīngdú yì běn hǎoshū, yě búyào zǒumǎ-guānhuā de luànfān shí běn!',
            npcReplyVi:
              'Có lý quá anh ơi! Thà đọc sâu một cuốn sách hay còn hơn lướt qua loa mười cuốn!',
            feedbackVi:
              'Lời khuyên phương pháp đọc sách chuẩn mực! Dùng chính xác cụm Bài 20 “看不完也读不完” cùng “视野、收获”.',
          },
          {
            id: 'hsk4-b1920-t2-c2',
            textZh: '既然一辈子都读不完，那干脆一本都别读，天天刷短视频多省事。',
            pinyin:
              'Jìrán yíbèizi dōu dúbuwán, nà gāncuì yì běn dōu bié dú, tiāntiān shuā duǎnshìpín duō shěngshì.',
            meaningVi:
              'Đã cả đời đọc không hết thì dứt khoát đừng đọc cuốn nào nữa, ngày nào cũng lướt video ngắn cho khỏe.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '那怎么行呀！刷短视频只能碎片化娱乐，深度思考还是得靠读书嘛！',
            npcReplyPinyin:
              'Nà zěnme xíng ya! Shuā duǎnshìpín zhǐ néng suìpiànhuà yúlè, shēndù sīkǎo háishi děi kào dúshū ma!',
            npcReplyVi:
              'Sao thế được ạ! Lướt video ngắn chỉ giải trí chốc lát thôi, tư duy sâu sắc vẫn phải nhờ đọc sách chứ!',
            feedbackVi:
              'Khuyên từ bỏ việc đọc sách, đi ngược hoàn toàn thông điệp Bài 20.',
          },
          {
            id: 'hsk4-b1920-t2-c3',
            textZh: '你可以把十本书撕碎放进汤里一起煮着读。',
            pinyin:
              'Nǐ kěyǐ bǎ shí běn shū sīsuì fàngjìn tāng lǐ yìqǐ zhǔzhe dú.',
            meaningVi:
              'Em có thể xé vụn mười cuốn sách bỏ vào nồi canh nấu lên đọc cùng lúc.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '把书煮进汤里？那除了墨水味儿啥也学不到啦，哥你太搞笑了！',
            npcReplyPinyin:
              'Bǎ shū zhǔjìn tāng lǐ? Nà chúle mòshuǐ wèir shá yě xuébudào la, gē nǐ tài gǎoxiào le!',
            npcReplyVi:
              'Nấu sách vào canh á? Thế ngoài mùi mực ra chẳng học được chữ nào đâu, anh hài hước quá rồi!',
            feedbackVi:
              'Câu trả lời vô nghĩa, không phù hợp cuộc trò chuyện về thói quen đọc sách.',
          },
        ],
      },
      {
        id: 'hsk4-b1920-t3',
        npcLineZh:
          '这个方法太实用了！那吃完饭咱们顺路去书店挑两本好书，月底再互相分享读书笔记吧？',
        npcLinePinyin:
          'Zhège fāngfǎ tài shíyòng le! Nà chīwánfàn zánmen shùnlù qù shūdiàn tiāo liǎng běn hǎoshū, yuèdǐ zài hùxiāng fēnxiǎng dúshū bǐjì ba?',
        npcLineVi:
          'Cách này thiết thực quá! Vậy ăn cơm xong tiện đường mình ghé hiệu sách chọn hai cuốn thật hay, cuối tháng cùng chia sẻ ghi chép đọc sách nhé?',
        contextHintVi:
          'Nhiệt tình hưởng ứng và nhấn mạnh cùng đọc, cùng chia sẻ sẽ gặt hái (“收获”) nhiều hơn rất nhiều.',
        choices: [
          {
            id: 'hsk4-b1920-t3-c1',
            textZh:
              '太好了！一起读书、互相分享感悟，比一个人埋头看书收获大得多，咱们一言为定！',
            pinyin:
              'Tài hǎo le! Yìqǐ dúshū, hùxiāng fēnxiǎng gǎnwù, bǐ yígè rén máitóu kànshū shōuhuò dà de duō, zánmen yìyán-wéidìng!',
            meaningVi:
              'Tuyệt quá! Cùng đọc sách và chia sẻ cảm nhận với nhau sẽ thu hoạch lớn hơn nhiều so với tự mình cặm cụi đọc, anh em mình chốt vậy nhé!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh:
              '耶！今天既吃到了好吃的，又跟哥定下了读书计划，真是太充实的一天啦！',
            npcReplyPinyin:
              'Yē! Jīntiān jì chīdào le hǎochī de, yòu gēn gē dìngxià le dúshū jìhuà, zhēn shì tài chōngshí de yì tiān la!',
            npcReplyVi:
              'Yeah! Hôm nay vừa được ăn ngon vừa chốt được kế hoạch đọc sách với anh, đúng là một ngày quá trọn vẹn!',
            feedbackVi:
              'Khích lệ cực kỳ tích cực và khép lại trọn vẹn hành trình HSK 4 Hạ (Bài 11–20)!',
          },
          {
            id: 'hsk4-b1920-t3-c2',
            textZh: '书店太远了，你自己去吧，我不想看你的笔记。',
            pinyin:
              'Shūdiàn tài yuǎn le, nǐ zìjǐ qù ba, wǒ bù xiǎng kàn nǐ de bǐjì.',
            meaningVi:
              'Hiệu sách xa quá, em tự đi đi, anh không muốn xem ghi chép của em đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh:
              '刚才还说得头头是道，一到行动就偷懒，哼，我自己去挑书！',
            npcReplyPinyin:
              'Gāngcái hái shuō de tóutóu-shìdào, yí dào xíngdòng jiù tōulǎn, hēng, wǒ zìjǐ qù tiāoshū!',
            npcReplyVi:
              'Lúc nãy còn nói hay thế mà tới lúc làm lại lười, hứ, em tự đi chọn sách!',
            feedbackVi:
              'Lạnh lùng từ chối đề xuất đầy hào hứng của em gái.',
          },
          {
            id: 'hsk4-b1920-t3-c3',
            textZh: '月底的时候书店只卖摩托车。',
            pinyin: 'Yuèdǐ de shíhou shūdiàn zhǐ mài mótuōchē.',
            meaningVi: 'Cuối tháng hiệu sách chỉ bán xe máy thôi ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh:
              '书店哪有卖摩托车的呀？哥你快把碗里的米饭吃完吧！',
            npcReplyPinyin:
              'Shūdiàn nǎ yǒu mài mótuōchē de ya? Gē nǐ kuài bǎ wǎn lǐ de mǐfàn chīwán ba!',
            npcReplyVi:
              'Hiệu sách làm gì có bán xe máy chứ? Anh mau ăn nốt bát cơm đi!',
            feedbackVi:
              'Câu nói lạc đề hoàn toàn.',
          },
        ],
      },
    ],
  },
];
