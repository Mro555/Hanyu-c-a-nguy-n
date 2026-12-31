import { RoleplayScenario } from '../../types/roleplayGame';

/**
 * Kho truyện HSK 3 mở rộng (Phần 3 — 10 kịch bản hoàn chỉnh).
 * Phủ đủ 10/10 địa điểm & 8/8 nhân vật gốc, bám sát từ vựng & ngữ pháp HSK 3 (3.0).
 */
export const HSK3_PART3_SCENARIOS: RoleplayScenario[] = [
  // ===========================================================================
  // KỊCH BẢN 1 — HSK 3 · Bài 18 (Mẹ × Ở bếp)
  // ===========================================================================
  {
    id: 'hsk3_extra_01_me_o_bep_jiaozi',
    titleVi: 'Học mẹ gói sủi cảo cuối tuần',
    titleZh: '周末在厨房跟妈妈学包饺子',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 18 (我学会了包饺子)',
    targetVocab: [
      { hanzi: '包饺子', pinyin: 'bāo jiǎozi', meaningVi: 'gói sủi cảo' },
      { hanzi: '学会', pinyin: 'xuéhuì', meaningVi: 'học được, học thành thạo' },
      { hanzi: '容易', pinyin: 'róngyì', meaningVi: 'dễ dàng' },
      { hanzi: '碗', pinyin: 'wǎn', meaningVi: 'cái bát' },
      { hanzi: '尝', pinyin: 'cháng', meaningVi: 'nếm thử' },
    ],
    npcId: 'me',
    locationId: 'o_bep',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Sáng cuối tuần trong gian bếp ấm cúng, mẹ đã chuẩn bị sẵn vỏ bánh và nhân thịt để dạy bạn gói sủi cảo. Hãy hào hứng học theo mẹ và nếm thử mẻ bánh đầu tiên nhé!',
    turns: [
      {
        id: 'hsk3-ex01-t1',
        npcLineZh: '今天周末，妈妈准备了面皮和肉馅儿，你想不想学包饺子？',
        npcLinePinyin:
          'Jīntiān zhōumò, māma zhǔnbèi le miànpí hé ròuxiànr, nǐ xiǎng bu xiǎng xué bāo jiǎozi?',
        npcLineVi:
          'Hôm nay cuối tuần, mẹ đã chuẩn bị vỏ bánh và nhân thịt rồi, con có muốn học gói sủi cảo không?',
        contextHintVi:
          'Thể hiện sự hào hứng, lễ phép nhờ mẹ làm mẫu trước để mình học theo.',
        choices: [
          {
            id: 'hsk3-ex01-t1-c1',
            textZh: '太想学了！您先包一个给我看看，我跟着您慢慢学。',
            pinyin:
              'Tài xiǎng xué le! Nín xiān bāo yígè gěi wǒ kànkan, wǒ gēnzhe nín mànmàn xué.',
            meaningVi:
              'Con muốn học quá đi ạ! Mẹ gói mẫu trước một cái cho con xem nhé, con làm theo mẹ từ từ.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '好呀，我就喜欢你这么爱学！来，站到妈妈旁边仔细看。',
            npcReplyPinyin:
              'Hǎo ya, wǒ jiù xǐhuan nǐ zhème ài xué! Lái, zhàn dào māma pángbiān zǐxì kàn.',
            npcReplyVi:
              'Được chứ, mẹ thích nhất là con ham học như thế! Nào, đứng cạnh mẹ nhìn kỹ nhé.',
            feedbackVi:
              'Rất lễ phép và hào hứng! Câu “您先包一个给我看看，我跟着您慢慢学” tự nhiên chuẩn khẩu ngữ gia đình.',
          },
          {
            id: 'hsk3-ex01-t1-c2',
            textZh: '包饺子太麻烦了，您自己包完叫我吃就行。',
            pinyin: 'Bāo jiǎozi tài máfan le, nín zìjǐ bāowán jiào wǒ chī jiù xíng.',
            meaningVi:
              'Gói sủi cảo phiền phức lắm, mẹ tự gói xong rồi gọi con ăn là được.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼，整天就知道等现成的，学门手艺以后自己也能做嘛！',
            npcReplyPinyin:
              'Hēng, zhěngtiān jiù zhīdào děng xiànchéng de, xué mén shǒuyì yǐhòu zìjǐ yě néng zuò ma!',
            npcReplyVi:
              'Hừ, suốt ngày chỉ biết chờ ăn sẵn, học lấy một tay nghề sau này tự mình cũng làm được chứ!',
            feedbackVi:
              'Câu trả lời lười biếng và dễ làm mẹ phật lòng khi mẹ muốn dạy con.',
          },
          {
            id: 'hsk3-ex01-t1-c3',
            textZh: '饺子是用纸和笔包出来的吗？',
            pinyin: 'Jiǎozi shì yòng zhǐ hé bǐ bāo chūlái de ma?',
            meaningVi: 'Sủi cảo là dùng giấy với bút để gói ra đúng không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '傻孩子，纸和笔怎么能吃呀？当然是用面皮包肉馅儿啦！',
            npcReplyPinyin:
              'Shǎ háizi, zhǐ hé bǐ zěnme néng chī ya? Dāngrán shì yòng miànpí bāo ròuxiànr la!',
            npcReplyVi:
              'Đứa ngốc này, giấy với bút sao ăn được? Đương nhiên là dùng vỏ bột gói nhân thịt rồi!',
            feedbackVi:
              'Câu hỏi vô nghĩa, không phù hợp với ngữ cảnh nấu ăn trong bếp.',
          },
        ],
      },
      {
        id: 'hsk3-ex01-t2',
        npcLineZh: '你看，把馅儿放在中间，再把边儿捏紧。你试试看，是不是挺容易的？',
        npcLinePinyin:
          'Nǐ kàn, bǎ xiànr fàng zài zhōngjiān, zài bǎ biānr niējǐn. Nǐ shìshi kàn, shì bu shì tǐng róngyì de?',
        npcLineVi:
          'Con nhìn này, đặt nhân vào chính giữa rồi bóp chặt mép bánh lại. Con thử xem, có phải khá dễ không?',
        contextHintVi:
          'Thử gói chiếc bánh đầu tiên, dùng từ trọng tâm “容易” và khoe thành quả với mẹ.',
        choices: [
          {
            id: 'hsk3-ex01-t2-c1',
            textZh: '哇，看着容易，做起来还得小心呢！妈您看，我包得还不错吧？',
            pinyin:
              'Wa, kànzhe róngyì, zuò qǐlái hái děi xiǎoxīn ne! Mā nín kàn, wǒ bāo de hái búcuò ba?',
            meaningVi:
              'Oa, nhìn thì dễ chứ làm thực tế cũng phải cẩn thận đấy mẹ ạ! Mẹ xem, con gói cũng ổn đấy chứ?',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哟，第一次包就这么圆鼓鼓的，边儿也捏得很紧，真聪明！',
            npcReplyPinyin:
              'Yō, dì yī cì bāo jiù zhème yuángǔgǔ de, biānr yě niē de hěn jǐn, zhēn cōngming!',
            npcReplyVi:
              'Ôi chà, lần đầu gói mà đã tròn trịa thế này, mép bánh cũng bóp rất chặt, thông minh thật đấy!',
            feedbackVi:
              'Rất tự nhiên! Bạn vận dụng tốt cấu trúc “看着容易，做起来……” và bổ ngữ trình độ “包得还不错”.',
          },
          {
            id: 'hsk3-ex01-t2-c2',
            textZh: '太难了，我不学了，把面皮扔了吧！',
            pinyin: 'Tài nán le, wǒ bù xué le, bǎ miànpí rēng le ba!',
            meaningVi: 'Khó quá, con không học nữa đâu, vứt hết vỏ bánh đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '怎么刚试一下就发脾气？浪费粮食可不行，慢慢来就行。',
            npcReplyPinyin:
              'Zěnme gāng shì yíxià jiù fā píqi? Làngfèi liángshi kě bù xíng, mànmàn lái jiù xíng.',
            npcReplyVi:
              'Sao mới thử một cái đã nổi nóng thế? Lãng phí đồ ăn là không được đâu, cứ từ từ thôi.',
            feedbackVi:
              'Quá nóng nảy, dễ bỏ cuộc và còn đòi vứt đồ ăn gây lãng phí.',
          },
          {
            id: 'hsk3-ex01-t2-c3',
            textZh: '我要把饺子放进书包里带去上课。',
            pinyin: 'Wǒ yào bǎ jiǎozi fàng jìn shūbāo lǐ dài qù shàngkè.',
            meaningVi: 'Con định nhét sủi cảo sống vào cặp sách mang đi học.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '生饺子放书包里还不全压扁弄脏课本啦？赶紧摆到盘子里！',
            npcReplyPinyin:
              'Shēng jiǎozi fàng shūbāo lǐ hái bù quán yābiǎn nòngzāng kèběn la? Gǎnjǐn bǎi dào pánzi lǐ!',
            npcReplyVi:
              'Sủi cảo sống bỏ vào cặp sách chẳng đè bẹp làm bẩn hết sách vở sao? Mau xếp ra đĩa đi!',
            feedbackVi:
              'Lạc đề và hoàn toàn phi thực tế.',
          },
        ],
      },
      {
        id: 'hsk3-ex01-t3',
        npcLineZh: '第一锅饺子煮好啦！你快拿个碗先尝一个，看看味道怎么样？',
        npcLinePinyin:
          'Dì yī guō jiǎozi zhǔhǎo la! Nǐ kuài ná ge wǎn xiān cháng yígè, kànkan wèidào zěnmeyàng?',
        npcLineVi:
          'Nồi sủi cảo đầu tiên luộc chín rồi đây! Con mau lấy cái bát nếm thử một cái xem hương vị thế nào?',
        contextHintVi:
          'Nếm thử, khen ngon bằng từ “学会、尝” và chủ động gọi cả nhà cùng ăn.',
        choices: [
          {
            id: 'hsk3-ex01-t3-c1',
            textZh: '哇，又香又嫩！自己学会包饺子吃起来感觉更香了，我去叫爸爸和妹妹来吃！',
            pinyin:
              'Wa, yòu xiāng yòu nèn! Zìjǐ xuéhuì bāo jiǎozi chī qǐlái gǎnjué gèng xiāng le, wǒ qù jiào bàba hé mèimei lái chī!',
            meaningVi:
              'Oa, vừa thơm vừa mềm ngọt! Tự mình học gói được sủi cảo nên ăn thấy càng ngon hơn, con đi gọi bố và em gái ra ăn ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '快去吧，顺便把醋和筷子端上桌，今天咱们全家好好吃一顿！',
            npcReplyPinyin:
              'Kuài qù ba, shùnbiàn bǎ cù hé kuàizi duān shàngzhuō, jīntiān zánmen quánjiā hǎohāo chī yídùn!',
            npcReplyVi:
              'Mau đi đi con, tiện thể bưng giấm với đũa lên bàn nhé, hôm nay cả nhà mình ăn một bữa thật ngon!',
            feedbackVi:
              'Ấm áp trọn vẹn! Bạn kết hợp tự nhiên cấu trúc “又……又……” với “学会” và biết quan tâm đến cả gia đình.',
          },
          {
            id: 'hsk3-ex01-t3-c2',
            textZh: '这饺子太难吃了，肯定是因为您调的馅儿不好。',
            pinyin:
              'Zhè jiǎozi tài nánchī le, kěndìng shì yīnwèi nín tiáo de xiànr bù hǎo.',
            meaningVi: 'Sủi cảo này dở tệ, chắc chắn là do mẹ trộn nhân không ngon.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哎呀，我忙活了一上午，你怎么连句好听的都不会说？',
            npcReplyPinyin:
              'Āiyā, wǒ mánghuo le yí shàngwǔ, nǐ zěnme lián jù hǎotīng de dōu bú huì shuō?',
            npcReplyVi:
              'Ôi trời, mẹ bận rộn cả buổi sáng mà con chẳng nói nổi một câu dễ nghe sao?',
            feedbackVi:
              'Đổ lỗi vô lễ và làm tổn thương công sức của mẹ.',
          },
          {
            id: 'hsk3-ex01-t3-c3',
            textZh: '我不用碗，我用手把开水端走。',
            pinyin: 'Wǒ bú yòng wǎn, wǒ yòng shǒu bǎ kāishuǐ duānzǒu.',
            meaningVi: 'Con không cần bát, con dùng tay không bưng nước sôi đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '那还不把手烫伤呀？快拿碗和漏勺把饺子捞出来！',
            npcReplyPinyin:
              'Nà hái bù bǎ shǒu tàngshāng ya? Kuài ná wǎn hé lòusháo bǎ jiǎozi lāo chūlái!',
            npcReplyVi:
              'Thế chẳng bỏng rộp cả tay sao? Mau lấy bát và vợt vớt sủi cảo ra đi!',
            feedbackVi:
              'Câu nói vô lý và nguy hiểm ngoài thực tế.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 2 — HSK 3 · Bài 8 & 9 (Bố × Công viên)
  // ===========================================================================
  {
    id: 'hsk3_extra_02_bo_cong_vien_sanbu',
    titleVi: 'Đi bộ buổi sáng cùng bố ở công viên',
    titleZh: '早上和爸爸在公园散步',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 8 & 9 (习惯 / 体育锻炼)',
    targetVocab: [
      { hanzi: '习惯', pinyin: 'xíguàn', meaningVi: 'thói quen' },
      { hanzi: '草地', pinyin: 'cǎodì', meaningVi: 'bãi cỏ' },
      { hanzi: '空气', pinyin: 'kōngqì', meaningVi: 'không khí' },
      { hanzi: '体育', pinyin: 'tǐyù', meaningVi: 'thể dục, thể thao' },
      { hanzi: '身体', pinyin: 'shēntǐ', meaningVi: 'cơ thể, sức khỏe' },
    ],
    npcId: 'bo',
    locationId: 'cong_vien',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Sáng sớm tinh mơ, bạn dậy sớm cùng bố ra công viên hít thở không khí trong lành và tập thể dục. Hãy trò chuyện thật hiếu thảo và khích lệ tinh thần rèn luyện của bố nhé!',
    turns: [
      {
        id: 'hsk3-ex02-t1',
        npcLineZh: '今天怎么起这么早，愿意陪爸爸来公园散步呀？',
        npcLinePinyin:
          'Jīntiān zěnme qǐ zhème zǎo, yuànyì péi bàba lái gōngyuán sànbù ya?',
        npcLineVi:
          'Hôm nay sao con dậy sớm thế, lại chịu đi cùng bố ra công viên tản bộ à?',
        contextHintVi:
          'Chia sẻ mong muốn rèn “习惯” dậy sớm và khen không khí công viên, khiến bố thấy vui.',
        choices: [
          {
            id: 'hsk3-ex02-t1-c1',
            textZh: '我想养成早起的好习惯，而且早上公园空气新鲜，陪您散步很舒服！',
            pinyin:
              'Wǒ xiǎng yǎngchéng zǎoqǐ de hǎo xíguàn, érqiě zǎoshang gōngyuán kōngqì xīnxiān, péi nín sànbù hěn shūfu!',
            meaningVi:
              'Con muốn rèn thói quen tốt là dậy sớm, hơn nữa buổi sáng không khí công viên trong lành, đi dạo cùng bố rất dễ chịu ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哈哈，说得好！早睡早起精神才好，以后周末有空都跟爸一起来！',
            npcReplyPinyin:
              'Hāhā, shuō de hǎo! Zǎoshuì zǎoqǐ jīngshen cái hǎo, yǐhòu zhōumò yǒukòng dōu gēn bà yìqǐ lái!',
            npcReplyVi:
              'Ha ha, nói hay lắm! Ngủ sớm dậy sớm tinh thần mới khỏe, sau này cuối tuần rảnh cứ đi cùng bố nhé!',
            feedbackVi:
              'Rất hiếu thảo và tự nhiên! Bạn dùng chính xác cụm “养成……好习惯” cùng từ “空气”.',
          },
          {
            id: 'hsk3-ex02-t1-c2',
            textZh: '是因为家里太吵了我睡不着，不是专门陪您的。',
            pinyin:
              'Shì yīnwèi jiālǐ tài chǎo le wǒ shuì bu zháo, bú shì zhuānmén péi nín de.',
            meaningVi:
              'Tại trong nhà ồn quá con không ngủ được thôi, chứ không phải cố ý đi cùng bố đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哎，你这孩子，说句好听话哄爸开心就这么难吗？',
            npcReplyPinyin:
              'Āi, nǐ zhè háizi, shuō jù hǎotīng huà hǒng bà kāixīn jiù zhème nán ma?',
            npcReplyVi:
              'Chà, con cái nhà này, nói một câu ngọt ngào cho bố vui khó thế sao?',
            feedbackVi:
              'Câu trả lời làm bố hụt hẫng khi bố đang rất vui vì có con đi cùng.',
          },
          {
            id: 'hsk3-ex02-t1-c3',
            textZh: '我来公园是为了坐飞机去上海。',
            pinyin: 'Wǒ lái gōngyuán shì wèile zuò fēijī qù Shànghǎi.',
            meaningVi: 'Con ra công viên để đi máy bay tới Thượng Hải ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '公园里哪来的飞机呀？你是不是还没睡醒呢？',
            npcReplyPinyin:
              'Gōngyuán lǐ nǎ lái de fēijī ya? Nǐ shì bu shì hái méi shuìxǐng ne?',
            npcReplyVi:
              'Công viên làm gì có máy bay? Con vẫn chưa tỉnh ngủ đấy à?',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi bối cảnh công viên buổi sáng.',
          },
        ],
      },
      {
        id: 'hsk3-ex02-t2',
        npcLineZh: '你看草地那边有很多人在打太极拳、跑步，大家都很重视体育锻炼。',
        npcLinePinyin:
          'Nǐ kàn cǎodì nàbiān yǒu hěn duō rén zài dǎ tàijíquán, pǎobù, dàjiā dōu hěn zhòngshì tǐyù duànliàn.',
        npcLineVi:
          'Con nhìn phía bãi cỏ kia có rất nhiều người đang tập Thái cực quyền, chạy bộ, ai cũng rất coi trọng rèn luyện thể thao.',
        contextHintVi:
          'Đồng tình với lợi ích của “体育” đối với “身体” và khen sự kiên trì của bố.',
        choices: [
          {
            id: 'hsk3-ex02-t2-c1',
            textZh: '是啊，每天做点儿体育运动对身体特别好，爸爸您也坚持得真棒！',
            pinyin:
              'Shì a, měitiān zuò diǎnr tǐyù yùndòng duì shēntǐ tèbié hǎo, bàba nín yě jiānchí de zhēn bàng!',
            meaningVi:
              'Đúng ạ, mỗi ngày tập chút thể thao rất tốt cho sức khỏe, bố kiên trì tập luyện cũng tuyệt lắm luôn!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '那是，身体是革命的本钱嘛！年轻人更不能只低头看电脑，得多动动！',
            npcReplyPinyin:
              'Nà shì, shēntǐ shì gémìng de běnqián ma! Niánqīngrén gèng bù néng zhǐ dītóu kàn diànnǎo, děi duō dòngdong!',
            npcReplyVi:
              'Tất nhiên rồi, sức khỏe là vốn quý nhất mà! Người trẻ càng không thể chỉ cúi đầu nhìn máy tính, phải vận động nhiều vào!',
            feedbackVi:
              'Chuẩn mực và ấm áp! Bạn dùng đúng mẫu “对身体特别好” cùng lời khen khích lệ bố.',
          },
          {
            id: 'hsk3-ex02-t2-c2',
            textZh: '锻炼身体没用，天天坐着玩手机更舒服。',
            pinyin:
              'Duànliàn shēntǐ méiyòng, tiāntiān zuòzhe wán shǒujī gèng shūfu.',
            meaningVi: 'Tập thể dục vô ích lắm, ngày nào cũng ngồi bấm điện thoại sướng hơn.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '胡说！老坐着不动腰酸背痛的，可不能养成这种懒习惯！',
            npcReplyPinyin:
              'Húshuō! Lǎo zuòzhe bú dòng yāosuān bèitòng de, kě bù néng yǎngchéng zhè zhǒng lǎn xíguàn!',
            npcReplyVi:
              'Nói linh tinh! Ngồi lì một chỗ đau lưng mỏi cổ lắm, tuyệt đối không được tập thói quen lười biếng đó!',
            feedbackVi:
              'Phản bác tiêu cực và trái ngược tinh thần rèn luyện sức khỏe của Bài 9.',
          },
          {
            id: 'hsk3-ex02-t2-c3',
            textZh: '草地上停着十辆高铁。',
            pinyin: 'Cǎodì shàng tíngzhe shí liàng gāotiě.',
            meaningVi: 'Trên bãi cỏ đang đỗ mười đoàn tàu cao tốc.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '草地上怎么可能停高铁？快醒醒神儿，好好走两步吧！',
            npcReplyPinyin:
              'Cǎodì shàng zěnme kěnéng tíng gāotiě? Kuài xǐngxing shénr, hǎohāo zǒu liǎng bù ba!',
            npcReplyVi:
              'Trên bãi cỏ sao mà đỗ tàu cao tốc được? Mau tỉnh táo lại rồi đi bộ đàng hoàng đi!',
            feedbackVi:
              'Câu nói vô nghĩa, không liên quan đến khung cảnh công viên.',
          },
        ],
      },
      {
        id: 'hsk3-ex02-t3',
        npcLineZh: '走了一大圈有点儿渴了，前面有卖豆浆和热茶的，你想喝什么？',
        npcLinePinyin:
          'Zǒu le yí dà quān yǒudiǎnr kě le, qiánmiàn yǒu mài dòujiāng hé rèchá de, nǐ xiǎng hē shénme?',
        npcLineVi:
          'Đi một vòng lớn hơi khát rồi, phía trước có hàng bán sữa đậu nành và trà nóng, con muốn uống gì?',
        contextHintVi:
          'Chủ động nhận mua đồ uống ấm cho bố và cùng bố tản bộ về nhà.',
        choices: [
          {
            id: 'hsk3-ex02-t3-c1',
            textZh: '我来买吧爸！您喝温热豆浆，我也来一杯，咱们边喝边慢慢走回家。',
            pinyin:
              'Wǒ lái mǎi ba bà! Nín hē wēnrè dòujiāng, wǒ yě lái yì bēi, zánmen biān hē biān mànmàn zǒu huíjiā.',
            meaningVi:
              'Để con mua ạ bố! Bố uống sữa đậu nành ấm nhé, con cũng lấy một cốc, hai bố con mình vừa uống vừa thong thả đi bộ về nhà.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '行！儿子长大了真懂事！顺便再给妈妈和妹妹带两杯回去当早饭！',
            npcReplyPinyin:
              'Xíng! Érzi zhǎngdà le zhēn dǒngshì! Shùnbiàn zài gěi māma hé mèimei dài liǎng bēi huíqù dāng zǎofàn!',
            npcReplyVi:
              'Được! Con trai lớn rồi hiểu chuyện thật đấy! Tiện thể mua thêm hai cốc mang về cho mẹ và em gái ăn sáng nhé!',
            feedbackVi:
              'Chu đáo và tình cảm! Bạn dùng rất mượt cấu trúc “边……边……” của HSK 3.',
          },
          {
            id: 'hsk3-ex02-t3-c2',
            textZh: '我要喝十杯冰可乐，您快去给我买！',
            pinyin: 'Wǒ yào hē shí bēi bīng kělè, nín kuài qù gěi wǒ mǎi!',
            meaningVi: 'Con muốn uống mười cốc coca đá, bố mau đi mua cho con đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '大清早刚锻炼完喝什么冰可乐？说话也太没礼貌了！',
            npcReplyPinyin:
              'Dàqīngzǎo gāng duànliàn wán hē shénme bīng kělè? Shuōhuà yě tài méi lǐmào le!',
            npcReplyVi:
              'Sáng sớm vừa tập thể dục xong uống coca đá gì chứ? Ăn nói cũng thiếu lễ phép quá đấy!',
            feedbackVi:
              'Vừa bất lịch sự sai khiến bố, vừa không tốt cho sức khỏe buổi sáng.',
          },
          {
            id: 'hsk3-ex02-t3-c3',
            textZh: '豆浆是用来洗脸的吗？',
            pinyin: 'Dòujiāng shì yòng lái xǐliǎn de ma?',
            meaningVi: 'Sữa đậu nành là dùng để rửa mặt phải không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，拿豆浆洗脸还不黏糊糊的呀？那是拿来喝的营养早点！',
            npcReplyPinyin:
              'Hāhā, ná dòujiāng xǐliǎn hái bù niánhūhū de ya? Nà shì ná lái hē de yíngyǎng zǎodiǎn!',
            npcReplyVi:
              'Ha ha, lấy sữa đậu nành rửa mặt chẳng dính nhớp ra sao? Đó là đồ uống bổ dưỡng buổi sáng đấy!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi ngữ cảnh mua đồ uống.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 3 — HSK 3 · Bài 10 (Em gái × Ở nhà)
  // ===========================================================================
  {
    id: 'hsk3_extra_03_em_gai_o_nha_zuoye',
    titleVi: 'Kèm em gái ôn bài và làm bài tập ở nhà',
    titleZh: '在家辅导妹妹复习和写作业',
    level: 'HSK3',
    difficulty: 'easy',
    lessonRef: 'HSK 3 · Bài 10 (你明天再把书还给我)',
    targetVocab: [
      { hanzi: '课本', pinyin: 'kèběn', meaningVi: 'sách giáo khoa' },
      { hanzi: '作业', pinyin: 'zuòyè', meaningVi: 'bài tập về nhà' },
      { hanzi: '复习', pinyin: 'fùxí', meaningVi: 'ôn tập' },
      { hanzi: '句子', pinyin: 'jùzi', meaningVi: 'câu văn' },
      { hanzi: '遍', pinyin: 'biàn', meaningVi: 'lần, lượt (từ đầu đến cuối)' },
      { hanzi: '把', pinyin: 'bǎ', meaningVi: 'chữ 把 (câu chữ 把 xử lý đối tượng)' },
    ],
    npcId: 'em_gai',
    locationId: 'o_nha',
    unlockExpCost: 0,
    rewardExp: 35,
    introVi:
      'Buổi tối ở nhà, em gái đang gặp khó khăn với hai câu ngữ pháp chữ “把” trong bài tập tiếng Trung. Hãy kiên nhẫn giảng bài và cho em mượn vở ghi chép nhé!',
    turns: [
      {
        id: 'hsk3-ex03-t1',
        npcLineZh: '哥，老师今天布置的中文作业里有两个“把”字句子，我看了两遍还是不太懂，你能帮我看看吗？',
        npcLinePinyin:
          'Gē, lǎoshī jīntiān bùzhì de Zhōngwén zuòyè lǐ yǒu liǎng gè “bǎ” zì jùzi, wǒ kàn le liǎng biàn háishì bú tài dǒng, nǐ néng bāng wǒ kànkan ma?',
        npcLineVi:
          'Anh ơi, trong bài tập tiếng Trung cô giao hôm nay có hai câu chữ “把”, em xem hai lượt rồi mà vẫn chưa hiểu lắm, anh xem giúp em được không?',
        contextHintVi:
          'Nhiệt tình đồng ý giúp em, dùng đúng cấu trúc câu chữ “把” cùng “课本、作业”.',
        choices: [
          {
            id: 'hsk3-ex03-t1-c1',
            textZh: '当然可以！你把课本和作业拿过来，我一步一步给你讲清楚。',
            pinyin:
              'Dāngrán kěyǐ! Nǐ bǎ kèběn hé zuòyè ná guòlái, wǒ yíbù yíbù gěi nǐ jiǎng qīngchu.',
            meaningVi:
              'Tất nhiên được rồi! Em mang sách giáo khoa và vở bài tập lại đây, anh giảng rõ từng bước cho em.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '太好了！哥你真有耐心，你看就是这两道练习题！',
            npcReplyPinyin:
              'Tài hǎo le! Gē nǐ zhēn yǒu nàixīn, nǐ kàn jiùshì zhè liǎng dào liànxítí!',
            npcReplyVi:
              'Hay quá! Anh kiên nhẫn thật đấy, anh xem chính là hai câu bài tập này ạ!',
            feedbackVi:
              'Rất chuẩn xác! Bạn làm gương dùng ngay câu chữ “把” (“把课本和作业拿过来”) và bổ ngữ kết quả “讲清楚”.',
          },
          {
            id: 'hsk3-ex03-t1-c2',
            textZh: '这么简单的句子都不会，你自己想，别来烦我！',
            pinyin:
              'Zhème jiǎndān de jùzi dōu bú huì, nǐ zìjǐ xiǎng, bié lái fán wǒ!',
            meaningVi: 'Câu dễ thế mà cũng không biết làm, tự nghĩ đi, đừng làm phiền anh!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼，小气！不教就不教，我自己查笔记去！',
            npcReplyPinyin:
              'Hēng, xiǎoqì! Bù jiāo jiù bù jiāo, wǒ zìjǐ chá bǐjì qù!',
            npcReplyVi: 'Hừ, keo kiệt! Không dạy thì thôi, em tự đi tra vở ghi chép!',
            feedbackVi:
              'Cáu gắt với em gái khiến em nản lòng khi đang cầu tiến hỏi bài.',
          },
          {
            id: 'hsk3-ex03-t1-c3',
            textZh: '把作业炒成菜吃掉就会懂了。',
            pinyin: 'Bǎ zuòyè chǎo chéng cài chīdiào jiù huì dǒng le.',
            meaningVi: 'Đem vở bài tập đi xào thành món ăn rồi ăn vào là hiểu ngay.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哥你在开什么玩笑呀？作业本怎么能炒着吃呢！',
            npcReplyPinyin:
              'Gē nǐ zài kāi shénme wánxiào ya? Zuòyèběn zěnme néng chǎozhe chī ne!',
            npcReplyVi:
              'Anh đang đùa kiểu gì thế? Vở bài tập sao mà đem xào ăn được!',
            feedbackVi:
              'Câu đùa vô nghĩa, không giúp em hiểu bài.',
          },
        ],
      },
      {
        id: 'hsk3-ex03-t2',
        npcLineZh:
          '哦！原来“把”字后面要先放处理的东西，再写动作和结果！我现在试着造一个句子：“我把房间打扫干净了”，对吗？',
        npcLinePinyin:
          'Ò! Yuánlái “bǎ” zì hòumiàn yào xiān fàng chǔlǐ de dōngxi, zài xiě dòngzuò hé jiéguǒ! Wǒ xiànzài shìzhe zào yígè jùzi: “Wǒ bǎ fángjiān dǎsǎo gānjìng le”, duì ma?',
        npcLineVi:
          'Ồ! Hóa ra sau chữ “把” phải đặt đối tượng cần xử lý trước, rồi mới viết hành động và kết quả! Giờ em thử đặt một câu: “我把房间打扫干净了”, đúng không anh?',
        contextHintVi:
          'Khen em gái nắm bài nhanh và khuyên em ghi ra giấy, ôn lại thêm một lượt trước kỳ thi.',
        choices: [
          {
            id: 'hsk3-ex03-t2-c1',
            textZh:
              '完全正确！你举一反三学得真快，把这个规律记在纸上，考试前再复习一遍肯定拿高分！',
            pinyin:
              'Wánquán zhèngquè! Nǐ jǔyīfǎnsān xué de zhēn kuài, bǎ zhège guīlǜ jì zài zhǐ shàng, kǎoshì qián zài fùxí yí biàn kěndìng ná gāofēn!',
            meaningVi:
              'Hoàn toàn chính xác! Em suy luận nhanh thật đấy, ghi quy luật này ra giấy, trước khi thi ôn lại một lượt chắc chắn đạt điểm cao!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '耶！被哥哥夸奖好开心，我觉得中文语法其实挺有意思的！',
            npcReplyPinyin:
              'Yē! Bèi gēge kuājiǎng hǎo kāixīn, wǒ juéde Zhōngwén yǔfǎ qíshí tǐng yǒuyìsi de!',
            npcReplyVi:
              'Yeah! Được anh khen vui quá, em thấy ngữ pháp tiếng Trung hóa ra khá thú vị đấy chứ!',
            feedbackVi:
              'Tuyệt vời! Bạn khích lệ đúng lúc và dùng chuẩn cả “纸、复习、遍” lẫn thành ngữ “举一反三”.',
          },
          {
            id: 'hsk3-ex03-t2-c2',
            textZh: '不对，但我也懒得告诉你错在哪里。',
            pinyin: 'Búduì, dàn wǒ yě lǎnde gàosu nǐ cuò zài nǎlǐ.',
            meaningVi: 'Sai rồi, nhưng anh cũng lười chỉ cho em sai ở đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '明明就是对的呀，哥你别故意逗我着急嘛！',
            npcReplyPinyin:
              'Míngmíng jiùshì duì de ya, gē nǐ bié gùyì dòu wǒ zháojí ma!',
            npcReplyVi:
              'Rõ ràng là đúng rồi mà, anh đừng cố tình trêu cho em sốt ruột chứ!',
            feedbackVi:
              'Đánh lạc hướng vô lý khi em đã đặt câu chữ “把” hoàn toàn đúng ngữ pháp.',
          },
          {
            id: 'hsk3-ex03-t2-c3',
            textZh: '“打扫房间”的意思是去电影院看电影。',
            pinyin: '“Dǎsǎo fángjiān” de yìsi shì qù diànyǐngyuàn kàn diànyǐng.',
            meaningVi: '“打扫房间” nghĩa là đi rạp chiếu phim xem phim đấy.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '不对吧哥，“打扫房间”明明是收拾卫生呀，你记混啦！',
            npcReplyPinyin:
              'Búduì ba gē, “dǎsǎo fángjiān” míngmíng shì shōushi wèishēng ya, nǐ jìhùn la!',
            npcReplyVi:
              'Không đúng đâu anh, “打扫房间” rõ ràng là dọn dẹp phòng ốc mà, anh nhớ nhầm rồi!',
            feedbackVi:
              'Giải thích sai hoàn toàn nghĩa của cụm từ “打扫房间”.',
          },
        ],
      },
      {
        id: 'hsk3-ex03-t3',
        npcLineZh: '太好了！谢谢哥！我借你的那本语法笔记，明天复习完再还给你行吗？',
        npcLinePinyin:
          'Tài hǎo le! Xièxie gē! Wǒ jiè nǐ de nà běn yǔfǎ bǐjì, míngtiān fùxí wán zài huán gěi nǐ xíng ma?',
        npcLineVi:
          'Tuyệt quá! Cảm ơn anh! Quyển vở ghi ngữ pháp em mượn của anh, ngày mai ôn xong rồi trả lại anh được không?',
        contextHintVi:
          'Vui vẻ cho em mượn thêm, vận dụng đúng mẫu câu Bài 10 “明天再把书还给我”.',
        choices: [
          {
            id: 'hsk3-ex03-t3-c1',
            textZh: '没问题，你放心用，明天再把书还给我就行，加油哦！',
            pinyin:
              'Méi wèntí, nǐ fàngxīn yòng, míngtiān zài bǎ shū huán gěi wǒ jiù xíng, jiāyóu o!',
            meaningVi:
              'Không vấn đề gì, em cứ yên tâm dùng, ngày mai trả sách lại cho anh là được, cố lên nhé!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '嗯嗯！我一定爱护好，明天考完试请你吃冰淇淋！',
            npcReplyPinyin:
              'Èn èn! Wǒ yídìng àihù hǎo, míngtiān kǎowán shì qǐng nǐ chī bīngqílín!',
            npcReplyVi:
              'Vâng ạ! Em nhất định giữ gìn cẩn thận, mai thi xong em mời anh ăn kem!',
            feedbackVi:
              'Chuẩn xác 100%! Câu “明天再把书还给我” bám sát trọn vẹn điểm ngữ pháp trọng tâm Bài 10 HSK 3.',
          },
          {
            id: 'hsk3-ex03-t3-c2',
            textZh: '不行，现在立刻还给我，不准你复习！',
            pinyin: 'Bùxíng, xiànzài lìkè huán gěi wǒ, bùzhǔn nǐ fùxí!',
            meaningVi: 'Không được, trả lại cho anh ngay lập tức, cấm em ôn bài!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '呜呜，哥你怎么突然这么小气，我才看了一半呢！',
            npcReplyPinyin:
              'Wūwū, gē nǐ zěnme tūrán zhème xiǎoqì, wǒ cái kàn le yíbàn ne!',
            npcReplyVi: 'Hu hu, sao anh tự nhiên keo kiệt thế, em mới xem được một nửa mà!',
            feedbackVi:
              'Hẹp hòi và làm mất hết tinh thần hỗ trợ giữa anh em.',
          },
          {
            id: 'hsk3-ex03-t3-c3',
            textZh: '语法笔记是用来当雨伞的。',
            pinyin: 'Yǔfǎ bǐjì shì yòng lái dāng yǔsǎn de.',
            meaningVi: 'Vở ghi ngữ pháp là dùng để làm ô che mưa đấy.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '拿笔记本挡雨全淋湿啦！我要拿它认真复习才对！',
            npcReplyPinyin:
              'Ná bǐjìběn dǎngyǔ quán línshī la! Wǒ yào ná tā rènzhēn fùxí cái duì!',
            npcReplyVi:
              'Lấy vở che mưa thì ướt hết mất! Em phải dùng nó để ôn bài nghiêm túc mới đúng chứ!',
            feedbackVi:
              'Lạc đề, không khớp với câu hỏi mượn sách của em gái.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 4 — HSK 3 · Bài 2 & 13 (Anh trai × Quán ăn)
  // ===========================================================================
  {
    id: 'hsk3_extra_04_anh_quan_an_qingke',
    titleVi: 'Anh trai mời đi quán ăn mừng nhận lương',
    titleZh: '哥哥发工资在饭馆请客',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 2 & 13 (点菜 / 请客)',
    targetVocab: [
      { hanzi: '请客', pinyin: 'qǐngkè', meaningVi: 'mời khách, bao ăn' },
      { hanzi: '菜单', pinyin: 'càidān', meaningVi: 'thực đơn' },
      { hanzi: '点菜', pinyin: 'diǎncài', meaningVi: 'gọi món' },
      { hanzi: '尝', pinyin: 'cháng', meaningVi: 'nếm thử' },
      { hanzi: '饮料', pinyin: 'yǐnliào', meaningVi: 'đồ uống, nước giải khát' },
      { hanzi: '决定', pinyin: 'juédìng', meaningVi: 'quyết định' },
    ],
    npcId: 'anh',
    locationId: 'quan_an',
    unlockExpCost: 40,
    rewardExp: 50,
    introVi:
      'Anh trai vừa nhận tiền thưởng và hào phóng mời bạn đi ăn ở một quán ăn nổi tiếng. Hãy chúc mừng anh, gọi món cân đối vừa đủ và ứng xử thật tinh tế nhé!',
    turns: [
      {
        id: 'hsk3-ex04-t1',
        npcLineZh:
          '今天哥发奖金了，特意带你来这家有名的饭馆，今晚我请客，你拿着菜单想吃什么就点什么！',
        npcLinePinyin:
          'Jīntiān gē fā jiǎngjīn le, tèyì dài nǐ lái zhè jiā yǒumíng de fànguǎn, jīnwǎn wǒ qǐngkè, nǐ názhe càidān xiǎng chī shénme jiù diǎn shénme!',
        npcLineVi:
          'Hôm nay anh được phát thưởng, cố tình đưa em đến quán ăn nổi tiếng này, tối nay anh mời, em cầm thực đơn thích ăn gì cứ gọi nhé!',
        contextHintVi:
          'Chúc mừng anh trai và gọi món vừa phải, có thịt có rau cân đối.',
        choices: [
          {
            id: 'hsk3-ex04-t1-c1',
            textZh:
              '恭喜哥发奖金！那我就不客气啦，咱们点一个糖醋排骨，再点一个清炒青菜，荤素搭配怎么样？',
            pinyin:
              'Gōngxǐ gē fā jiǎngjīn! Nà wǒ jiù bú kèqi la, zánmen diǎn yígè tángcù páigǔ, zài diǎn yígè qīngchǎo qīngcài, hūnsù dāpèi zěnmeyàng?',
            meaningVi:
              'Chúc mừng anh nhận thưởng nhé! Vậy em không khách sáo đâu, mình gọi một sườn xào chua ngọt và một đĩa rau xanh xào tỏi, mặn chay hài hòa được không anh?',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哈哈，挺会点菜的！既照顾营养又不浪费，就按你说的点！',
            npcReplyPinyin:
              'Hāhā, tǐng huì diǎncài de! Jì zhàogù yíngyǎng yòu bú làngfèi, jiù àn nǐ shuō de diǎn!',
            npcReplyVi:
              'Ha ha, khéo gọi món đấy! Vừa đủ dinh dưỡng vừa không lãng phí, cứ gọi theo ý em đi!',
            feedbackVi:
              'Rất lịch sự và ý tứ! Vừa chúc mừng anh trai vừa gợi ý gọi món “荤素搭配” rất tinh tế.',
          },
          {
            id: 'hsk3-ex04-t1-c2',
            textZh: '把菜单上最贵的二十道菜全点一遍，吃不完就倒掉！',
            pinyin:
              'Bǎ càidān shàng zuì guì de èrshí dào cài quán diǎn yí biàn, chī bu wán jiù dàodiào!',
            meaningVi:
              'Gọi hết hai mươi món đắt nhất trên thực đơn đi, ăn không hết thì đổ bỏ!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '咱们就两个人，点二十道菜怎么吃得完？这样浪费可不行！',
            npcReplyPinyin:
              'Zánmen jiù liǎng gè rén, diǎn èrshí dào cài zěnme chī de wán? Zhèyàng làngfèi kě bù xíng!',
            npcReplyVi:
              'Hai anh em mình có hai người, gọi hai mươi món sao ăn hết được? Lãng phí thế là không được đâu!',
            feedbackVi:
              'Lãng phí đồ ăn và thiếu ý tứ khi người khác mời khách.',
          },
          {
            id: 'hsk3-ex04-t1-c3',
            textZh: '饭馆里不让点菜，只能借图书馆的书。',
            pinyin: 'Fànguǎn lǐ bú ràng diǎncài, zhǐ néng jiè túshūguǎn de shū.',
            meaningVi: 'Trong quán ăn không cho gọi món đâu, chỉ được mượn sách thư viện thôi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '饭馆不点菜还叫饭馆吗？你是不是看菜单看得眼花啦？',
            npcReplyPinyin:
              'Fànguǎn bù diǎncài hái jiào fànguǎn ma? Nǐ shì bu shì kàn càidān kàn de yǎnhuā la?',
            npcReplyVi:
              'Quán ăn không gọi món thì còn gọi gì là quán ăn nữa? Em đọc thực đơn hoa cả mắt rồi à?',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi bối cảnh quán ăn.',
          },
        ],
      },
      {
        id: 'hsk3-ex04-t2',
        npcLineZh: '点得真不错！听说这里的酸菜鱼特别有名，咱们再加一道尝一尝好不好？',
        npcLinePinyin:
          'Diǎn de zhēn búcuò! Tīngshuō zhèlǐ de suāncàiyú tèbié yǒumíng, zánmen zài jiā yí dào cháng yi cháng hǎo bu hǎo?',
        npcLineVi:
          'Gọi chuẩn quá! Nghe nói món cá nấu dưa chua ở đây nổi tiếng lắm, anh em mình gọi thêm một phần nếm thử nhé?',
        contextHintVi:
          'Đồng tình vui vẻ dùng từ “尝尝” và dặn phục vụ gia giảm độ cay vừa miệng.',
        choices: [
          {
            id: 'hsk3-ex04-t2-c1',
            textZh: '好啊，我也早就想尝尝他家的酸菜鱼了！不过记得叫服务员少放一点儿辣。',
            pinyin:
              'Hǎo a, wǒ yě zǎojiù xiǎng chángchang tā jiā de suāncàiyú le! Búguò jìde jiào fúwùyuán shǎo fàng yìdiǎnr là.',
            meaningVi:
              'Vâng ạ, em cũng muốn nếm thử cá nấu dưa chua quán này lâu rồi! Nhưng nhớ dặn phục vụ cho ít cay thôi nhé anh.',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '没问题，就按你说的做微辣！再来两杯鲜榨橙汁饮料，完美！',
            npcReplyPinyin:
              'Méi wèntí, jiù àn nǐ shuō de zuò wēilà! Zài lái liǎng bēi xiānzhà chéngzhī yǐnliào, wánměi!',
            npcReplyVi:
              'Không vấn đề gì, làm cay nhẹ đúng ý em! Gọi thêm hai ly nước cam ép tươi nữa là tuyệt vời!',
            feedbackVi:
              'Rất hợp ý và khéo léo! Bạn dùng tốt cấu trúc lặp lại động từ “尝尝” và câu kiêm ngữ “叫服务员少放一点儿辣”.',
          },
          {
            id: 'hsk3-ex04-t2-c2',
            textZh: '我不吃鱼，你要点你自己付钱自己吃。',
            pinyin: 'Wǒ bù chī yú, nǐ yào diǎn nǐ zìjǐ fùqián zìjǐ chī.',
            meaningVi: 'Em không ăn cá, anh muốn gọi thì tự trả tiền tự ăn đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '今晚本来就是我请客呀，不爱吃鱼好好说就行，干嘛这么冲？',
            npcReplyPinyin:
              'Jīnwǎn běnlái jiùshì wǒ qǐngkè ya, bú ài chī yú hǎohāo shuō jiù xíng, gànmá zhème chòng?',
            npcReplyVi:
              'Tối nay vốn dĩ là anh mời mà, không thích ăn cá thì cứ nói nhẹ nhàng, sao phải gắt lên thế?',
            feedbackVi:
              'Cách từ chối quá gắt gỏng, làm mất không khí vui vẻ của bữa ăn.',
          },
          {
            id: 'hsk3-ex04-t2-c3',
            textZh: '酸菜鱼是一种用来踢足球的鞋子。',
            pinyin: 'Suāncàiyú shì yì zhǒng yòng lái tī zúqiú de xiézi.',
            meaningVi: 'Cá nấu dưa chua là một loại giày dùng để đá bóng ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，穿着鱼去踢足球？哥真服了你的脑洞！',
            npcReplyPinyin:
              'Hāhā, chuānzhe yú qù tī zúqiú? Gē zhēn fú le nǐ de nǎodòng!',
            npcReplyVi:
              'Ha ha, đi cá ra sân đá bóng à? Anh chịu thua trí tưởng tượng của em luôn!',
            feedbackVi:
              'Vô nghĩa và sai hoàn toàn nghĩa của tên món ăn.',
          },
        ],
      },
      {
        id: 'hsk3-ex04-t3',
        npcLineZh: '吃饱喝足真痛快！服务员，买单！等会儿咱们散步消消食再回去吧？',
        npcLinePinyin:
          'Chībǎo hēzú zhēn tòngkuai! Fúwùyuán, mǎidān! Děnghuìr zánmen sànbù xiāoxiaoshí zài huíqù ba?',
        npcLineVi:
          'Ăn no uống đủ đã quá! Phục vụ ơi, tính tiền! Lát nữa anh em mình đi bộ tiêu cơm rồi hãy về nhé?',
        contextHintVi:
          'Cảm ơn anh trai đã “请客” và vui vẻ đồng ý đi dạo trò chuyện cùng anh.',
        choices: [
          {
            id: 'hsk3-ex04-t3-c1',
            textZh: '谢谢哥请客，今晚吃得太开心了！好呀，咱们沿着马路散步聊聊天儿再回家。',
            pinyin:
              'Xièxie gē qǐngkè, jīnwǎn chī de tài kāixīn le! Hǎo ya, zánmen yánzhe mǎlù sànbù liáoliao tiānr zài huíjiā.',
            meaningVi:
              'Cảm ơn anh mời bữa nay, tối nay ăn vui quá ạ! Vâng, mình đi dạo dọc đường trò chuyện một chút rồi về nhà.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '走吧！以后你考试拿好成绩，哥还带你来尝更多好吃的！',
            npcReplyPinyin:
              'Zǒu ba! Yǐhòu nǐ kǎoshì ná hǎo chéngjì, gē hái dài nǐ lái cháng gèng duō hǎochī de!',
            npcReplyVi:
              'Đi thôi! Sau này em thi đạt thành tích tốt, anh lại đưa em đi thưởng thức thêm nhiều món ngon nữa!',
            feedbackVi:
              'Rất biết ơn và thân tình! Bạn dùng tự nhiên “谢谢哥请客” và “沿着马路散步”.',
          },
          {
            id: 'hsk3-ex04-t3-c2',
            textZh: '吃完了我马上打车先走，你自己散步吧。',
            pinyin: 'Chīwán le wǒ mǎshàng dǎchē xiān zǒu, nǐ zìjǐ sànbù ba.',
            meaningVi: 'Ăn xong em gọi taxi về trước luôn đây, anh tự đi dạo một mình đi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '喂，刚蹭完饭就撇下亲哥跑路，太不够意思了吧！',
            npcReplyPinyin:
              'Wèi, gāng cèngwán fàn jiù piēxià qīngē pǎolù, tài bú gòu yìsi le ba!',
            npcReplyVi:
              'Này, vừa ăn xong bữa mời đã bỏ mặc anh ruột chạy mất, thế thì vô tâm quá đấy!',
            feedbackVi:
              'Thiếu lịch sự và hờ hững với người vừa mời mình đi ăn.',
          },
          {
            id: 'hsk3-ex04-t3-c3',
            textZh: '买单的意思是把桌子搬回家。',
            pinyin: 'Mǎidān de yìsi shì bǎ zhuōzi bān huíjiā.',
            meaningVi: 'Tính tiền có nghĩa là khiêng cái bàn về nhà ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '你要是把饭馆桌子搬走，老板可要报警啦！买单就是结账付钱！',
            npcReplyPinyin:
              'Nǐ yàoshi bǎ fànguǎn zhuōzi bānzǒu, lǎobǎn kě yào bàojǐng la! Mǎidān jiùshì jiézhàng fùqián!',
            npcReplyVi:
              'Em mà khiêng bàn của quán đi là ông chủ báo công an đấy! “买单” nghĩa là thanh toán trả tiền!',
            feedbackVi:
              'Hiểu sai hoàn toàn nghĩa của từ giao tiếp “买单”.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 5 — HSK 3 · Bài 14 (Bạn gái × Ở trường)
  // ===========================================================================
  {
    id: 'hsk3_extra_05_ban_gai_o_truong_tushuguan',
    titleVi: 'Tìm sách học nhóm với bạn gái ở trường',
    titleZh: '在学校陪女朋友找借阅书',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 14 (这本书被别人借走了)',
    targetVocab: [
      { hanzi: '被', pinyin: 'bèi', meaningVi: 'bị, được (câu bị động)' },
      { hanzi: '借', pinyin: 'jiè', meaningVi: 'mượn, cho mượn' },
      { hanzi: '电子书', pinyin: 'diànzǐshū', meaningVi: 'sách điện tử (ebook)' },
      { hanzi: '报纸', pinyin: 'bàozhǐ', meaningVi: 'báo giấy' },
      { hanzi: '名人', pinyin: 'míngrén', meaningVi: 'danh nhân, người nổi tiếng' },
      { hanzi: '办法', pinyin: 'bànfǎ', meaningVi: 'cách làm, biện pháp' },
    ],
    npcId: 'ban_gai',
    locationId: 'o_truong',
    unlockExpCost: 40,
    rewardExp: 50,
    introVi:
      'Ở thư viện trường, cuốn tiểu sử danh nhân thầy giới thiệu vừa bị người khác mượn mất cuốn cuối cùng. Hãy bình tĩnh cùng bạn gái tìm giải pháp bằng sách điện tử và hẹn học nhóm nhé!',
    turns: [
      {
        id: 'hsk3-ex05-t1',
        npcLineZh:
          '真不巧！老师推荐的那本名人传记，图书馆里最后一本刚被别人借走了，下周还要写读后感呢！',
        npcLinePinyin:
          'Zhēn bùqiǎo! Lǎoshī tuījiàn de nà běn míngrén zhuànjì, túshūguǎn lǐ zuìhòu yì běn gāng bèi biérén jièzǒu le, xiàzhōu hái yào xiě dúhòugǎn ne!',
        npcLineVi:
          'Đúng là không may! Cuốn tiểu sử danh nhân thầy giới thiệu ấy, cuốn cuối cùng trong thư viện vừa bị người khác mượn mất rồi, tuần sau còn phải viết bài cảm nhận nữa!',
        contextHintVi:
          'Trấn an bạn gái, dùng “办法、电子书” để chủ động tìm bản ebook trên thư viện số.',
        choices: [
          {
            id: 'hsk3-ex05-t1-c1',
            textZh:
              '别着急，咱们一起想办法！我查一下学校电子图书馆，看看有没有这本书的电子书版本。',
            pinyin:
              'Bié zháojí, zánmen yìqǐ xiǎng bànfǎ! Wǒ chá yíxià xuéxiào diànzǐ túshūguǎn, kànkan yǒu méiyǒu zhè běn shū de diànzǐshū bǎnběn.',
            meaningVi:
              'Đừng lo, hai đứa mình cùng nghĩ cách nhé! Anh tra thử thư viện điện tử của trường xem có bản sách điện tử của cuốn này không.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '对呀，我急得都忘了学校有电子资源库！快帮我搜搜看！',
            npcReplyPinyin:
              'Duì ya, wǒ jí de dōu wàng le xuéxiào yǒu diànzǐ zīyuánkù! Kuài bāng wǒ sōusou kàn!',
            npcReplyVi:
              'Đúng rồi, em cuống quá quên mất trường có kho tài liệu điện tử! Mau tìm giúp em xem nào!',
            feedbackVi:
              'Rất tâm lý và chủ động giải quyết vấn đề! Bám sát chủ điểm Bài 14 về “被别人借走了” và “电子书”.',
          },
          {
            id: 'hsk3-ex05-t1-c2',
            textZh: '谁让你来这么晚？活该借不到！',
            pinyin: 'Shuí ràng nǐ lái zhème wǎn? Huógāi jiè bu dào!',
            meaningVi: 'Ai bảo em đến muộn thế? Đáng đời không mượn được!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我刚刚下课就跑过来了呀，你不安慰我还怪我，真讨厌！',
            npcReplyPinyin:
              'Wǒ gānggāng xiàkè jiù pǎo guòlái le ya, nǐ bù ānwèi wǒ hái guài wǒ, zhēn tǎoyàn!',
            npcReplyVi:
              'Em vừa tan học là chạy thẳng tới đây rồi mà, anh không an ủi còn trách móc, đáng ghét thật!',
            feedbackVi:
              'Trách móc nặng lời khiến bạn gái tủi thân khi đang lo lắng.',
          },
          {
            id: 'hsk3-ex05-t1-c3',
            textZh: '那就把图书馆的椅子借回家看吧。',
            pinyin: 'Nà jiù bǎ túshūguǎn de yǐzi jiè huíjiā kàn ba.',
            meaningVi: 'Thế thì mượn cái ghế của thư viện mang về nhà đọc đi.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '椅子上又没有字，借椅子回家怎么写读后感呀？',
            npcReplyPinyin:
              'Yǐzi shàng yòu méiyǒu zì, jiè yǐzi huíjiā zěnme xiě dúhòugǎn ya?',
            npcReplyVi:
              'Trên ghế có chữ nào đâu, mượn ghế về nhà thì viết bài cảm nhận kiểu gì hả anh?',
            feedbackVi:
              'Vô nghĩa và lệch hoàn toàn chủ đề tìm sách.',
          },
        ],
      },
      {
        id: 'hsk3-ex05-t2',
        npcLineZh:
          '太好了，居然真的有电子书，而且还能下载到平板里！你平时喜欢看纸质书还是电子书？',
        npcLinePinyin:
          'Tài hǎo le, jūrán zhēnde yǒu diànzǐshū, érqiě hái néng xiàzài dào píngbǎn lǐ! Nǐ píngshí xǐhuan kàn zhǐzhìshū háishì diànzǐshū?',
        npcLineVi:
          'May quá, vậy mà có sách điện tử thật, lại còn tải được về máy tính bảng nữa! Bình thường anh thích đọc sách giấy hay sách điện tử hơn?',
        contextHintVi:
          'Nêu ưu điểm cả hai loại sách một cách tự nhiên, khéo léo gắn với khoảnh khắc đọc sách cùng bạn gái.',
        choices: [
          {
            id: 'hsk3-ex05-t2-c1',
            textZh:
              '平时在学校查资料用电子书很方便，但周末陪你一起在草地上看纸质故事书更有感觉！',
            pinyin:
              'Píngshí zài xuéxiào chá zīliào yòng diànzǐshū hěn fāngbiàn, dàn zhōumò péi nǐ yìqǐ zài cǎodì shàng kàn zhǐzhì gùshishū gèng yǒu gǎnjué!',
            meaningVi:
              'Ngày thường ở trường tra tài liệu bằng sách điện tử rất tiện, nhưng cuối tuần cùng em ngồi trên bãi cỏ đọc sách truyện giấy vẫn có cảm giác hơn!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哇，我也这么觉得！那这周日天气好咱们就带书去草坪野餐看书吧！',
            npcReplyPinyin:
              'Wa, wǒ yě zhème juéde! Nà zhè zhōurì tiānqì hǎo zánmen jiù dài shū qù cǎopíng yěcān kànshū ba!',
            npcReplyVi:
              'Oa, em cũng thấy thế luôn! Vậy Chủ nhật này trời đẹp mình mang sách ra bãi cỏ dã ngoại đọc sách nhé!',
            feedbackVi:
              'Vừa logic theo chủ đề Bài 14 vừa cực kỳ ngọt ngào!',
          },
          {
            id: 'hsk3-ex05-t2-c2',
            textZh: '我最讨厌看书，一看到字就头疼。',
            pinyin: 'Wǒ zuì tǎoyàn kànshū, yí kàndào zì jiù tóuténg.',
            meaningVi: 'Anh ghét đọc sách nhất, cứ nhìn thấy chữ là đau đầu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '啊……那等会儿谁陪我一起看书讨论读后感呀？',
            npcReplyPinyin:
              'A... nà děnghuìr shuí péi wǒ yìqǐ kànshū tǎolùn dúhòugǎn ya?',
            npcReplyVi:
              'Á... vậy lát nữa ai đọc sách thảo luận bài cảm nhận cùng em đây?',
            feedbackVi:
              'Làm cụt hứng khi bạn gái đang rất vui vẻ chia sẻ sở thích đọc sách.',
          },
          {
            id: 'hsk3-ex05-t2-c3',
            textZh: '报纸是用来包饺子的。',
            pinyin: 'Bàozhǐ shì yòng lái bāo jiǎozi de.',
            meaningVi: 'Báo giấy là dùng để gói sủi cảo đấy.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '报纸上面都是油墨，怎么能包饺子呀？快别瞎说啦！',
            npcReplyPinyin:
              'Bàozhǐ shàngmiàn dōu shì yóumò, zěnme néng bāo jiǎozi ya? Kuài bié xiāshuō la!',
            npcReplyVi:
              'Trên báo toàn mực in, sao gói sủi cảo được chứ? Đừng nói linh tinh nữa!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi câu hỏi về sách giấy và sách điện tử.',
          },
        ],
      },
      {
        id: 'hsk3-ex05-t3',
        npcLineZh:
          '那咱们现在去自习室一起看第一章，看完去学校门口买两杯奶茶犒劳一下自己吧！',
        npcLinePinyin:
          'Nà zánmen xiànzài qù zìxíshì yìqǐ kàn dì yī zhāng, kànwán qù xuéxiào ménkǒu mǎi liǎng bēi nǎichá kàoláo yíxià zìjǐ ba!',
        npcLineVi:
          'Vậy bây giờ mình vào phòng tự học cùng đọc chương một, đọc xong ra cổng trường mua hai ly trà sữa tự thưởng nhé!',
        contextHintVi:
          'Hưởng ứng ngay bằng “一言为定” và chủ động mua nước mang vào phòng tự học.',
        choices: [
          {
            id: 'hsk3-ex05-t3-c1',
            textZh:
              '一言为定！你先找座位，我去买两瓶水带进去，咱们今天效率肯定特别高！',
            pinyin:
              'Yìyán wéidìng! Nǐ xiān zhǎo zuòwèi, wǒ qù mǎi liǎng píng shuǐ dài jìnqù, zánmen jīntiān xiàolǜ kěndìng tèbié gāo!',
            meaningVi:
              'Chốt vậy nhé! Em vào tìm chỗ ngồi trước đi, anh đi mua hai chai nước mang vào, hôm nay tụi mình học chắc chắn hiệu quả cực kỳ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '好嘞！我找靠窗亮堂的位子等你，待会儿见！',
            npcReplyPinyin:
              'Hǎolei! Wǒ zhǎo kàochuāng liàngtang de wèizi děng nǐ, dāihuìr jiàn!',
            npcReplyVi:
              'Ok luôn! Em tìm chỗ cạnh cửa sổ sáng sủa đợi anh nhé, lát gặp!',
            feedbackVi:
              'Chu đáo và ăn ý! Bạn dùng thành ngữ “一言为定” và lượng từ “两瓶水” cực chuẩn.',
          },
          {
            id: 'hsk3-ex05-t3-c2',
            textZh: '你自己去自习室吧，我要去打游戏了。',
            pinyin: 'Nǐ zìjǐ qù zìxíshì ba, wǒ yào qù dǎ yóuxì le.',
            meaningVi: 'Em tự vào phòng tự học đi, anh đi chơi game đây.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼，说好一起学习的，你又只顾着打游戏，不理你了！',
            npcReplyPinyin:
              'Hēng, shuōhǎo yìqǐ xuéxí de, nǐ yòu zhǐ gùzhe dǎ yóuxì, bù lǐ nǐ le!',
            npcReplyVi:
              'Hừ, đã hẹn học chung rồi mà anh lại chỉ ham chơi game, không thèm để ý anh nữa!',
            feedbackVi:
              'Bỏ rơi bạn gái làm mất điểm nghiêm trọng.',
          },
          {
            id: 'hsk3-ex05-t3-c3',
            textZh: '自习室里可以大声唱歌跳舞。',
            pinyin: 'Zìxíshì lǐ kěyǐ dàshēng chànggē tiàowǔ.',
            meaningVi: 'Trong phòng tự học có thể hát hò nhảy múa thật to.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '自习室必须保持安静呀，唱歌跳舞会被管理员请出去的！',
            npcReplyPinyin:
              'Zìxíshì bìxū bǎochí ānjìng ya, chànggē tiàowǔ huì bèi guǎnlǐyuán qǐng chūqù de!',
            npcReplyVi:
              'Phòng tự học bắt buộc phải giữ yên lặng mà, hát nhảy sẽ bị quản lý mời ra ngoài đấy!',
            feedbackVi:
              'Sai hoàn toàn nội quy phòng tự học ở trường.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 6 — HSK 3 · Bài 3 & 13 (Bà hàng xóm × Phòng khách)
  // ===========================================================================
  {
    id: 'hsk3_extra_06_hang_xom_phong_khach_cha',
    titleVi: 'Tiếp bà hàng xóm sang phòng khách chơi uống trà',
    titleZh: '在客厅招待邻居阿姨喝茶做客',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 3 & 13 (这个小区挺好的 / 做客)',
    targetVocab: [
      { hanzi: '做客', pinyin: 'zuòkè', meaningVi: 'đến chơi nhà, làm khách' },
      { hanzi: '小区', pinyin: 'xiǎoqū', meaningVi: 'khu chung cư, khu dân cư' },
      { hanzi: '客厅', pinyin: 'kètīng', meaningVi: 'phòng khách' },
      { hanzi: '四季', pinyin: 'sìjì', meaningVi: 'bốn mùa' },
      { hanzi: '北方', pinyin: 'běifāng', meaningVi: 'miền Bắc' },
      { hanzi: '聊天儿', pinyin: 'liáotiānr', meaningVi: 'trò chuyện, tán gẫu' },
    ],
    npcId: 'hang_xom',
    locationId: 'phong_khach',
    unlockExpCost: 50,
    rewardExp: 50,
    introVi:
      'Bà hàng xóm mang hộp trà mới từ quê sang phòng khách nhà bạn chơi. Hãy đón tiếp khách lớn tuổi thật chu đáo, khen khu phố khéo léo và trò chuyện thân thiện nhé!',
    turns: [
      {
        id: 'hsk3-ex06-t1',
        npcLineZh:
          '小原，阿姨带了一盒老家寄来的新茶过来做客，你们家客厅收拾得真干净亮堂！',
        npcLinePinyin:
          'Xiǎo Yuán, āyí dài le yì hé lǎojiā jìlái de xīnchá guòlái zuòkè, nǐmen jiā kètīng shōushi de zhēn gānjìng liàngtang!',
        npcLineVi:
          'Tiểu Nguyên à, cô mang một hộp trà mới quê gửi lên sang nhà chơi, phòng khách nhà cháu dọn dẹp sạch sẽ sáng sủa quá!',
        contextHintVi:
          'Mời bà hàng xóm ngồi, cảm ơn món quà trà mới và chủ động đi đun nước pha trà.',
        choices: [
          {
            id: 'hsk3-ex06-t1-c1',
            textZh:
              '阿姨快请坐！您来家里做客我们太高兴了，您还这么客气带新茶来，我马上去烧水泡茶！',
            pinyin:
              'Āyí kuài qǐngzuò! Nín lái jiālǐ zuòkè wǒmen tài gāoxìng le, nín hái zhème kèqi dài xīnchá lái, wǒ mǎshàng qù shāoshuǐ pàochá!',
            meaningVi:
              'Cháu mời cô ngồi ạ! Cô sang nhà chơi cả nhà cháu vui quá, cô lại còn khách sáo mang trà mới sang nữa, cháu đi đun nước pha trà ngay đây ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哎哟，小原真懂礼貌！不用忙活太久，咱俩坐这儿随便聊聊就行！',
            npcReplyPinyin:
              'Āiyō, Xiǎo Yuán zhēn dǒng lǐmào! Búyòng mánghuo tài jiǔ, zán liǎ zuò zhèr suíbiàn liáoliao jiù xíng!',
            npcReplyVi:
              'Ôi chao, Tiểu Nguyên lễ phép quá! Không cần bận rộn lâu đâu, hai cô cháu mình ngồi đây trò chuyện thoải mái là được!',
            feedbackVi:
              'Đúng chuẩn phép lịch sự tiếp khách Á Đông! Dùng mượt từ “做客、客气、泡茶”.',
          },
          {
            id: 'hsk3-ex06-t1-c2',
            textZh: '茶叶放门口就行，我现在没空招待您。',
            pinyin: 'Cháyè fàng ménkǒu jiù xíng, wǒ xiànzài méikòng zhāodài nín.',
            meaningVi: 'Trà cứ để ngoài cửa là được, giờ cháu không rảnh tiếp cô đâu.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哎呀，那真不好意思打扰你了，阿姨先回去了……',
            npcReplyPinyin:
              'Āiyā, nà zhēn bù hǎoyìsi dǎrǎo nǐ le, āyí xiān huíqù le...',
            npcReplyVi: 'Ôi chà, vậy ngại quá làm phiền cháu rồi, cô về trước đây...',
            feedbackVi:
              'Quá vô lễ với hàng xóm lớn tuổi sang chơi nhà.',
          },
          {
            id: 'hsk3-ex06-t1-c3',
            textZh: '我们家客厅在海边游泳池里。',
            pinyin: 'Wǒmen jiā kètīng zài hǎibiān yóuyǒngchí lǐ.',
            meaningVi: 'Phòng khách nhà cháu nằm trong bể bơi ngoài bãi biển ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，客厅在游泳池里那沙发不都泡坏啦？小原真爱开玩笑！',
            npcReplyPinyin:
              'Hāhā, kètīng zài yóuyǒngchí lǐ nà shāfā bù dōu pàohuài la? Xiǎo Yuán zhēn ài kāi wánxiào!',
            npcReplyVi:
              'Ha ha, phòng khách ở trong bể bơi thì sofa ngâm hỏng hết sao? Tiểu Nguyên hay đùa quá!',
            feedbackVi:
              'Vô nghĩa, lệch khỏi tình huống đón khách tại phòng khách.',
          },
        ],
      },
      {
        id: 'hsk3-ex06-t2',
        npcLineZh: '搬到这个小区快一年了，你们一家人住得还习惯吗？觉得这里的环境怎么样？',
        npcLinePinyin:
          'Bān dào zhège xiǎoqū kuài yì nián le, nǐmen yìjiārén zhù de hái xíguàn ma? Juéde zhèlǐ de huánjìng zěnmeyàng?',
        npcLineVi:
          'Chuyển đến khu chung cư này gần một năm rồi, cả nhà cháu ở có quen không? Thấy môi trường ở đây thế nào?',
        contextHintVi:
          'Bám câu chủ đề Bài 3 “这个小区挺好的”, khen tiện ích và sự nhiệt tình của hàng xóm.',
        choices: [
          {
            id: 'hsk3-ex06-t2-c1',
            textZh:
              '这个小区挺好的！交通方便，楼下又有花园，而且邻居们都很热情，我们住得特别开心！',
            pinyin:
              'Zhège xiǎoqū tǐng hǎo de! Jiāotōng fāngbiàn, lóuxià yòu yǒu huāyuán, érqiě línjūmen dōu hěn rèqíng, wǒmen zhù de tèbié kāixīn!',
            meaningVi:
              'Khu này thích lắm cô ạ! Giao thông thuận tiện, dưới nhà lại có vườn hoa, hơn nữa hàng xóm ai cũng nhiệt tình, nhà cháu ở rất vui ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '是呀，远亲不如近邻嘛，大家住一块儿互相照应最暖心了！',
            npcReplyPinyin:
              'Shì ya, yuǎnqīn bùrú jìnlín ma, dàjiā zhù yíkuàir hùxiāng zhàoyìng zuì nuǎnxīn le!',
            npcReplyVi:
              'Đúng thế, bán anh em xa mua láng giềng gần mà, ở cùng nhau quan tâm lẫn nhau là ấm lòng nhất!',
            feedbackVi:
              'Cực kỳ khéo léo! Bạn dùng chuẩn mẫu Bài 3 “这个小区挺好的” và ghi điểm lớn với hàng xóm.',
          },
          {
            id: 'hsk3-ex06-t2-c2',
            textZh: '这个小区太差劲了，邻居都很吵。',
            pinyin: 'Zhège xiǎoqū tài chàjìn le, línjū dōu hěn chǎo.',
            meaningVi: 'Khu này tệ lắm cô ạ, hàng xóm ai cũng ồn ào.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '咳咳，阿姨平时走路都很轻的，真不知道吵到你哪儿了……',
            npcReplyPinyin:
              'Kéke, āyí píngshí zǒulù dōu hěn qīng de, zhēn bù zhīdào chǎo dào nǐ nǎr le...',
            npcReplyVi:
              'Khụ khụ, bình thường cô đi đứng nhẹ nhàng lắm mà, không biết đã làm ồn cháu chỗ nào...',
            feedbackVi:
              'Chê hàng xóm thẳng mặt bà hàng xóm là cách giao tiếp rất thiếu tế nhị.',
          },
          {
            id: 'hsk3-ex06-t2-c3',
            textZh: '我把小区装进了我的钱包里。',
            pinyin: 'Wǒ bǎ xiǎoqū zhuāng jìn le wǒ de qiánbāo lǐ.',
            meaningVi: 'Cháu nhét cả khu chung cư vào ví tiền của cháu rồi ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '这么大个小区怎么装进钱包里？你是说门禁卡放钱包里了吧？',
            npcReplyPinyin:
              'Zhème dà ge xiǎoqū zěnme zhuāng jìn qiánbāo lǐ? Nǐ shì shuō ménjìnkǎ fàng qiánbāo lǐ le ba?',
            npcReplyVi:
              'Khu chung cư to thế sao bỏ vừa ví? Cháu định nói là thẻ ra vào để trong ví đúng không?',
            feedbackVi:
              'Vô nghĩa, không trả lời đúng câu hỏi về môi trường sống.',
          },
        ],
      },
      {
        id: 'hsk3-ex06-t3',
        npcLineZh:
          '哈哈，听你这么说阿姨真开心！下个月我女儿从北方回来休假，到时候介绍你们认识认识一起聊天儿！',
        npcLinePinyin:
          'Hāhā, tīng nǐ zhème shuō āyí zhēn kāixīn! Xià gè yuè wǒ nǚ\'ér cóng běifāng huílái xiūjià, dào shíhou jièshào nǐmen rènshi rènshi yìqǐ liáotiānr!',
        npcLineVi:
          'Ha ha, nghe cháu nói thế cô vui quá! Tháng sau con gái cô từ miền Bắc về nghỉ phép, đến lúc đó cô giới thiệu cho hai đứa làm quen trò chuyện nhé!',
        contextHintVi:
          'Vui vẻ đón nhận lời giới thiệu, mời chị sang nhà uống trà “聊天儿”.',
        choices: [
          {
            id: 'hsk3-ex06-t3-c1',
            textZh: '太好了阿姨！到时候欢迎姐姐来家里玩，咱们一起喝茶聊天儿，肯定特别热闹！',
            pinyin:
              'Tài hǎo le āyí! Dào shíhou huānyíng jiějie lái jiālǐ wán, zánmen yìqǐ hēchá liáotiānr, kěndìng tèbié rènao!',
            meaningVi:
              'Hay quá cô ơi! Đến lúc đó hoan nghênh chị sang nhà cháu chơi, cả nhà mình cùng uống trà trò chuyện chắc chắn vui lắm ạ!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '一言为定！那阿姨先把新茶泡上，你尝尝这茶香不香！',
            npcReplyPinyin:
              'Yìyán wéidìng! Nà āyí xiān bǎ xīnchá pàoshàng, nǐ chángchang zhè chá xiāng bu xiāng!',
            npcReplyVi:
              'Chốt thế nhé! Để cô pha trà mới trước, cháu nếm thử xem trà này có thơm không nhé!',
            feedbackVi:
              'Thân thiện, lịch sự và tạo thiện cảm tuyệt đối với hàng xóm!',
          },
          {
            id: 'hsk3-ex06-t3-c2',
            textZh: '我不想认识你女儿，别乱介绍。',
            pinyin: 'Wǒ bù xiǎng rènshi nǐ nǚ\'ér, bié luàn jièshào.',
            meaningVi: 'Cháu không muốn quen con gái cô đâu, đừng giới thiệu linh tinh.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哎哟，阿姨就是想着年轻人多交个朋友，不愿意就算啦。',
            npcReplyPinyin:
              'Āiyō, āyí jiùshì xiǎngzhe niánqīngrén duō jiāo ge péngyou, bú yuànyì jiù suàn la.',
            npcReplyVi:
              'Ôi chà, cô chỉ nghĩ thanh niên thêm bạn thêm vui, không thích thì thôi vậy.',
            feedbackVi:
              'Cách đáp lại quá cục súc, dễ làm mất lòng người lớn.',
          },
          {
            id: 'hsk3-ex06-t3-c3',
            textZh: '北方的人冬天都不吃饭。',
            pinyin: 'Běifāng de rén dōngtiān dōu bù chīfàn.',
            meaningVi: 'Người miền Bắc mùa đông đều không ăn cơm ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '怎么可能不吃饭呀？北方冬天冷，更要吃热乎饺子和火锅呢！',
            npcReplyPinyin:
              'Zěnme kěnéng bù chīfàn ya? Běifāng dōngtiān lěng, gèng yào chī rèhu jiǎozi hé huǒguō ne!',
            npcReplyVi:
              'Sao lại không ăn cơm được? Mùa đông miền Bắc lạnh, càng phải ăn sủi cảo nóng và lẩu ấy chứ!',
            feedbackVi:
              'Lạc đề và sai thực tế đời sống.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 7 — HSK 3 · Bài 7 (Cô bán thịt × Ở chợ)
  // ===========================================================================
  {
    id: 'hsk3_extra_07_co_ban_thit_o_cho_niunai',
    titleVi: 'Mua thịt bò & sườn nấu canh ở chợ',
    titleZh: '在菜市场挑牛肉和排骨炖汤',
    level: 'HSK3',
    difficulty: 'medium',
    lessonRef: 'HSK 3 · Bài 7 (斤 / 新鲜 / 便宜 / 决定)',
    targetVocab: [
      { hanzi: '公斤', pinyin: 'gōngjīn', meaningVi: 'ki-lô-gam (kg)' },
      { hanzi: '斤', pinyin: 'jīn', meaningVi: 'cân Trung Quốc (500g)' },
      { hanzi: '新鲜', pinyin: 'xīnxiān', meaningVi: 'tươi mới' },
      { hanzi: '便宜', pinyin: 'piányi', meaningVi: 'rẻ' },
      { hanzi: '决定', pinyin: 'juédìng', meaningVi: 'quyết định' },
      { hanzi: '合适', pinyin: 'héshì', meaningVi: 'phù hợp, thích hợp' },
    ],
    npcId: 'co_ban_thit',
    locationId: 'o_cho',
    unlockExpCost: 50,
    rewardExp: 50,
    introVi:
      'Bạn ra chợ mua nguyên liệu hầm canh tẩm bổ cho bố. Cô bán thịt đang có cả nạm bò lẫn sườn tươi — hãy hỏi tư vấn, chốt số cân và mặc cả thật duyên nhé!',
    turns: [
      {
        id: 'hsk3-ex07-t1',
        npcLineZh: '小原今天想做什么菜呀？我这儿刚到了新鲜的牛腩和排骨，炖汤都特别香！',
        npcLinePinyin:
          'Xiǎo Yuán jīntiān xiǎng zuò shénme cài ya? Wǒ zhèr gāng dào le xīnxiān de niúnǎn hé páigǔ, dùntāng dōu tèbié xiāng!',
        npcLineVi:
          'Tiểu Nguyên hôm nay định nấu món gì thế? Cô mới nhập nạm bò và sườn tươi ngon lắm, hầm canh đều cực thơm!',
        contextHintVi:
          'Chào cô bán thịt và hỏi xem nạm bò hay sườn “合适” để hầm canh cho bố hơn.',
        choices: [
          {
            id: 'hsk3-ex07-t1-c1',
            textZh: '阿姨好！我爸最近喜欢喝汤，您觉得牛腩和排骨哪个炖汤更合适？',
            pinyin:
              'Āyí hǎo! Wǒ bà zuìjìn xǐhuan hētāng, nín juéde niúnǎn hé páigǔ nǎge dùntāng gèng héshì?',
            meaningVi:
              'Cháu chào cô ạ! Dạo này bố cháu thích uống canh, cô thấy nạm bò với sườn thì loại nào hầm canh hợp hơn ạ?',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '哎呀真孝顺！给长辈喝的话，阿姨肯定给你挑最合适的！',
            npcReplyPinyin:
              'Āiyā zhēn xiàoshùn! Gěi zhǎngbèi hē de huà, āyí kěndìng gěi nǐ tiāo zuì héshì de!',
            npcReplyVi:
              'Ôi chao hiếu thảo quá! Nấu cho người lớn uống thì cô nhất định chọn loại hợp nhất cho cháu!',
            feedbackVi:
              'Tự nhiên và lễ phép! Bạn biết hỏi kinh nghiệm người bán và dùng chính xác từ “合适”.',
          },
          {
            id: 'hsk3-ex07-t1-c2',
            textZh: '牛腩和排骨都不好吃，我只是路过看看。',
            pinyin: 'Niúnǎn hé páigǔ dōu bù hǎochī, wǒ zhǐshì lùguò kànkan.',
            meaningVi: 'Nạm bò với sườn đều dở lắm, cháu chỉ đi ngang xem chơi thôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哎，不买就不买，干嘛站摊子前面说我肉不好吃呀？',
            npcReplyPinyin:
              'Āi, bù mǎi jiù bù mǎi, gànmá zhàn tānzi qiánmiàn shuō wǒ ròu bù hǎochī ya?',
            npcReplyVi:
              'Chà, không mua thì thôi, sao lại đứng trước sạp chê thịt của cô không ngon thế?',
            feedbackVi:
              'Nói năng kém duyên, dễ gây mất thiện cảm khi đi chợ.',
          },
          {
            id: 'hsk3-ex07-t1-c3',
            textZh: '我想买一公斤相机回家炖汤。',
            pinyin: 'Wǒ xiǎng mǎi yì gōngjīn xiàngjī huíjiā dùntāng.',
            meaningVi: 'Cháu muốn mua một ki-lô-gam máy ảnh về hầm canh ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '相机是电子产品，哪能炖汤呀？阿姨这儿只卖新鲜肉！',
            npcReplyPinyin:
              'Xiàngjī shì diànzǐ chǎnpǐn, nǎ néng dùntāng ya? Āyí zhèr zhǐ mài xīnxiān ròu!',
            npcReplyVi:
              'Máy ảnh là đồ điện tử, sao hầm canh được? Sạp cô chỉ bán thịt tươi thôi!',
            feedbackVi:
              'Vô nghĩa, nhầm lẫn danh từ hoàn toàn.',
          },
        ],
      },
      {
        id: 'hsk3-ex07-t2',
        npcLineZh:
          '给爸爸喝的话，买排骨炖萝卜汤最合适，清淡又营养！一斤三十四块，你要几斤？',
        npcLinePinyin:
          'Gěi bàba hē de huà, mǎi páigǔ dùn luóbo tāng zuì héshì, qīngdàn yòu yíngyǎng! Yì jīn sānshísì kuài, nǐ yào jǐ jīn?',
        npcLineVi:
          'Nấu cho bố uống thì mua sườn hầm củ cải hợp nhất, thanh đạm lại bổ dưỡng! Một cân Trung (500g) ba mươi tư tệ, cháu lấy mấy cân?',
        contextHintVi:
          'Chốt mua bằng “决定、斤”, nhờ cô chặt miếng nhỏ và hỏi bớt giá khéo léo bằng “便宜”.',
        choices: [
          {
            id: 'hsk3-ex07-t2-c1',
            textZh:
              '听您的！那我决定买一斤半排骨，麻烦阿姨帮我剁成小块儿，能便宜一点儿吗？',
            pinyin:
              'Tīng nín de! Nà wǒ juédìng mǎi yì jīn bàn páigǔ, máfan āyí bāng wǒ duò chéng xiǎokuàir, néng piányi yìdiǎnr ma?',
            meaningVi:
              'Nghe lời cô ạ! Vậy cháu quyết định mua một cân rưỡi sườn, phiền cô chặt thành miếng nhỏ giúp cháu, có bớt được chút nào không cô?',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '好嘞，给你挑肉最厚实的肋排！马上帮你剁得整整齐齐！',
            npcReplyPinyin:
              'Hǎolei, gěi nǐ tiāo ròu zuì hòushi de lèipái! Mǎshàng bāng nǐ duò de zhěngzhěng qíqí!',
            npcReplyVi:
              'Được ngay, cô chọn cho cháu dẻ sườn dày thịt nhất! Chặt vuông vắn ngay đây!',
            feedbackVi:
              'Quá chuẩn thực tế đi chợ! Dùng trọn bộ “决定、斤、麻烦、便宜一点儿”.',
          },
          {
            id: 'hsk3-ex07-t2-c2',
            textZh: '三十四块抢钱呢？两块钱卖给我！',
            pinyin: 'Sānshísì kuài qiǎngqián ne? Liǎng kuài qián mài gěi wǒ!',
            meaningVi: 'Ba mươi tư tệ là cướp tiền à? Hai tệ bán cho cháu đi!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '两块钱连根葱都快买不到了，小伙子可别这么开玩笑！',
            npcReplyPinyin:
              'Liǎng kuài qián lián gēn cōng dōu kuài mǎi bu dào le, xiǎohuǒzi kě bié zhème kāi wánxiào!',
            npcReplyVi:
              'Hai tệ đến bó hành cũng sắp chẳng mua nổi rồi, cậu đừng đùa kiểu thế nhé!',
            feedbackVi:
              'Mặc cả quá đáng và dùng từ xúc phạm người bán.',
          },
          {
            id: 'hsk3-ex07-t2-c3',
            textZh: '给我来两千公斤，我用口袋装回去。',
            pinyin: 'Gěi wǒ lái liǎngqiān gōngjīn, wǒ yòng kǒudài zhuāng huíqù.',
            meaningVi: 'Lấy cho cháu hai nghìn ki-lô-gam, cháu bỏ túi quần mang về.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '两千公斤得开大卡车拉呀，口袋哪儿装得下？你再想想买几斤！',
            npcReplyPinyin:
              'Liǎngqiān gōngjīn děi kāi dà kǎchē lā ya, kǒudài nǎr zhuāng de xià? Nǐ zài xiǎngxiang mǎi jǐ jīn!',
            npcReplyVi:
              'Hai tấn phải lái xe tải lớn tới chở chứ túi quần sao đựng nổi? Cháu nghĩ lại xem mua mấy cân đi!',
            feedbackVi:
              'Số lượng hoàn toàn phi thực tế.',
          },
        ],
      },
      {
        id: 'hsk3-ex07-t3',
        npcLineZh:
          '行，老熟人了，算你五十块整！回家炖汤记得先焯一下水，汤才清甜不油腻！',
        npcLinePinyin:
          'Xíng, lǎo shúrén le, suàn nǐ wǔshí kuài zhěng! Huíjiā dùntāng jìde xiān chāo yíxià shuǐ, tāng cái qīngtián bù yóunì!',
        npcLineVi:
          'Thôi được, khách quen cả rồi, tính cháu tròn năm mươi tệ! Về hầm canh nhớ chần sơ qua nước sôi trước thì nước dùng mới ngọt thanh không ngấy nhé!',
        contextHintVi:
          'Cảm ơn cô bằng cấu trúc “不仅……还……”, báo đã thanh toán và chúc cô đắt hàng.',
        choices: [
          {
            id: 'hsk3-ex07-t3-c1',
            textZh: '谢谢阿姨不仅给了优惠还教我做菜秘诀！钱已转给您了，祝您生意兴隆！',
            pinyin:
              'Xièxie āyí bùjǐn gěi le yōuhuì hái jiāo wǒ zuòcài mìjué! Qián yǐ zhuǎn gěi nín le, zhù nín shēngyì xīnglóng!',
            meaningVi:
              'Cảm ơn cô không những giảm giá mà còn chỉ cho cháu bí quyết nấu ăn nữa! Cháu chuyển tiền rồi ạ, chúc cô buôn may bán đắt!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '收到了！慢走啊小原，炖好汤记得让你爸多喝两碗！',
            npcReplyPinyin:
              'Shōudào le! Mànzǒu a Xiǎo Yuán, dùnhǎo tāng jìde ràng nǐ bà duō hē liǎng wǎn!',
            npcReplyVi:
              'Cô nhận được rồi! Về cẩn thận nhé Tiểu Nguyên, hầm canh xong nhớ bảo bố uống thêm hai bát nhé!',
            feedbackVi:
              'Xuất sắc! Bạn sử dụng mượt mà liên từ “不仅……还……” và lời chúc “生意兴隆” rất được lòng người bán.',
          },
          {
            id: 'hsk3-ex07-t3-c2',
            textZh: '五十块还是太贵，我不要了！',
            pinyin: 'Wǔshí kuài háishì tài guì, wǒ bú yào le!',
            meaningVi: 'Năm mươi tệ vẫn đắt quá, cháu không lấy nữa đâu!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '我都按你要求剁成小块装好袋了，怎么能说不要就不要呢？',
            npcReplyPinyin:
              'Wǒ dōu àn nǐ yāoqiú duò chéng xiǎokuài zhuānghǎo dài le, zěnme néng shuō bú yào jiù bú yào ne?',
            npcReplyVi:
              'Cô đã chặt nhỏ đóng túi đúng theo yêu cầu cháu rồi, sao lại nói không lấy là bỏ đi thế?',
            feedbackVi:
              'Lật kèo sau khi người bán đã chặt sườn và giảm giá là thiếu uy tín.',
          },
          {
            id: 'hsk3-ex07-t3-c3',
            textZh: '焯水是不是把排骨放进冰箱冷冻？',
            pinyin: 'Chāoshuǐ shì bu shì bǎ páigǔ fàng jìn bīngxiāng lěngdòng?',
            meaningVi: 'Chần nước sôi có phải là bỏ sườn vào ngăn đá tủ lạnh không ạ?',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '不是冷冻啦，是冷水下锅煮开撇掉浮沫再炖汤！',
            npcReplyPinyin:
              'Bú shì lěngdòng la, shì lěngshuǐ xiàguō zhǔkāi piēdiào fúmò zài dùntāng!',
            npcReplyVi:
              'Không phải cấp đông đâu, là cho vào nồi nước lạnh đun sôi vớt bọt rồi mới đem hầm canh!',
            feedbackVi:
              'Hiểu sai nghĩa của động từ nấu nướng “焯水”.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 8 — HSK 3 · Bài 1 & 6 (Tài xế Taxi × Ở trên xe) — MỨC KHÓ
  // ===========================================================================
  {
    id: 'hsk3_extra_08_taxi_tren_xe_qifei',
    titleVi: 'Xử lý tình huống gấp trên taxi ra sân bay',
    titleZh: '坐出租车赶飞机遇航班变动',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Bài 1 & 6 (机场 / 起飞 / 晚点 / 着急)',
    targetVocab: [
      { hanzi: '起飞', pinyin: 'qǐfēi', meaningVi: 'cất cánh' },
      { hanzi: '晚点', pinyin: 'wǎndiǎn', meaningVi: 'trễ chuyến, chậm giờ' },
      { hanzi: '着急', pinyin: 'zháojí', meaningVi: 'lo lắng, sốt ruột' },
      { hanzi: '护照', pinyin: 'hùzhào', meaningVi: 'hộ chiếu' },
      { hanzi: '查', pinyin: 'chá', meaningVi: 'tra cứu, kiểm tra' },
      { hanzi: '如果', pinyin: 'rúguǒ', meaningVi: 'nếu như' },
    ],
    npcId: 'tai_xe_taxi',
    locationId: 'tren_xe',
    unlockExpCost: 70,
    rewardExp: 80,
    introVi:
      'Bạn vội vã bắt taxi ra sân bay để kịp giờ bay. Trong tình huống gấp gáp, hãy giữ bình tĩnh, tôn trọng an toàn giao thông, kiểm tra hộ chiếu và cập nhật giờ bay thật khéo nhé!',
    turns: [
      {
        id: 'hsk3-ex08-t1',
        npcLineZh:
          '小伙子，你这趟航班几点起飞呀？看你刚才上车满头大汗的，是不是怕来不及办理登机？',
        npcLinePinyin:
          'Xiǎohuǒzi, nǐ zhè tàng hángbān jǐ diǎn qǐfēi ya? Kàn nǐ gāngcái shàngchē mǎntóu dàhàn de, shì bu shì pà láibují bànlǐ dēngjī?',
        npcLineVi:
          'Chàng trai, chuyến bay của cậu mấy giờ cất cánh thế? Thấy lúc nãy lên xe cậu đổ mồ hôi đầm đìa, sợ không kịp làm thủ tục lên máy bay à?',
        contextHintVi:
          'Báo giờ “起飞”, bày tỏ tâm lý “着急” nhưng vẫn tôn trọng an toàn lái xe và chủ động “查” xem có “晚点” không.',
        choices: [
          {
            id: 'hsk3-ex08-t1-c1',
            textZh:
              '本来是十点半起飞，所以我有点儿着急；不过您稳着开，安全第一，我先用手机查一下航班有没有晚点。',
            pinyin:
              'Běnlái shì shí diǎn bàn qǐfēi, suǒyǐ wǒ yǒudiǎnr zháojí; búguò nín wěnzhe kāi, ānquán dìyī, wǒ xiān yòng shǒujī chá yíxià hángbān yǒu méiyǒu wǎndiǎn.',
            meaningVi:
              'Vốn là mười giờ rưỡi cất cánh nên cháu hơi sốt ruột; nhưng bác cứ lái vững tay, an toàn là trên hết, cháu dùng điện thoại tra xem chuyến bay có bị trễ không đã.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '好小伙！赶时间还懂得安全第一，你放心，前面高架通畅着呢！',
            npcReplyPinyin:
              'Hǎo xiǎohuǒ! Gǎn shíjiān hái dǒngde ānquán dìyī, nǐ fàngxīn, qiánmiàn gāojià tōngchàngzhe ne!',
            npcReplyVi:
              'Chàng trai khá lắm! Vội mà vẫn hiểu an toàn là trên hết, cậu yên tâm, cầu vượt phía trước đang rất thoáng!',
            feedbackVi:
              'Xử lý cực kỳ chín chắn! Bạn dùng chuẩn bộ từ “起飞、着急、查、晚点” và giữ thái độ bình tĩnh.',
          },
          {
            id: 'hsk3-ex08-t1-c2',
            textZh: '别废话了，闯红灯也必须十分钟把我送到机场！',
            pinyin:
              'Bié fèihuà le, chuǎng hóngdēng yě bìxū shí fēnzhōng bǎ wǒ sòng dào jīchǎng!',
            meaningVi: 'Đừng nói nhiều nữa, vượt đèn đỏ cũng phải đưa tôi tới sân bay trong mười phút!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '那可绝对不行！闯红灯既违法又拿命开玩笑，谁都不能这么开！',
            npcReplyPinyin:
              'Nà kě juéduì bù xíng! Chuǎng hóngdēng jì wéifǎ yòu ná mìng kāi wánxiào, shuí dōu bù néng zhème kāi!',
            npcReplyVi:
              'Tuyệt đối không được! Vượt đèn đỏ vừa phạm luật vừa đùa với tính mạng, không ai được phép lái thế đâu!',
            feedbackVi:
              'Yêu cầu vượt đèn đỏ cực kỳ nguy hiểm và bất lịch sự với bác tài.',
          },
          {
            id: 'hsk3-ex08-t1-c3',
            textZh: '我的飞机是坐高铁起飞的，不会晚点。',
            pinyin: 'Wǒ de fēijī shì zuò gāotiě qǐfēi de, bú huì wǎndiǎn.',
            meaningVi: 'Máy bay của cháu đi tàu cao tốc để cất cánh nên không trễ đâu ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '飞机怎么坐高铁起飞呀？小伙子你别急糊涂了，快看航旅软件查查！',
            npcReplyPinyin:
              'Fēijī zěnme zuò gāotiě qǐfēi ya? Xiǎohuǒzi nǐ bié jí hútu le, kuài kàn hánglǚ ruǎnjiàn cháchá!',
            npcReplyVi:
              'Máy bay sao đi tàu cao tốc cất cánh được? Cậu đừng vội quá mà nói nhầm, mau mở app tra giờ bay đi!',
            feedbackVi:
              'Câu nói vô nghĩa, nhầm lẫn giữa hai phương tiện giao thông.',
          },
        ],
      },
      {
        id: 'hsk3-ex08-t2',
        npcLineZh:
          '哈哈，心态不错！对了，出发前最重要的一件事：你的护照和身份证都确认带在身上了吧？',
        npcLinePinyin:
          'Hāhā, xīntài búcuò! Duìle, chūfā qián zuì zhòngyào de yí jiàn shì: nǐ de hùzhào hé shēnfènzhèng dōu quèrèn dài zài shēnshàng le ba?',
        npcLineVi:
          'Ha ha, tâm lý vững đấy! À đúng rồi, việc quan trọng nhất trước khi đi: hộ chiếu và căn cước cậu đã kiểm tra kỹ là mang theo bên mình chưa?',
        contextHintVi:
          'Cảm ơn bác tài nhắc nhở, kiểm tra lại “护照” và báo tin vui chuyến bay “晚点” nên hoàn toàn kịp giờ.',
        choices: [
          {
            id: 'hsk3-ex08-t2-c1',
            textZh:
              '谢谢师傅提醒！刚才差点儿忘了检查，还好护照就在外套内袋里，而且手机显示航班晚点了三十分钟，彻底来得及了！',
            pinyin:
              'Xièxie shīfu tíxǐng! Gāngcái chàdiǎnr wàng le jiǎnchá, háihǎo hùzhào jiù zài wàitào nèidài lǐ, érqiě shǒujī xiǎnshì hángbān wǎndiǎn le sānshí fēnzhōng, chèdǐ láidejí le!',
            meaningVi:
              'Cảm ơn bác tài nhắc ạ! Nãy cháu suýt quên kiểm tra, may quá hộ chiếu nằm ngay trong túi trong áo khoác, hơn nữa điện thoại báo chuyến bay lùi lại ba mươi phút nên hoàn toàn kịp rồi ạ!',
            isCorrect: true,
            npcExpression: 'surprised',
            npcReplyZh: '哟，这下可真是双喜临门！证件齐、时间够，你这颗悬着的心总算可以放下啦！',
            npcReplyPinyin:
              'Yō, zhèxià kě zhēn shì shuāngxǐ línmén! Zhèngjiàn qí, shíjiān gòu, nǐ zhè kē xuánzhe de xīn zǒngsuàn kěyǐ fàngxià la!',
            npcReplyVi:
              'Ôi chà, đúng là song hỷ lâm môn! Giấy tờ đủ, thời gian dư dả, cậu thở phào nhẹ nhõm được rồi đấy!',
            feedbackVi:
              'Hoàn hảo! Bạn phản hồi đúng mạch thực tế và vận dụng cực mượt “差点儿、还好、护照、晚点、来得及”.',
          },
          {
            id: 'hsk3-ex08-t2-c2',
            textZh: '带没带护照是我自己的事，用不着你多管闲事。',
            pinyin:
              'Dài méi dài hùzhào shì wǒ zìjǐ de shì, yòng bu zháo nǐ duōguǎn xiánshì.',
            meaningVi: 'Mang hay không mang hộ chiếu là việc của tôi, không cần bác lo chuyện bao đồng.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '好心提醒怕你到了机场白跑一趟，你怎么还急眼了呢？',
            npcReplyPinyin:
              'Hǎoxīn tíxǐng pà nǐ dào le jīchǎng báipǎo yítàng, nǐ zěnme hái jíyǎn le ne?',
            npcReplyVi:
              'Tôi có lòng tốt nhắc sợ cậu ra tới sân bay lại mất công quay về, sao cậu lại nổi cáu thế?',
            feedbackVi:
              'Thô lỗ với lời nhắc cực kỳ hữu ích của bác tài.',
          },
          {
            id: 'hsk3-ex08-t2-c3',
            textZh: '如果没带护照，我可以给机场看一张菜单。',
            pinyin: 'Rúguǒ méi dài hùzhào, wǒ kěyǐ gěi jīchǎng kàn yì zhāng càidān.',
            meaningVi: 'Nếu quên hộ chiếu thì cháu đưa sân bay xem một tờ thực đơn là được ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '看菜单可过不了安检呀！国际航班必须核验有效护照才行！',
            npcReplyPinyin:
              'Kàn càidān kě guò bu liǎo ānjiǎn ya! Guójì hángbān bìxū héyàn yǒuxiào hùzhào cái xíng!',
            npcReplyVi:
              'Đưa thực đơn không qua được cửa an ninh đâu! Chuyến bay quốc tế bắt buộc phải kiểm tra hộ chiếu hợp lệ đấy!',
            feedbackVi:
              'Vô lý so với quy định hàng không thực tế.',
          },
        ],
      },
      {
        id: 'hsk3-ex08-t3',
        npcLineZh:
          '那太好了，不用赶得那么紧张了！前面就是二号航站楼出发层，我靠边停好再帮你拿后备箱的行李。',
        npcLinePinyin:
          'Nà tài hǎo le, búyòng gǎn de nàme jǐnzhāng le! Qiánmiàn jiùshì èrhào hángzhànlóu chūfācéng, wǒ kàobiān tínghǎo zài bāng nǐ ná hòubèixiāng de xíngli.',
        npcLineVi:
          'Thế thì tốt quá, khỏi phải chạy cuống cuồng nữa! Phía trước là sảnh đi nhà ga số 2 rồi, tôi tấp sát lề dừng hẳn rồi xuống lấy hành lý trong cốp giúp cậu.',
        contextHintVi:
          'Cảm ơn sự chu đáo của bác tài, xác nhận đã trả tiền xe và gửi lời chúc tốt đẹp.',
        choices: [
          {
            id: 'hsk3-ex08-t3-c1',
            textZh: '太感谢师傅一路上的照顾和提醒了！车费我扫码付好了，祝您今天顺顺利利！',
            pinyin:
              'Tài gǎnxiè shīfu yílù shàng de zhàogù hé tíxǐng le! Chēfèi wǒ sǎomǎ fùhǎo le, zhù nín jīntiān shùnshùn lìlì!',
            meaningVi:
              'Cảm ơn bác tài suốt dọc đường đã chăm sóc và nhắc nhở cháu ạ! Tiền xe cháu quét mã trả xong rồi, chúc bác hôm nay chạy xe thuận buồm xuôi gió ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '收到了！祝你一路平安，旅途愉快，下次回来欢迎再坐我的车！',
            npcReplyPinyin:
              'Shōudào le! Zhù nǐ yílù píng\'ān, lǚtú yúkuài, xiàcì huílái huānyíng zài zuò wǒ de chē!',
            npcReplyVi:
              'Tôi nhận được rồi! Chúc cậu thượng lộ bình an, chuyến đi vui vẻ, lần sau về lại đi xe tôi nhé!',
            feedbackVi:
              'Trọn vẹn, lịch sự và ấm áp! Kết thúc chuyến taxi chuẩn giao tiếp đời thực.',
          },
          {
            id: 'hsk3-ex08-t3-c2',
            textZh: '不用你碰我的行李，赶紧把后备箱打开！',
            pinyin: 'Búyòng nǐ pèng wǒ de xíngli, gǎnjǐn bǎ hòubèixiāng dǎkāi!',
            meaningVi: 'Không cần ông đụng vào hành lý của tôi, mau mở cốp xe ra!',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '好吧，后备箱开了，你自己拿吧，下车注意后面来车。',
            npcReplyPinyin:
              'Hǎo ba, hòubèixiāng kāi le, nǐ zìjǐ ná ba, xiàchē zhùyì hòumiàn láichē.',
            npcReplyVi: 'Được rồi, cốp mở rồi đấy, cậu tự lấy đi, xuống xe cẩn thận xe phía sau.',
            feedbackVi:
              'Thái độ cộc cằn đối với bác tài đã tận tình giúp đỡ mình.',
          },
          {
            id: 'hsk3-ex08-t3-c3',
            textZh: '行李留在你车上送给你当晚饭吧。',
            pinyin: 'Xíngli liú zài nǐ chēshàng sòng gěi nǐ dāng wǎnfàn ba.',
            meaningVi: 'Hành lý để lại trên xe tặng bác làm bữa tối luôn nhé.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，行李箱怎么当晚饭吃？别忘了拿，不然出国没衣服换啦！',
            npcReplyPinyin:
              'Hāhā, xínglixiāng zěnme dāng wǎnfàn chī? Bié wàng le ná, bùrán chūguó méi yīfu huàn la!',
            npcReplyVi:
              'Ha ha, vali sao ăn thay cơm tối được? Đừng quên lấy kẻo ra nước ngoài không có đồ thay đấy!',
            feedbackVi:
              'Lạc đề hoàn toàn khỏi tình huống xuống xe ở sân bay.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 9 — HSK 3 · Bài 5 & 12 (Bạn gái × Quán mì cay) — MỨC KHÓ
  // ===========================================================================
  {
    id: 'hsk3_extra_09_ban_gai_mi_cay_paizhao',
    titleVi: 'Chụp ảnh kỷ niệm cho bạn gái ở quán mì cay tối mưa',
    titleZh: '雨夜在麻辣烫店给女朋友拍照',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Bài 5 & 12 (这样的照片才好看 / 天气变化)',
    targetVocab: [
      { hanzi: '相机', pinyin: 'xiàngjī', meaningVi: 'máy ảnh' },
      { hanzi: '照相', pinyin: 'zhàoxiàng', meaningVi: 'chụp ảnh' },
      { hanzi: '好看', pinyin: 'hǎokàn', meaningVi: 'đẹp, ưa nhìn' },
      { hanzi: '变化', pinyin: 'biànhuà', meaningVi: 'thay đổi, biến đổi' },
      { hanzi: '声音', pinyin: 'shēngyīn', meaningVi: 'âm thanh, tiếng' },
      { hanzi: '认真', pinyin: 'rènzhēn', meaningVi: 'nghiêm túc, chăm chút' },
    ],
    npcId: 'ban_gai',
    locationId: 'quan_mi_cay',
    unlockExpCost: 70,
    rewardExp: 80,
    introVi:
      'Đêm mưa rả rích, hai bạn ngồi ăn mì cay nóng hổi trong quán ấm cúng. Bạn gái ngại chưa trang điểm nên không muốn chụp ảnh — hãy thể hiện EQ cực cao để cô ấy mỉm cười tạo dáng nhé!',
    turns: [
      {
        id: 'hsk3-ex09-t1',
        npcLineZh:
          '外面突然下起大雨，听着雨的声音在热乎乎的店里吃麻辣烫真幸福！不过我今天没化妆，你别拿相机拍我啦……',
        npcLinePinyin:
          'Wàimiàn tūrán xià qǐ dàyǔ, tīngzhe yǔ de shēngyīn zài rèhūhū de diànlǐ chī málàtàng zhēn xìngfú! Búguò wǒ jīntiān méi huàzhuāng, nǐ bié ná xiàngjī pāi wǒ la...',
        npcLineVi:
          'Ngoài trời bỗng đổ mưa to, nghe tiếng mưa rơi mà ngồi trong quán ấm áp ăn mì cay hạnh phúc thật đấy! Nhưng hôm nay em không trang điểm, anh đừng lấy máy ảnh chụp em nhé...',
        contextHintVi:
          'Khen vẻ đẹp tự nhiên của bạn gái dưới ánh đèn ấm, bám tinh thần Bài 5 “这样的照片才好看”.',
        choices: [
          {
            id: 'hsk3-ex09-t1-c1',
            textZh:
              '你笑起来自然又可爱，根本不需要化妆！你看暖黄色的灯光照在你脸上，拍出来的照片一定特别好看，就拍一张留纪念好不好？',
            pinyin:
              'Nǐ xiào qǐlái zìrán yòu kě\'ài, gēnběn bù xūyào huàzhuāng! Nǐ kàn nuǎnhuángsè de dēngguāng zhào zài nǐ liǎnshàng, pāi chūlái de zhàopiàn yídìng tèbié hǎokàn, jiù pāi yì zhāng liú jìniàn hǎo bu hǎo?',
            meaningVi:
              'Em cười lên vừa tự nhiên vừa đáng yêu, căn bản chẳng cần trang điểm đâu! Em nhìn ánh đèn vàng ấm chiếu lên mặt kìa, ảnh chụp ra chắc chắn đẹp lắm, cho anh chụp một tấm làm kỷ niệm nhé?',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '哎呀，被你夸得我都不好意思拒绝啦！好吧，就拍一张哦！',
            npcReplyPinyin:
              'Āiyā, bèi nǐ kuā de wǒ dōu bù hǎoyìsi jùjué la! Hǎo ba, jiù pāi yì zhāng o!',
            npcReplyVi:
              'Ôi chao, bị anh khen làm em ngại chẳng nỡ từ chối luôn! Được rồi, chỉ chụp một tấm thôi đấy nhé!',
            feedbackVi:
              'EQ đỉnh cao! Bạn khen đúng điểm tự nhiên, khéo léo gắn với ánh sáng quán ăn và dùng chuẩn bổ ngữ kết quả “拍出来”.',
          },
          {
            id: 'hsk3-ex09-t1-c2',
            textZh: '确实，你今天没化妆脸色有点儿差，那我就不拍了。',
            pinyin:
              'Quèshí, nǐ jīntiān méi huàzhuāng liǎnsè yǒudiǎnr chà, nà wǒ jiù bù pāi le.',
            meaningVi: 'Đúng thật, hôm nay em không trang điểm sắc mặt hơi kém, vậy anh thôi không chụp nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '哼！谁说我脸色差啦？这碗麻辣烫你自己吃吧！',
            npcReplyPinyin:
              'Hēng! Shuí shuō wǒ liǎnsè chà la? Zhè wǎn málàtàng nǐ zìjǐ chī ba!',
            npcReplyVi:
              'Hừ! Ai bảo sắc mặt em kém chứ? Bát mì cay này anh tự ăn một mình đi!',
            feedbackVi:
              'Câu nói “tự sát” kinh điển khi trò chuyện với bạn gái!',
          },
          {
            id: 'hsk3-ex09-t1-c3',
            textZh: '没关系，我用筷子给你照相。',
            pinyin: 'Méi guānxi, wǒ yòng kuàizi gěi nǐ zhàoxiàng.',
            meaningVi: 'Không sao đâu, anh dùng đũa chụp ảnh cho em nhé.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '筷子怎么照相呀？你是饿昏头了吧！',
            npcReplyPinyin:
              'Kuàizi zěnme zhàoxiàng ya? Nǐ shì èhūntóu le ba!',
            npcReplyVi:
              'Đũa thì chụp ảnh kiểu gì hả anh? Anh đói đến hoa mắt rồi à!',
            feedbackVi:
              'Vô nghĩa, không hợp tình huống chụp ảnh bằng máy ảnh.',
          },
        ],
      },
      {
        id: 'hsk3-ex09-t2',
        npcLineZh: '哼，就你会说好听的！那你要认真拍哦，不能把我拍胖了，也不能拍到我闭眼睛！',
        npcLinePinyin:
          'Hēng, jiù nǐ huì shuō hǎotīng de! Nà nǐ yào rènzhēn pāi o, bù néng bǎ wǒ pāipàng le, yě bù néng pāi dào wǒ bì yǎnjing!',
        npcLineVi:
          'Hừ, chỉ được cái khéo miệng! Vậy anh phải chụp thật nghiêm túc đấy nhé, không được chụp em bị béo, cũng không được chụp lúc em nhắm mắt đâu!',
        contextHintVi:
          'Cam kết chụp “认真” và chủ động hướng dẫn góc nghiêng cực đẹp bên bát mì cay nghi ngút khói.',
        choices: [
          {
            id: 'hsk3-ex09-t2-c1',
            textZh:
              '保证认真完成任务！你端起这碗热腾腾的麻辣烫微微侧过头，对，就是这个角度，太上镜了！',
            pinyin:
              'Bǎozhèng rènzhēn wánchéng rènwu! Nǐ duānqǐ zhè wǎn rètēngtēng de málàtàng wēiwēi cèguò tóu, duì, jiùshì zhège jiǎodù, tài shàngjìng le!',
            meaningVi:
              'Đảm bảo hoàn thành nhiệm vụ nghiêm túc! Em nâng bát mì cay nghi ngút khói lên hơi nghiêng đầu qua chút, đúng rồi, chính góc này, ăn ảnh quá đi!',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '三、二、一……咔嚓！快拿过来让我检验一下摄影师的水平！',
            npcReplyPinyin:
              'Sān, èr, yī... kāchā! Kuài ná guòlái ràng wǒ jiǎnyàn yíxià shèyǐngshī de shuǐpíng!',
            npcReplyVi:
              'Ba, hai, một... tách! Mau đưa đây cho em kiểm tra trình độ nhiếp ảnh gia nào!',
            feedbackVi:
              'Quá chuyên nghiệp và tâm lý! Dùng chuẩn từ “认真” và biết hướng dẫn tạo dáng tự nhiên.',
          },
          {
            id: 'hsk3-ex09-t2-c2',
            textZh: '要求真多，随便按一下就行了，哪有那么多讲究。',
            pinyin:
              'Yāoqiú zhēn duō, suíbiàn àn yíxià jiù xíng le, nǎ yǒu nàme duō jiǎngjiu.',
            meaningVi: 'Yêu cầu lắm thế, bấm đại một cái là xong, làm gì lắm chuyện vậy.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '敷衍了事拍得丑丑的，那还不如不拍呢！',
            npcReplyPinyin:
              'Fūyǎn liǎoshì pāi de chǒuchǒu de, nà hái bùrú bù pāi ne!',
            npcReplyVi: 'Chụp qua loa cho xong xấu òm thì thà khỏi chụp còn hơn!',
            feedbackVi:
              'Thiếu kiên nhẫn và đối lập với yêu cầu “认真拍” của bạn gái.',
          },
          {
            id: 'hsk3-ex09-t2-c3',
            textZh: '你闭着眼睛站到门外淋雨拍最清楚。',
            pinyin: 'Nǐ bìzhe yǎnjing zhàn dào ménwài línyǔ pāi zuì qīngchu.',
            meaningVi: 'Em nhắm mắt ra ngoài cửa đứng dầm mưa chụp là rõ nhất.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '外面下大雨淋成落汤鸡还怎么拍呀？你别故意折腾我啦！',
            npcReplyPinyin:
              'Wàimiàn xià dàyǔ lín chéng luòtāngjī hái zěnme pāi ya? Nǐ bié gùyì zhēteng wǒ la!',
            npcReplyVi:
              'Ngoài trời mưa to ướt như chuột lột thì chụp kiểu gì? Anh đừng cố tình hành em nữa!',
            feedbackVi:
              'Gợi ý vô lý và đi ngược lại mọi mong muốn của bạn gái.',
          },
        ],
      },
      {
        id: 'hsk3-ex09-t3',
        npcLineZh: '哇！给我看看！这张抓拍得太自然了，我都舍不得删了！',
        npcLinePinyin:
          'Wa! Gěi wǒ kànkan! Zhè zhāng zhuāpāi de tài zìrán le, wǒ dōu shěbude shān le!',
        npcLineVi:
          'Oa! Cho em xem với! Tấm này chụp khoảnh khắc tự nhiên quá đi mất, em chẳng nỡ xóa luôn!',
        contextHintVi:
          'Chốt câu thật ngọt ngào, lồng ghép từ “季节、变化” để hẹn đồng hành lâu dài.',
        choices: [
          {
            id: 'hsk3-ex09-t3-c1',
            textZh:
              '我就说吧！你开心时候的笑容最美，以后每个季节变化我都陪你打卡拍照，留住这些美好的回忆！',
            pinyin:
              'Wǒ jiù shuō ba! Nǐ kāixīn shíhou de xiàoróng zuì měi, yǐhòu měi gè jìjié biànhuà wǒ dōu péi nǐ dǎkǎ pāizhào, liúzhù zhèxiē měihǎo de huíyì!',
            meaningVi:
              'Anh đã bảo mà! Nụ cười lúc em vui là đẹp nhất, sau này mỗi mùa chuyển giao anh đều đi cùng em chụp ảnh lưu lại những kỷ niệm đẹp thế này nhé!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '好呀！这张照片我马上设成手机壁纸，快趁热吃麻辣烫吧！',
            npcReplyPinyin:
              'Hǎo ya! Zhè zhāng zhàopiàn wǒ mǎshàng shè chéng shǒujī bìzhǐ, kuài chènrè chī málàtàng ba!',
            npcReplyVi:
              'Vâng ạ! Tấm này em đặt làm hình nền điện thoại ngay đây, mau ăn mì cay kẻo nguội nào!',
            feedbackVi:
              'Chốt màn cực ngọt! Bạn khéo léo đưa từ “季节、变化” của Bài 12 vào lời hứa lãng mạn.',
          },
          {
            id: 'hsk3-ex09-t3-c2',
            textZh: '拍完赶紧吃，面都要凉了，别臭美了。',
            pinyin: 'Pāiwán gǎnjǐn chī, miàn dōu yào liáng le, bié chòuměi le.',
            meaningVi: 'Chụp xong mau ăn đi, mì sắp nguội hết rồi, đừng làm điệu nữa.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '刚夸完我就说我臭美，你说话怎么忽冷忽热的呀！',
            npcReplyPinyin:
              'Gāng kuāwán wǒ jiù shuō wǒ chòuměi, nǐ shuōhuà zěnme hūlěng hūrè de ya!',
            npcReplyVi:
              'Vừa khen xong đã bảo em làm điệu, sao anh ăn nói lúc nóng lúc lạnh thế!',
            feedbackVi:
              'Làm tụt cảm xúc ngay lúc bạn gái đang rất vui.',
          },
          {
            id: 'hsk3-ex09-t3-c3',
            textZh: '这张照片可以拿去银行换一百万。',
            pinyin: 'Zhè zhāng zhàopiàn kěyǐ ná qù yínháng huàn yìbǎiwàn.',
            meaningVi: 'Tấm ảnh này mang ra ngân hàng đổi được một triệu tệ đấy.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，银行只认钱哪认照片呀？不过对我来说确实是无价之宝！',
            npcReplyPinyin:
              'Hāhā, yínháng zhǐ rènqián nǎ rèn zhàopiàn ya? Búguò duì wǒ láishuō quèshí shì wújià zhī bǎo!',
            npcReplyVi:
              'Ha ha, ngân hàng chỉ nhận tiền chứ ai đổi ảnh đâu? Dù vậy với em đúng là báu vật vô giá thật!',
            feedbackVi:
              'Câu đùa lạc đề so với cảm xúc lãng mạn của buổi hẹn.',
          },
        ],
      },
    ],
  },

  // ===========================================================================
  // KỊCH BẢN 10 — HSK 3 · Bài 15 & 16 (Anh trai × Khu vui chơi) — MỨC KHÓ
  // ===========================================================================
  {
    id: 'hsk3_extra_10_anh_khu_vui_choi_xiongmao',
    titleVi: 'Tham quan khu gấu trúc & công viên giải trí cùng anh trai',
    titleZh: '和哥哥在游乐园看熊猫聊动物保护',
    level: 'HSK3',
    difficulty: 'hard',
    lessonRef: 'HSK 3 · Bài 15 & 16 (景点 / 熊猫 / 照顾动物)',
    targetVocab: [
      { hanzi: '熊猫', pinyin: 'xióngmāo', meaningVi: 'gấu trúc' },
      { hanzi: '动物', pinyin: 'dòngwù', meaningVi: 'động vật' },
      { hanzi: '照顾', pinyin: 'zhàogù', meaningVi: 'chăm sóc' },
      { hanzi: '景点', pinyin: 'jǐngdiǎn', meaningVi: 'điểm tham quan, danh lam' },
      { hanzi: '附近', pinyin: 'fùjìn', meaningVi: 'gần đây, lân cận' },
      { hanzi: '有名', pinyin: 'yǒumíng', meaningVi: 'nổi tiếng' },
    ],
    npcId: 'anh',
    locationId: 'khu_vui_choi',
    unlockExpCost: 70,
    rewardExp: 80,
    introVi:
      'Hai anh em ghé khu sinh thái gấu trúc ngay cạnh công viên giải trí. Hãy trao đổi văn minh về việc bảo vệ động vật và sắp xếp lịch trình buổi chiều tối thật hợp lý nhé!',
    turns: [
      {
        id: 'hsk3-ex10-t1',
        npcLineZh:
          '哇，游乐园旁边的生态区居然有大熊猫馆！听说现在好多大熊猫都出国当“友好使者”了，真是全世界最有名的动物之一！',
        npcLinePinyin:
          'Wa, yóulèyuán pángbiān de shēngtàiqu jūrán yǒu dàxióngmāoguǎn! Tīngshuō xiànzài hǎoduō dàxióngmāo dōu chūguó dāng “yǒuhǎo shǐzhě” le, zhēn shì quánshìjiè zuì yǒumíng de dòngwù zhīyī!',
        npcLineVi:
          'Oa, khu sinh thái cạnh công viên giải trí có hẳn nhà gấu trúc lớn luôn! Nghe nói giờ nhiều gấu trúc còn ra nước ngoài làm “sứ giả hữu nghị”, đúng là một trong những loài động vật nổi tiếng nhất thế giới!',
        contextHintVi:
          'Bám chủ đề Bài 16 về gấu trúc, khen vai trò giao lưu văn hóa và công chăm sóc của nhân viên nuôi dưỡng.',
        choices: [
          {
            id: 'hsk3-ex10-t1-c1',
            textZh:
              '是啊，熊猫不仅长得可爱，还是文化交流的桥梁！看饲养员把它们照顾得这么健康活泼，真让人开心。',
            pinyin:
              'Shì a, xióngmāo bùjǐn zhǎng de kě\'ài, hái shì wénhuà jiāoliú de qiáoliáng! Kàn sìyǎngyuán bǎ tāmen zhàogù de zhème jiànkāng huópō, zhēn ràng rén kāixīn.',
            meaningVi:
              'Đúng ạ, gấu trúc không những đáng yêu mà còn là cầu nối giao lưu văn hóa! Nhìn nhân viên chăm sóc tụi nó khỏe mạnh lanh lợi thế này thật sự rất vui.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '说得太有水平了！你看那只小的正在啃竹子，圆滚滚的真可爱！',
            npcReplyPinyin:
              'Shuō de tài yǒu shuǐpíng le! Nǐ kàn nà zhī xiǎo de zhèngzài kěn zhúzi, yuángǔngǔn de zhēn kě\'ài!',
            npcReplyVi:
              'Nói có tầm thật đấy! Em nhìn chú nhỏ kia đang gặm tre kìa, tròn quay đáng yêu ghê!',
            feedbackVi:
              'Rất sâu sắc và văn minh! Bạn dùng nhuần nhuyễn “不仅……还……” và câu chữ “把” (“把它们照顾得这么健康活泼”).',
          },
          {
            id: 'hsk3-ex10-t1-c2',
            textZh: '熊猫有什么好看的，不就是黑白两色的普通动物吗？',
            pinyin:
              'Xióngmāo yǒu shénme hǎokàn de, bú jiùshì hēibái liǎngsè de pǔtōng dòngwù ma?',
            meaningVi: 'Gấu trúc có gì đẹp đâu, chẳng phải chỉ là con vật hai màu đen trắng bình thường sao?',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '大熊猫可是珍稀国宝呀，你怎么这么扫兴呢？',
            npcReplyPinyin:
              'Dàxióngmāo kěshì zhēnxī guóbǎo ya, nǐ zěnme zhème sǎoxìng ne?',
            npcReplyVi:
              'Gấu trúc là quốc bảo quý hiếm đấy, sao em nói câu cụt hứng thế?',
            feedbackVi:
              'Làm cụt hứng và thiếu kiến thức trân trọng động vật quý hiếm.',
          },
          {
            id: 'hsk3-ex10-t1-c3',
            textZh: '大熊猫每天都要去办公室开会。',
            pinyin: 'Dàxióngmāo měitiān dōu yào qù bàngōngshì kāihuì.',
            meaningVi: 'Gấu trúc lớn ngày nào cũng phải lên văn phòng họp ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '哈哈，大熊猫开会讨论今天吃哪根竹子吗？别胡说啦！',
            npcReplyPinyin:
              'Hāhā, dàxióngmāo kāihuì tǎolùn jīntiān chī nǎ gēn zhúzi ma? Bié húshuō la!',
            npcReplyVi:
              'Ha ha, gấu trúc họp bàn xem hôm nay ăn cây tre nào à? Đừng nói nhảm nữa!',
            feedbackVi:
              'Vô nghĩa, lạc đề so với chủ đề tham quan khu bảo tồn.',
          },
        ],
      },
      {
        id: 'hsk3-ex10-t2',
        npcLineZh:
          '你看刚才有个游客差点儿把零食扔进围栏里，还好被工作人员拦住了。参观动物景点的时候确实要注意规矩。',
        npcLinePinyin:
          'Nǐ kàn gāngcái yǒu ge yóukè chàdiǎnr bǎ língshí rēng jìn wéilán lǐ, háihǎo bèi gōngzuò rényuán lánzhù le. Cānguān dòngwù jǐngdiǎn de shíhou quèshí yào zhùyì guīju.',
        npcLineVi:
          'Em nhìn lúc nãy có du khách suýt ném đồ ăn vặt vào hàng rào, may mà nhân viên kịp chặn lại. Tham quan điểm động vật đúng là phải chú ý quy định.',
        contextHintVi:
          'Đồng tình bằng “不仅……也……”, nhấn mạnh tác hại khi cho ăn bừa bãi và ý thức du lịch văn minh.',
        choices: [
          {
            id: 'hsk3-ex10-t2-c1',
            textZh:
              '没错！随便喂食可能会让动物生病，咱们参观景点时不仅自己要遵守规定，也要提醒身边的人文明游览。',
            pinyin:
              'Méicuò! Suíbiàn wèishí kěnéng huì ràng dòngwù shēngbìng, zánmen cānguān jǐngdiǎn shí bùjǐn zìjǐ yào zūnshǒu guīdìng, yě yào tíxǐng shēnbiān de rén wénmíng yóulǎn.',
            meaningVi:
              'Đúng vậy! Tự ý cho ăn có thể khiến động vật bị ốm, lúc tham quan danh lam mình không những tự tuân thủ quy định mà còn nên nhắc mọi người xung quanh du lịch văn minh.',
            isCorrect: true,
            npcExpression: 'happy',
            npcReplyZh: '赞同！保护动物从小事做起，人人文明游览，动物和游客都能开心！',
            npcReplyPinyin:
              'Zàntóng! Bǎohù dòngwù cóng xiǎoshì zuòqǐ, rénrén wénmíng yóulǎn, dòngwù hé yóukè dōu néng kāixīn!',
            npcReplyVi:
              'Đồng ý hai tay! Bảo vệ động vật bắt đầu từ việc nhỏ, ai cũng tham quan văn minh thì cả động vật lẫn du khách đều vui!',
            feedbackVi:
              'Chuẩn mực và giàu ý thức cộng đồng! Dùng chính xác cặp liên từ “不仅……也……” cùng “景点、动物”.',
          },
          {
            id: 'hsk3-ex10-t2-c2',
            textZh: '扔点儿零食给动物吃有什么大不了的，工作人员太小题大做了。',
            pinyin:
              'Rēng diǎnr língshí gěi dòngwù chī yǒu shénme dàbùliǎo de, gōngzuò rényuán tài xiǎotí dàzuò le.',
            meaningVi:
              'Ném chút đồ ăn vặt cho thú ăn có gì to tát đâu, nhân viên làm quá lên ấy chứ.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '人类的零食盐分和添加剂太高，真会让熊猫肠胃生病的，可不是小题大做！',
            npcReplyPinyin:
              'Rénlèi de língshí yánfèn hé tiānjiājì tài gāo, zhēn huì ràng xióngmāo chángwèi shēngbìng de, kě bú shì xiǎotí dàzuò!',
            npcReplyVi:
              'Đồ ăn vặt của người quá nhiều muối và phụ gia, thật sự sẽ làm gấu trúc đau bụng ốm nặng đấy, không phải làm quá đâu!',
            feedbackVi:
              'Thiếu ý thức bảo vệ động vật và xem nhẹ quy định an toàn.',
          },
          {
            id: 'hsk3-ex10-t2-c3',
            textZh: '应该把自己的手机也扔进去让熊猫看电子书。',
            pinyin:
              'Yīnggāi bǎ zìjǐ de shǒujī yě rēng jìnqù ràng xióngmāo kàn diànzǐshū.',
            meaningVi: 'Nên ném luôn điện thoại vào cho gấu trúc đọc sách điện tử nữa ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '手机掉进去万一被动物误咬就危险啦，千万别往围栏里扔任何东西！',
            npcReplyPinyin:
              'Shǒujī diào jìnqù wànyī bèi dòngwù wùyǎo jiù wēixiǎn la, qiānwàn bié wǎng wéilán lǐ rēng rènhé dōngxi!',
            npcReplyVi:
              'Điện thoại rơi vào nhỡ thú cắn nhầm thì nguy hiểm lắm, tuyệt đối đừng ném bất cứ thứ gì vào chuồng!',
            feedbackVi:
              'Ý tưởng vừa vô lý vừa gây nguy hiểm cho động vật.',
          },
        ],
      },
      {
        id: 'hsk3-ex10-t3',
        npcLineZh:
          '参观完熊猫馆已经快五点了，附近还有摩天轮和夜市两个热门景点，你决定先去哪儿？',
        npcLinePinyin:
          'Cānguān wán xióngmāoguǎn yǐjīng kuài wǔ diǎn le, fùjìn hái yǒu mótiānlún hé yèshì liǎng gè rèmén jǐngdiǎn, nǐ juédìng xiān qù nǎr?',
        npcLineVi:
          'Tham quan xong nhà gấu trúc đã gần năm giờ rồi, gần đây còn có vòng đu quay và chợ đêm là hai điểm nóng, em quyết định đi đâu trước?',
        contextHintVi:
          'Đưa ra lịch trình hợp lý theo khung giờ chiều tối: đi vòng đu quay ngắm hoàng hôn trước rồi tối sang chợ đêm ăn vặt.',
        choices: [
          {
            id: 'hsk3-ex10-t3-c1',
            textZh:
              '咱们先坐摩天轮看夕阳，天黑以后再去附近的夜市尝尝特色小吃，这样安排时间刚刚好！',
            pinyin:
              'Zánmen xiān zuò mótiānlún kàn xīyáng, tiānhēi yǐhòu zài qù fùjìn de yèshì chángchang tèsè xiǎochī, zhèyàng ānpái shíjiān gānggāng hǎo!',
            meaningVi:
              'Mình đi vòng đu quay ngắm hoàng hôn trước, trời tối rồi hãy qua chợ đêm gần đây thưởng thức đồ ăn vặt đặc sản, sắp xếp thế thời gian vừa đẹp luôn ạ!',
            isCorrect: true,
            npcExpression: 'love',
            npcReplyZh: '这个安排太绝了！五点半正好赶上最美日落，走，咱们去排队坐摩天轮！',
            npcReplyPinyin:
              'Zhège ānpái tài jué le! Wǔ diǎn bàn zhènghǎo gǎnshàng zuì měi rìluò, zǒu, zánmen qù páiduì zuò mótiānlún!',
            npcReplyVi:
              'Lịch trình này đỉnh quá! Năm rưỡi đúng lúc ngắm hoàng hôn đẹp nhất, đi thôi, ra xếp hàng lên vòng đu quay nào!',
            feedbackVi:
              'Sắp xếp cực kỳ thông minh và hợp lý theo khung giờ! Dùng mượt cấu trúc “先……以后再……” và “附近”.',
          },
          {
            id: 'hsk3-ex10-t3-c2',
            textZh: '我哪儿也不想去，现在就站在原地发呆吧。',
            pinyin: 'Wǒ nǎr yě bù xiǎng qù, xiànzài jiù zhàn zài yuándì fādāi ba.',
            meaningVi: 'Em chẳng muốn đi đâu cả, giờ cứ đứng yên tại chỗ thẫn thờ thôi.',
            isCorrect: false,
            npcExpression: 'annoyed',
            npcReplyZh: '好不容易来趟游乐园，站原地发呆多可惜呀！走吧，哥请你吃夜市小吃！',
            npcReplyPinyin:
              'Hǎo bù róngyì lái tàng yóulèyuán, zhàn yuándì fādāi duō kěxī ya! Zǒu ba, gē qǐng nǐ chī yèshì xiǎochī!',
            npcReplyVi:
              'Khó lắm mới đi công viên giải trí một chuyến, đứng thẫn thờ phí lắm! Đi nào, anh mời em ăn vặt chợ đêm!',
            feedbackVi:
              'Phá hỏng không khí vui chơi cuối ngày của hai anh em.',
          },
          {
            id: 'hsk3-ex10-t3-c3',
            textZh: '摩天轮是用来在厨房里炒菜的。',
            pinyin: 'Mótiānlún shì yòng lái zài chúfáng lǐ chǎocài de.',
            meaningVi: 'Vòng đu quay là dùng để xào rau trong bếp ạ.',
            isCorrect: false,
            npcExpression: 'confused',
            npcReplyZh: '厨房哪儿放得下几十米高的摩天轮呀？那是高空看风景的游乐设施！',
            npcReplyPinyin:
              'Chúfáng nǎr fàng de xià jǐshí mǐ gāo de mótiānlún ya? Nà shì gāokōng kàn fēngjǐng de yóulè shèshī!',
            npcReplyVi:
              'Bếp nào chứa nổi vòng đu quay cao mấy chục mét chứ? Đó là trò chơi lên cao ngắm cảnh mà!',
            feedbackVi:
              'Vô nghĩa và sai hoàn toàn chức năng của “摩天轮”.',
          },
        ],
      },
    ],
  },
];
